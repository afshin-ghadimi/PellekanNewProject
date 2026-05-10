using System.IdentityModel.Tokens.Jwt;
using System.Net;
using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Data.SqlClient;
using PellekanApiNewProject.Contracts.Exam;
using PellekanApiNewProject.Interfaces;
using PellekanApiNewProject.ViewModel;

namespace PellekanApiNewProject.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class ExamController : ControllerBase
{
    private readonly INorouzBoardRepository _norouzBoardRepository;
    private readonly IExamRepository _examRepository;
    private readonly IKanoonBookAnswerSheetRepository _kanoonBookAnswerSheetRepository;
    private readonly ITestAnswerSheetRepository _testAnswerSheetRepository;

    public ExamController(
        INorouzBoardRepository norouzBoardRepository,
        IExamRepository examRepository,
        IKanoonBookAnswerSheetRepository kanoonBookAnswerSheetRepository,
        ITestAnswerSheetRepository testAnswerSheetRepository)
    {
        _norouzBoardRepository = norouzBoardRepository;
        _examRepository = examRepository;
        _kanoonBookAnswerSheetRepository = kanoonBookAnswerSheetRepository;
        _testAnswerSheetRepository = testAnswerSheetRepository;
    }

    [HttpGet(nameof(GetNorouzBoard405))]
    public async Task<APIResult<List<GetNorouzBoard405Item>>> GetNorouzBoard405(
        [FromQuery] int gradeId,
        CancellationToken cancellationToken)
    {
        return await ExecuteForCurrentUserAsync(
            userId => _norouzBoardRepository.GetNorouzBoard405Async(userId, gradeId, cancellationToken),
            (gradeId <= 0, "gradeId نامعتبر است."));
    }

    [HttpGet(nameof(GetBookHistoryCount))]
    public async Task<APIResult<List<GetBookHistoryCountItem>>> GetBookHistoryCount(
        [FromQuery] int gradeId,
        CancellationToken cancellationToken)
    {
        return await ExecuteForCurrentUserAsync(
            userId => _norouzBoardRepository.GetBookHistoryCountAsync(userId, gradeId, cancellationToken),
            (gradeId <= 0, "gradeId نامعتبر است."));
    }

    [HttpGet(nameof(GetBookHistoryCountTotal))]
    public async Task<APIResult<List<GetBookHistoryCountTotalItem>>> GetBookHistoryCountTotal(
        [FromQuery] int gradeId,
        CancellationToken cancellationToken)
    {
        return await ExecuteForCurrentUserAsync(
            userId => _norouzBoardRepository.GetBookHistoryCountTotalAsync(userId, gradeId, cancellationToken),
            (gradeId <= 0, "gradeId نامعتبر است."));
    }

    [HttpGet(nameof(GetNorouzBoard405History))]
    public async Task<APIResult<List<GetNorouzBoard405HistoryItem>>> GetNorouzBoard405History(
        [FromQuery] int gradeId,
        [FromQuery] int weekNumber,
        CancellationToken cancellationToken)
    {
        return await ExecuteForCurrentUserAsync(
            userId => _norouzBoardRepository.GetNorouzBoard405HistoryAsync(userId, gradeId, weekNumber, cancellationToken),
            (gradeId <= 0, "gradeId نامعتبر است."),
            (weekNumber <= 0, "weekNumber نامعتبر است."));
    }

    [HttpGet(nameof(GetNorouzBoard405HistoryTotal))]
    public async Task<APIResult<List<GetNorouzBoard405HistoryTotalItem>>> GetNorouzBoard405HistoryTotal(
        [FromQuery] int gradeId,
        CancellationToken cancellationToken)
    {
        return await ExecuteForCurrentUserAsync(
            userId => _norouzBoardRepository.GetNorouzBoard405HistoryTotalAsync(userId, gradeId, cancellationToken),
            (gradeId <= 0, "gradeId نامعتبر است."));
    }

    [HttpGet(nameof(GetNorouzBoard405HistoryJamBandi))]
    public async Task<APIResult<List<GetNorouzBoard405HistoryTotalItem>>> GetNorouzBoard405HistoryJamBandi(
        [FromQuery] int gradeId,
        CancellationToken cancellationToken)
    {
        return await ExecuteForCurrentUserAsync(
            userId => _norouzBoardRepository.GetNorouzBoard405HistoryJamBandiAsync(userId, gradeId, cancellationToken),
            (gradeId <= 0, "gradeId نامعتبر است."));
    }

