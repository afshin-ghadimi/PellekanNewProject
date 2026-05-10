using System.IdentityModel.Tokens.Jwt;
using System.Net;
using System.Security.Claims;
using System.Data;
using Microsoft.AspNetCore.Http;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using PellekanApiNewProject.Contracts.Exam;
using PellekanApiNewProject.Helper;
using PellekanApiNewProject.Interfaces;
using PellekanApiNewProject.Model;
using PellekanApiNewProject.ViewModel;

namespace PellekanApiNewProject.Repositories;

public class TestAnswerSheetRepository : ITestAnswerSheetRepository
{
    private readonly PellekanDbContext _context;
    private readonly IHttpContextAccessor _httpContextAccessor;

    public TestAnswerSheetRepository(PellekanDbContext context, IHttpContextAccessor httpContextAccessor)
    {
        _context = context;
        _httpContextAccessor = httpContextAccessor;
    }

    public async Task<APIResult<object>> SubmitAsync(
        SubmitTestAnswerSheetRequest request,
        CancellationToken cancellationToken = default)
    {
        var result = new APIResult<object>();

        if (request is null || request.TestId <= 0)
        {
            result.Status = (int)HttpStatusCode.BadRequest;
            result.Message = "پارامترهای ثبت پاسخ آزمون نامعتبر است.";
            return result;
        }

        var normalizedAnswers = (request.Answers ?? new List<SubmitTestAnswerSheetAnswerItemRequest>())
            .Where(x => x.QuestionId > 0 && x.Answer >= 0 && x.Answer <= 4)
            .GroupBy(x => x.QuestionId)
            .Select(x => x.Last())
            .OrderBy(x => x.QuestionId)
            .ToList();

        if (normalizedAnswers.Count == 0)
        {
            result.Status = (int)HttpStatusCode.BadRequest;
            result.Message = "حداقل یک پاسخ معتبر باید ارسال شود.";
            return result;
        }

        var userId = await ResolveCurrentUserIdAsync(cancellationToken);
        if (string.IsNullOrWhiteSpace(userId))
        {
            result.Status = (int)HttpStatusCode.Unauthorized;
            result.Message = "توکن نامعتبر است: شناسه کاربر یافت نشد.";
            return result;
        }

        var resolvedTestId = await ResolveValidTestIdAsync(
            request.TestId,
            normalizedAnswers.Select(x => x.QuestionId).ToList(),
            cancellationToken);
        if (!resolvedTestId.HasValue || resolvedTestId.Value <= 0)
        {
            result.Status = (int)HttpStatusCode.BadRequest;
            result.Message = "شناسه آزمون معتبر نیست یا به آزمون قابل ثبت نگاشت نشد.";
            return result;
        }
        var testId = resolvedTestId.Value;

        var orderedQuestionIdsFromExam = await _context.ExamQuestions
            .Where(x => x.ExamId == testId && x.QuestionId.HasValue)
            .OrderBy(x => x.Order)
            .ThenBy(x => x.Id)
            .Select(x => x.QuestionId!.Value)
            .ToListAsync(cancellationToken);

        var orderedQuestionIds = orderedQuestionIdsFromExam.Count > 0
            ? orderedQuestionIdsFromExam
            : normalizedAnswers.Select(x => x.QuestionId).ToList();
        var validQuestionIds = orderedQuestionIds.Distinct().ToList();

        var validQuestionIdSet = validQuestionIds.ToHashSet();

        if (orderedQuestionIdsFromExam.Count > 0)
        {
            var invalidQuestionIds = normalizedAnswers
                .Where(x => !validQuestionIdSet.Contains(x.QuestionId))
                .Select(x => x.QuestionId)
                .Distinct()
                .ToList();

            if (invalidQuestionIds.Count > 0)
            {
                result.Status = (int)HttpStatusCode.BadRequest;
                result.Message = "بعضی سوالات ارسالی برای این آزمون معتبر نیستند.";
                result.Data = new { InvalidQuestionIds = invalidQuestionIds };
                return result;
            }
        }

        var existing = await _context.TestAnswerSheets
            .Where(x => x.UserId == userId && x.TestId == testId)
            .ToListAsync(cancellationToken);
        var existingByQuestionId = existing.ToDictionary(x => x.QuestionId);

        var submitDate = GetIranNow();
        foreach (var answer in normalizedAnswers)
        {
            if (existingByQuestionId.TryGetValue(answer.QuestionId, out var existingAnswer))
            {
                existingAnswer.Answer = answer.Answer;
                existingAnswer.SubmitDate = submitDate;
                existingAnswer.Modify = true;
                if (request.GradeId.HasValue)
                {
                    existingAnswer.GradeId = request.GradeId.Value;
                }
                if (request.TestType.HasValue)
                {
                    existingAnswer.TestType = request.TestType.Value;
                }
                continue;
            }

            var created = new TestAnswerSheet
            {
                TestId = testId,
                UserId = userId,
                QuestionId = answer.QuestionId,
                Answer = answer.Answer,
                TashrihiAnswerImage = string.Empty,
                TashrihiScore = null,
                ScoringUser = string.Empty,
                QuestionStatus = null,
                SubmitDate = submitDate,
                GradeId = request.GradeId,
                Modify = false,
                ProfileId = string.Empty,
                StudentId = null,
                IsAuto = true,
                TestType = request.TestType
            };

            await _context.TestAnswerSheets.AddAsync(created, cancellationToken);
            existingByQuestionId[answer.QuestionId] = created;
        }

        try
        {
            await using var transaction = await _context.Database.BeginTransactionAsync(cancellationToken);

            await _context.SaveChangesAsync(cancellationToken);
            await UpdateTranscriptByStoredProcedureAsync(userId, testId, cancellationToken);

            await transaction.CommitAsync(cancellationToken);
        }
        catch (DbUpdateException ex) when (ex.InnerException is SqlException sqlEx && sqlEx.Number == 547)
        {
            result.Status = (int)HttpStatusCode.BadRequest;
            result.Message = "شناسه آزمون برای ثبت پاسخ معتبر نیست. لطفا مجدد آزمون را از لیست انتخاب کنید.";
            return result;
        }
        catch (SqlException ex)
        {
            result.Status = (int)HttpStatusCode.InternalServerError;
            result.Message = $"ثبت پاسخ انجام شد، اما به‌روزرسانی کارنامه با خطا مواجه شد. ({ex.Number})";
            return result;
        }

        result.Status = (int)HttpStatusCode.OK;
        result.Message = "پاسخ‌های آزمون با موفقیت ثبت شد.";
        result.Data = new { Count = normalizedAnswers.Count };
        return result;
    }

