using System.Net;
using Microsoft.EntityFrameworkCore;
using PellekanApiNewProject.Contracts.Exam;
using PellekanApiNewProject.Interfaces;
using PellekanApiNewProject.Model;
using PellekanApiNewProject.ViewModel;

namespace PellekanApiNewProject.Repositories;

public class KanoonBookAnswerSheetRepository : IKanoonBookAnswerSheetRepository
{
    private readonly PellekanDbContext _context;

    public KanoonBookAnswerSheetRepository(PellekanDbContext context)
    {
        _context = context;
    }

    public async Task<APIResult<object>> SubmitAsync(
        string userId,
        SubmitKanoonBookAnswerSheetRequest request,
        CancellationToken cancellationToken = default)
    {
        var result = new APIResult<object>();
        if (request is null || request.GradeId <= 0 || request.BookInfoId <= 0 || request.OrderId <= 0)
        {
            result.Status = (int)HttpStatusCode.BadRequest;
            result.Message = "پارامترهای ورودی معتبر نیست.";
            return result;
        }

        var normalizedAnswers = (request.Answers ?? new List<SubmitKanoonBookAnswerSheetAnswerItemRequest>())
            .Where(x => x.QuestionNo > 0 && x.Answer >= 0 && x.Answer <= 4)
            .GroupBy(x => x.QuestionNo)
            .Select(x => x.Last())
            .OrderBy(x => x.QuestionNo)
            .ToList();

        if (normalizedAnswers.Count == 0)
        {
            result.Status = (int)HttpStatusCode.BadRequest;
            result.Message = "هیچ پاسخ معتبری ارسال نشده است.";
            return result;
        }

        await ReplaceAnswersAsync(
            userId,
            request.GradeId,
            request.BookInfoId,
            request.OrderId,
            normalizedAnswers,
            cancellationToken);

        result.Status = (int)HttpStatusCode.OK;
        result.Message = "پاسخ‌ها با موفقیت ثبت شد.";
        result.Data = new
        {
            Count = normalizedAnswers.Count
        };
        return result;
    }

    public async Task ReplaceAnswersAsync(
        string userId,
        int gradeId,
        int bookInfoId,
        int orderId,
        IReadOnlyCollection<SubmitKanoonBookAnswerSheetAnswerItemRequest> answers,
        CancellationToken cancellationToken = default)
    {
        var existing = await _context.KanoonBookAnswerSheets
            .Where(x =>
                x.UserID == userId &&
                x.GradeID == gradeId &&
                x.BookInfoID == bookInfoId &&
                x.NotebookNumber == orderId)
            .ToListAsync(cancellationToken);

        var existingByQuestionNo = existing.ToDictionary(x => x.QuestionNo);

        var submitDate = GetIranNow();
        var historyItems = new List<KanoonBookAnswerSheetHistory>();

        foreach (var answer in answers)
        {
            var existedBeforeSubmit = existingByQuestionNo.TryGetValue(answer.QuestionNo, out var existingAnswer);

            if (existedBeforeSubmit && existingAnswer is not null)
            {
                // Update only the matching question row: BookInfoID + QuestionNo.
                existingAnswer.Answer = answer.Answer;
                existingAnswer.SubmitDate = submitDate;
                existingAnswer.Modify = true;
                existingAnswer.NotebookNumber = orderId;
            }
            else
            {
                await _context.KanoonBookAnswerSheets.AddAsync(new KanoonBookAnswerSheet
                {
                    UserID = userId,
                    GradeID = gradeId,
                    BookInfoID = bookInfoId,
                    QuestionNo = answer.QuestionNo,
                    Answer = answer.Answer,
                    TashrihiAnswerImage = string.Empty,
                    Tashrihiscore = null,
                    SubmitDate = submitDate,
                    // New question row should be treated as first-time submit.
                    Modify = false,
                    NotebookNumber = orderId
                }, cancellationToken);
            }

            historyItems.Add(new KanoonBookAnswerSheetHistory
            {
                UserID = userId,
                GradeID = gradeId,
                BookInfoID = bookInfoId,
                QuestionNo = answer.QuestionNo,
                Answer = answer.Answer,
                TashrihiAnswerImage = string.Empty,
                Tashrihiscore = null,
                SubmitDate = submitDate,
                // History rows are append-only; each submit creates new rows.
                Modify = existedBeforeSubmit,
                NotebookNumber = orderId
            });
        }

        if (historyItems.Count > 0)
        {
            await _context.KanoonBookAnswerSheetHistorys.AddRangeAsync(historyItems, cancellationToken);
        }

        var levelId = await _context.KanoonBookExtraDates
            .Where(x => x.BookInfoId == bookInfoId && x.OrderId == orderId)
            .Select(x => x.LevelId)
            .FirstOrDefaultAsync(cancellationToken);

        var existingLog = await _context.KanoonBookLogs
            .FirstOrDefaultAsync(
                x => x.UserId == userId
                     && x.BookInfoId == bookInfoId
                     && x.OrderId == orderId,
                cancellationToken);

        if (existingLog is null)
        {
            await _context.KanoonBookLogs.AddAsync(new KanoonBookLog
            {
                UserId = userId,
                BookInfoId = bookInfoId,
                OrderId = orderId,
                LevelId = levelId,
                RepeatNumber = 1
            }, cancellationToken);
        }
        else
        {
            existingLog.RepeatNumber += 1;
            if (levelId > 0)
            {
                existingLog.LevelId = levelId;
            }
        }

        await _context.SaveChangesAsync(cancellationToken);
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