    [HttpGet("GetNorouzBoard405History_V2")]
    public async Task<APIResult<List<GetNorouzBoard405HistoryV2Item>>> GetNorouzBoard405HistoryV2(
        [FromQuery] int gradeId,
        [FromQuery] int weekNumber,
        CancellationToken cancellationToken)
    {
        return await ExecuteForCurrentUserAsync(
            userId => _norouzBoardRepository.GetNorouzBoard405HistoryV2Async(userId, gradeId, weekNumber, cancellationToken),
            (gradeId <= 0, "gradeId نامعتبر است."),
            (weekNumber <= 0, "weekNumber نامعتبر است."));
    }

    [HttpGet("GetNorouzBoard405_V2")]
    public async Task<APIResult<List<GetNorouzBoard405V2Item>>> GetNorouzBoard405V2(
        [FromQuery] int gradeId,
        CancellationToken cancellationToken)
    {
        return await ExecuteForCurrentUserAsync(
            userId => _norouzBoardRepository.GetNorouzBoard405V2Async(userId, gradeId, cancellationToken),
            (gradeId <= 0, "gradeId نامعتبر است."));
    }

    [HttpGet(nameof(GetCalendarBoard405))]
    public async Task<APIResult<List<GetCalendarBoard405Item>>> GetCalendarBoard405(
        [FromQuery] int gradeId,
        CancellationToken cancellationToken)
    {
        return await ExecuteForCurrentUserAsync(
            userId => _norouzBoardRepository.GetCalendarBoard405Async(userId, gradeId, cancellationToken),
            (gradeId <= 0, "gradeId نامعتبر است."));
    }

    [HttpGet(nameof(GetCalendarBoard405History))]
    public async Task<APIResult<List<GetCalendarBoard405HistoryItem>>> GetCalendarBoard405History(
        [FromQuery] int gradeId,
        [FromQuery] int weekNumber,
        CancellationToken cancellationToken)
    {
        return await ExecuteForCurrentUserAsync(
            userId => _norouzBoardRepository.GetCalendarBoard405HistoryAsync(userId, gradeId, weekNumber, cancellationToken),
            (gradeId <= 0, "gradeId نامعتبر است."),
            (weekNumber <= 0, "weekNumber نامعتبر است."));
    }

    [HttpGet(nameof(GetNorouzCourseExamList405))]
    public async Task<APIResult<List<GetNorouzCourseExamList405Item>>> GetNorouzCourseExamList405(
        [FromQuery] int gradeId,
        [FromQuery] int courseId,
        CancellationToken cancellationToken)
    {
        return await ExecuteForCurrentUserAsync(
            userId => _norouzBoardRepository.GetNorouzCourseExamList405Async(userId, gradeId, courseId, cancellationToken),
            (gradeId <= 0, "gradeId نامعتبر است."),
            (courseId <= 0, "courseId نامعتبر است."));
    }

    [HttpGet(nameof(GetNorouzAnswerSheet405))]
    public async Task<APIResult<List<GetNorouzAnswerSheet405Item>>> GetNorouzAnswerSheet405(
        [FromQuery] int gradeId,
        [FromQuery] int courseId,
        [FromQuery] int orderId,
        [FromQuery] int levelId,
        CancellationToken cancellationToken)
    {
        return await ExecuteForCurrentUserAsync(
            userId => _norouzBoardRepository.GetNorouzAnswerSheet405Async(userId, gradeId, courseId, orderId, levelId, cancellationToken),
            (gradeId <= 0, "gradeId نامعتبر است."),
            (courseId <= 0, "courseId نامعتبر است."),
            (orderId <= 0, "orderId نامعتبر است."),
            (levelId <= 0, "levelId نامعتبر است."));
    }