    public async Task<APIResult<object>> ClearAsync(
        ClearTestAnswerSheetRequest request,
        CancellationToken cancellationToken = default)
    {
        var result = new APIResult<object>();

        if (request is null || request.TestId <= 0)
        {
            result.Status = (int)HttpStatusCode.BadRequest;
            result.Message = "پارامترهای حذف پاسخ آزمون نامعتبر است.";
            return result;
        }

        var userId = await ResolveCurrentUserIdAsync(cancellationToken);
        if (string.IsNullOrWhiteSpace(userId))
        {
            result.Status = (int)HttpStatusCode.Unauthorized;
            result.Message = "توکن نامعتبر است: شناسه کاربر یافت نشد.";
            return result;
        }

        var resolvedTestId = await ResolveValidTestIdAsync(request.TestId, Array.Empty<int>(), cancellationToken);
        if (!resolvedTestId.HasValue || resolvedTestId.Value <= 0)
        {
            result.Status = (int)HttpStatusCode.BadRequest;
            result.Message = "شناسه آزمون معتبر نیست.";
            return result;
        }
        var testId = resolvedTestId.Value;

        try
        {
            await using var transaction = await _context.Database.BeginTransactionAsync(cancellationToken);

            var answerRows = await _context.TestAnswerSheets
                .Where(x => x.UserId == userId && x.TestId == testId)
                .ToListAsync(cancellationToken);
            if (answerRows.Count > 0)
            {
                _context.TestAnswerSheets.RemoveRange(answerRows);
            }

            var transcriptRows = await _context.TestTranscripts
                .Where(x => x.UserId == userId && x.TestId == testId)
                .ToListAsync(cancellationToken);
            if (transcriptRows.Count > 0)
            {
                _context.TestTranscripts.RemoveRange(transcriptRows);
            }

            await _context.SaveChangesAsync(cancellationToken);
            await transaction.CommitAsync(cancellationToken);

            result.Status = (int)HttpStatusCode.OK;
            result.Message = "اطلاعات پاسخ آزمون پاک شد.";
            result.Data = new
            {
                TestId = testId,
                DeletedAnswerRows = answerRows.Count,
                DeletedTranscriptRows = transcriptRows.Count
            };
            return result;
        }
        catch (DbUpdateException)
        {
            result.Status = (int)HttpStatusCode.InternalServerError;
            result.Message = "حذف پاسخ‌های آزمون با خطا مواجه شد.";
            return result;
        }
    }