    [HttpGet("GetNorouzAnswerSheet405_V2")]
    public async Task<APIResult<List<GetNorouzAnswerSheet405V2Item>>> GetNorouzAnswerSheet405V2(
        [FromQuery] int gradeId,
        [FromQuery] int courseId,
        [FromQuery] int orderId,
        [FromQuery] int levelId,
        [FromQuery] int year,
        CancellationToken cancellationToken)
    {
        return await ExecuteForCurrentUserAsync(
            userId => _norouzBoardRepository.GetNorouzAnswerSheet405V2Async(userId, gradeId, courseId, orderId, levelId, year, cancellationToken),
            (gradeId <= 0, "gradeId نامعتبر است."),
            (courseId <= 0, "courseId نامعتبر است."),
            (orderId <= 0, "orderId نامعتبر است."),
            (levelId <= 0, "levelId نامعتبر است."),
            (year <= 0, "year نامعتبر است."));
    }

    [HttpGet(nameof(GetNorouzPellekanExamList))]
    public async Task<APIResult<List<GetNorouzPellekanExamListItem>>> GetNorouzPellekanExamList(
        [FromQuery] int gradeId,
        CancellationToken cancellationToken)
    {
        return await ExecuteForCurrentUserAsync(
            userId => _examRepository.GetNorouzPellekanExamListAsync(userId, gradeId, cancellationToken),
            (gradeId <= 0, "gradeId نامعتبر است."));
    }

    [HttpGet(nameof(GetOnlinExamsTranscript))]
    public async Task<APIResult<List<GetOnlinExamsTranscriptItem>>> GetOnlinExamsTranscript(
        [FromQuery] int testId,
        CancellationToken cancellationToken)
    {
        return await ExecuteForCurrentUserAsync(
            userId => _examRepository.GetOnlinExamsTranscriptAsync(userId, testId, cancellationToken),
            (testId <= 0, "testId نامعتبر است."));
    }

    [HttpGet(nameof(GetStudentTestQuestions))]
    public async Task<APIResult<List<GetStudentTestQuestionItem>>> GetStudentTestQuestions(
        [FromQuery] int examId,
        CancellationToken cancellationToken)
    {
        return await ExecuteForCurrentUserAsync(
            userId => _examRepository.GetStudentTestQuestionsAsync(examId, userId, cancellationToken),
            (examId <= 0, "examId نامعتبر است."));
    }

    [HttpGet(nameof(GetPersonalReportCourseList))]
    public async Task<APIResult<List<GetPersonalReportCourseListItem>>> GetPersonalReportCourseList(
        [FromQuery] int gradeId,
        CancellationToken cancellationToken)
    {
        return await ExecuteForCurrentUserAsync(
            userId => _examRepository.GetPersonalReportCourseListAsync(userId, gradeId, cancellationToken),
            (gradeId <= 0, "gradeId نامعتبر است."));
    }

    [HttpGet(nameof(GetPersonalReport))]
    public async Task<APIResult<List<GetPersonalReportItem>>> GetPersonalReport(
        [FromQuery] int gradeId,
        [FromQuery] int courseId,
        [FromQuery] int type,
        CancellationToken cancellationToken)
    {
        return await ExecuteForCurrentUserAsync(
            userId => _examRepository.GetPersonalReportAsync(userId, gradeId, courseId, type, cancellationToken),
            (gradeId <= 0, "gradeId نامعتبر است."),
            (courseId <= 0, "courseId نامعتبر است."),
            (type <= 0, "type نامعتبر است."));
    }

    [HttpGet(nameof(GetPersonalReportHtml))]
    public async Task<APIResult<List<GetPersonalReportHtmlItem>>> GetPersonalReportHtml(
        [FromQuery] int gradeId,
        [FromQuery] int courseId,
        [FromQuery] int type,
        CancellationToken cancellationToken)
    {
        return await ExecuteForCurrentUserAsync(
            userId => _examRepository.GetPersonalReportHtmlAsync(userId, gradeId, courseId, type, cancellationToken),
            (gradeId <= 0, "gradeId نامعتبر است."),
            (courseId <= 0, "courseId نامعتبر است."),
            (type <= 0, "type نامعتبر است."));
    }

    [HttpPost(nameof(SubmitKanoonBookAnswerSheet))]
    public async Task<APIResult<object>> SubmitKanoonBookAnswerSheet(
        [FromBody] SubmitKanoonBookAnswerSheetRequest request,
        CancellationToken cancellationToken)
    {
        var userId = GetCurrentUserId();
        if (string.IsNullOrWhiteSpace(userId))
        {
            return UnauthorizedResult<object>();
        }

        return await _kanoonBookAnswerSheetRepository.SubmitAsync(userId, request, cancellationToken);
    }

    [HttpPost(nameof(SubmitNorouzGoal))]
    public async Task<APIResult<object>> SubmitNorouzGoal(
        [FromBody] SubmitNorouzGoalRequest request,
        CancellationToken cancellationToken)
    {
        var result = new APIResult<object>();

        if (request is null)
        {
            result.Status = (int)HttpStatusCode.BadRequest;
            result.Message = "درخواست نامعتبر است.";
            return result;
        }

        if (request.BookInfoId <= 0 || request.OrderId <= 0 || request.LevelId <= 0)
        {
            result.Status = (int)HttpStatusCode.BadRequest;
            result.Message = "پارامترهای هدف نامعتبر است.";
            return result;
        }

        if (request.Goal < 0 || request.Goal > 10)
        {
            result.Status = (int)HttpStatusCode.BadRequest;
            result.Message = "هدف باید عددی بین 0 تا 10 باشد.";
            return result;
        }

        var userId = GetCurrentUserId();
        if (string.IsNullOrWhiteSpace(userId))
        {
            return UnauthorizedResult<object>();
        }

        try
        {
            await _norouzBoardRepository.UpsertNorouzGoalAsync(userId, request, cancellationToken);
            result.Status = (int)HttpStatusCode.OK;
            result.Message = "هدف با موفقیت ثبت شد.";
            result.Data = new
            {
                request.BookInfoId,
                request.OrderId,
                request.LevelId,
                request.Goal
            };
        }
        catch (SqlException ex) when (IsMissingNorouzGoal(ex))
        {
            result.Status = (int)HttpStatusCode.ServiceUnavailable;
            result.Message = "جدول موردنیاز برای هدف نوروز (NorouzGoal) در دیتابیس موجود نیست.";
        }

        return result;
    }

    [HttpPost(nameof(SubmitTestAnswerSheet))]
    public async Task<APIResult<object>> SubmitTestAnswerSheet(
        [FromBody] SubmitTestAnswerSheetRequest request,
        CancellationToken cancellationToken)
    {
        return await _testAnswerSheetRepository.SubmitAsync(request, cancellationToken);
    }

    [HttpPost(nameof(ClearTestAnswerSheet))]
    public async Task<APIResult<object>> ClearTestAnswerSheet(
        [FromBody] ClearTestAnswerSheetRequest request,
        CancellationToken cancellationToken)
    {
        return await _testAnswerSheetRepository.ClearAsync(request, cancellationToken);
    }

    private async Task<APIResult<List<T>>> ExecuteForCurrentUserAsync<T>(
        Func<string, Task<List<T>>> load,
        params (bool IsInvalid, string Message)[] validations)
    {
        var result = new APIResult<List<T>>
        {
            Data = new List<T>()
        };

        foreach (var validation in validations)
        {
            if (validation.IsInvalid)
            {
                result.Status = (int)HttpStatusCode.BadRequest;
                result.Message = validation.Message;
                return result;
            }
        }

        var userId = GetCurrentUserId();
        if (string.IsNullOrWhiteSpace(userId))
        {
            result.Status = (int)HttpStatusCode.Unauthorized;
            result.Message = "کاربر نامعتبر است.";
            return result;
        }

        result.Data = await load(userId);
        result.Status = (int)HttpStatusCode.OK;
        return result;
    }

    private APIResult<T> UnauthorizedResult<T>()
    {
        return new APIResult<T>
        {
            Status = (int)HttpStatusCode.Unauthorized,
            Message = "کاربر نامعتبر است."
        };
    }

    private string? GetCurrentUserId()
    {
        return User.FindFirst(ClaimTypes.NameIdentifier)?.Value?.Trim()
            ?? User.FindFirst(JwtRegisteredClaimNames.Sub)?.Value?.Trim()
            ?? User.FindFirst("sub")?.Value?.Trim();
    }

    private static bool IsMissingNorouzGoal(SqlException ex)
    {
        return ex.Number == 208 &&
               ex.Message.Contains("NorouzGoal", StringComparison.OrdinalIgnoreCase);
    }
}