    private async Task<int?> ResolveValidTestIdAsync(
        int requestedTestId,
        IReadOnlyCollection<int> questionIds,
        CancellationToken cancellationToken)
    {
        var existsDirect = await _context.Exams
            .AnyAsync(x => x.Id == requestedTestId, cancellationToken);
        if (existsDirect)
        {
            return requestedTestId;
        }

        var mappedFromComprehensive = await _context.ComprehensiveTests
            .Where(x => x.Id == requestedTestId)
            .Select(x => x.ExamId)
            .FirstOrDefaultAsync(cancellationToken);
        if (mappedFromComprehensive > 0)
        {
            var existsMapped = await _context.Exams
                .AnyAsync(x => x.Id == mappedFromComprehensive, cancellationToken);
            if (existsMapped)
            {
                return mappedFromComprehensive;
            }
        }

        if (questionIds.Count > 0)
        {
            var questionIdSet = questionIds.ToHashSet();
            var guessedFromQuestions = await _context.ExamQuestions
                .Where(x => x.QuestionId.HasValue && questionIdSet.Contains(x.QuestionId.Value))
                .GroupBy(x => x.ExamId)
                .OrderByDescending(x => x.Count())
                .Select(x => x.Key)
                .FirstOrDefaultAsync(cancellationToken);

            if (guessedFromQuestions > 0)
            {
                var existsGuessed = await _context.Exams
                    .AnyAsync(x => x.Id == guessedFromQuestions, cancellationToken);
                if (existsGuessed)
                {
                    return guessedFromQuestions;
                }
            }
        }

        return null;
    }

    private async Task UpdateTranscriptByStoredProcedureAsync(
        string userId,
        int testId,
        CancellationToken cancellationToken)
    {
        var userIdParameter = new SqlParameter("@userid", SqlDbType.VarChar, -1)
        {
            Value = userId
        };
        var testIdParameter = new SqlParameter("@TestId", SqlDbType.Int)
        {
            Value = testId
        };

        await _context.Database.ExecuteSqlRawAsync(
            "EXEC [dbo].[UpdateTestTranscript] @userid, @TestId",
            new[] { userIdParameter, testIdParameter },
            cancellationToken);
    }

    private async Task<string?> ResolveCurrentUserIdAsync(CancellationToken cancellationToken)
    {
        var user = _httpContextAccessor.HttpContext?.User;
        if (user is null)
        {
            return null;
        }

        var explicitUserId = user.FindFirst(ClaimTypes.NameIdentifier)?.Value?.Trim();
        if (!string.IsNullOrWhiteSpace(explicitUserId))
        {
            return ConvertHelper.GetNumberToEnglish(explicitUserId);
        }

        var rawCandidates = new[]
        {
            user.FindFirst(ClaimTypes.NameIdentifier)?.Value,
            user.FindFirst(JwtRegisteredClaimNames.Sub)?.Value,
            user.FindFirst("sub")?.Value,
            user.FindFirst("nameid")?.Value,
            user.FindFirst(ClaimTypes.Sid)?.Value,
            user.FindFirst(ClaimTypes.Name)?.Value,
            user.FindFirst("unique_name")?.Value,
            user.FindFirst(ClaimTypes.MobilePhone)?.Value,
            user.FindFirst("phone_number")?.Value,
            user.FindFirst(ClaimTypes.Email)?.Value,
            user.FindFirst("email")?.Value,
            user.FindFirst("preferred_username")?.Value,
            user.FindFirst(ClaimTypes.Upn)?.Value
        }
        .Where(x => !string.IsNullOrWhiteSpace(x))
        .Select(x => x!.Trim())
        .Distinct()
        .ToList();

        var candidates = ExpandIdentityCandidates(rawCandidates);
        var normalizedCandidates = candidates
            .Select(x => x.ToUpperInvariant())
            .Distinct()
            .ToList();

        if (candidates.Count == 0)
        {
            return null;
        }

        var directUserId = await _context.AspNetUsers
            .Where(x => candidates.Contains(x.Id))
            .Select(x => x.Id)
            .FirstOrDefaultAsync(cancellationToken);
        if (!string.IsNullOrWhiteSpace(directUserId))
        {
            return directUserId;
        }

        var mappedUserId = await _context.AspNetUsers
            .Where(x =>
                candidates.Contains(x.UserName) ||
                normalizedCandidates.Contains(x.NormalizedUserName) ||
                candidates.Contains(x.Email) ||
                candidates.Contains(x.PhoneNumber))
            .Select(x => x.Id)
            .FirstOrDefaultAsync(cancellationToken);
        if (!string.IsNullOrWhiteSpace(mappedUserId))
        {
            return mappedUserId;
        }

        var fallback = candidates.FirstOrDefault();
        return string.IsNullOrWhiteSpace(fallback) ? null : fallback;
    }

    private static List<string> ExpandIdentityCandidates(IEnumerable<string> rawCandidates)
    {
        var normalized = new HashSet<string>(StringComparer.OrdinalIgnoreCase);

        foreach (var candidate in rawCandidates)
        {
            if (string.IsNullOrWhiteSpace(candidate))
            {
                continue;
            }

            var value = candidate.Trim();
            normalized.Add(value);
            normalized.Add(ConvertHelper.GetNumberToEnglish(value));

            var compact = value.Replace(" ", "").Replace("-", "");
            normalized.Add(compact);
            normalized.Add(ConvertHelper.GetNumberToEnglish(compact));

            if (compact.StartsWith("+98", StringComparison.Ordinal))
            {
                normalized.Add($"0{compact[3..]}");
            }
            else if (compact.StartsWith("98", StringComparison.Ordinal))
            {
                normalized.Add($"0{compact[2..]}");
            }
        }

        return normalized.ToList();
    }

    private static DateTime GetIranNow()
    {
        var utcNow = DateTime.UtcNow;
        var timeZoneIds = new[] { "Asia/Tehran", "Iran Standard Time" };

        foreach (var timeZoneId in timeZoneIds)
        {
            try
            {
                var tehranTimeZone = TimeZoneInfo.FindSystemTimeZoneById(timeZoneId);
                return TimeZoneInfo.ConvertTimeFromUtc(utcNow, tehranTimeZone);
            }
            catch (TimeZoneNotFoundException)
            {
            }
            catch (InvalidTimeZoneException)
            {
            }
        }

        return DateTime.Now;
    }
}
