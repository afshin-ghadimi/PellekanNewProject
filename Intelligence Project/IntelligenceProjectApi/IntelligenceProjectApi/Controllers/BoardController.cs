using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using IntelligenceProjectApi.Contracts.Board;
using IntelligenceProjectApi.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace IntelligenceProjectApi.Controllers;

[ApiController]
[Authorize]
[Route("api/[controller]")]
public class BoardController : ControllerBase
{
    private readonly IBoardService _boardService;

    public BoardController(IBoardService boardService)
    {
        _boardService = boardService;
    }

    [HttpGet("GetBoardExamList")]
    [HttpGet("exams")]
    public async Task<IActionResult> GetBoardExamList(
        [FromQuery] int gradeId,
        CancellationToken cancellationToken)
    {
        if (gradeId <= 0)
        {
            return BadRequest(new { message = "شناسه پایه نامعتبر است." });
        }

        var userId = ResolveCurrentUserId();
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized(new { message = "شناسه کاربر در توکن یافت نشد." });
        }

        var result = await _boardService.GetBoardExamListAsync(userId, gradeId, cancellationToken);
        return Ok(result);
    }

    [HttpGet("GetCorrectCount")]
    [HttpGet("correct-count")]
    public async Task<IActionResult> GetCorrectCount(
        [FromQuery] int gradeId,
        CancellationToken cancellationToken)
    {
        if (gradeId <= 0)
        {
            return BadRequest(new { message = "شناسه پایه نامعتبر است." });
        }

        var userId = ResolveCurrentUserId();
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized(new { message = "شناسه کاربر در توکن یافت نشد." });
        }

        var result = await _boardService.GetCorrectCountAsync(userId, gradeId, cancellationToken);
        return Ok(result);
    }

    [HttpGet("GetMonthlyExamsHistory")]
    [HttpGet("monthly-exams-history")]
    public async Task<IActionResult> GetMonthlyExamsHistory(
        [FromQuery] int gradeId,
        CancellationToken cancellationToken)
    {
        if (gradeId <= 0)
        {
            return BadRequest(new { message = "شناسه پایه نامعتبر است." });
        }

        var userId = ResolveCurrentUserId();
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized(new { message = "شناسه کاربر در توکن یافت نشد." });
        }

        var result = await _boardService.GetMonthlyExamsHistoryAsync(userId, gradeId, cancellationToken);
        return Ok(result);
    }

    [HttpGet("GetWeeklyExamsHistory")]
    [HttpGet("weekly-exams-history")]
    public async Task<IActionResult> GetWeeklyExamsHistory(
        [FromQuery] int gradeId,
        CancellationToken cancellationToken)
    {
        if (gradeId <= 0)
        {
            return BadRequest(new { message = "شناسه پایه نامعتبر است." });
        }

        var userId = ResolveCurrentUserId();
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized(new { message = "شناسه کاربر در توکن یافت نشد." });
        }

        var result = await _boardService.GetWeeklyExamsHistoryAsync(userId, gradeId, cancellationToken);
        return Ok(result);
    }

    [HttpGet("GetMonthlyExamsReport")]
    [HttpGet("monthly-exams-report")]
    public async Task<IActionResult> GetMonthlyExamsReport(
        [FromQuery] int gradeId,
        CancellationToken cancellationToken)
    {
        if (gradeId <= 0)
        {
            return BadRequest(new { message = "شناسه پایه نامعتبر است." });
        }

        var userId = ResolveCurrentUserId();
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized(new { message = "شناسه کاربر در توکن یافت نشد." });
        }

        var result = await _boardService.GetMonthlyExamsReportAsync(userId, gradeId, cancellationToken);
        return Ok(result);
    }

    [HttpGet("GetWeeklyExamsReport")]
    [HttpGet("weekly-exams-report")]
    public async Task<IActionResult> GetWeeklyExamsReport(
        [FromQuery] int gradeId,
        CancellationToken cancellationToken)
    {
        if (gradeId <= 0)
        {
            return BadRequest(new { message = "شناسه پایه نامعتبر است." });
        }

        var userId = ResolveCurrentUserId();
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized(new { message = "شناسه کاربر در توکن یافت نشد." });
        }

        var result = await _boardService.GetWeeklyExamsReportAsync(userId, gradeId, cancellationToken);
        return Ok(result);
    }

    [HttpGet("GetOnlinExamsTranscript")]
    [HttpGet("online-exams-transcript")]
    public async Task<IActionResult> GetOnlineExamsTranscript(
        [FromQuery] int testId,
        CancellationToken cancellationToken)
    {
        if (testId <= 0)
        {
            return BadRequest(new { message = "شناسه آزمون نامعتبر است." });
        }

        var userId = ResolveCurrentUserId();
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized(new { message = "شناسه کاربر در توکن یافت نشد." });
        }

        var result = await _boardService.GetOnlineExamsTranscriptAsync(userId, testId, cancellationToken);
        return Ok(result);
    }

    [HttpGet("GetRevieddQuestionList")]
    [HttpGet("reviewed-questions")]
    public async Task<IActionResult> GetReviewedQuestionList(
        [FromQuery] int gradeId,
        [FromQuery] int courseId,
        [FromQuery] int subjectId,
        CancellationToken cancellationToken)
    {
        if (gradeId <= 0 || courseId <= 0 || subjectId <= 0)
        {
            return BadRequest(new { message = "شناسه پایه، درس یا مبحث نامعتبر است." });
        }

        var userId = ResolveCurrentUserId();
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized(new { message = "شناسه کاربر در توکن یافت نشد." });
        }

        var result = await _boardService.GetReviewedQuestionListAsync(
            userId,
            gradeId,
            courseId,
            subjectId,
            cancellationToken);
        return Ok(result);
    }

    [HttpGet("GetSubjectQuestionList")]
    [HttpGet("subject-questions")]
    public async Task<IActionResult> GetSubjectQuestionList(
        [FromQuery] int gradeId,
        [FromQuery] int courseId,
        [FromQuery] int subjectId,
        [FromQuery] int type,
        [FromQuery] int isReviewed,
        CancellationToken cancellationToken)
    {
        if (gradeId <= 0 || courseId <= 0 || subjectId <= 0)
        {
            return BadRequest(new { message = "شناسه پایه، درس یا مبحث نامعتبر است." });
        }

        if (type < 1 || type > 3)
        {
            return BadRequest(new { message = "نوع سوال نامعتبر است." });
        }

        if (isReviewed < 0 || isReviewed > 1)
        {
            return BadRequest(new { message = "وضعیت مرور نامعتبر است." });
        }

        var userId = ResolveCurrentUserId();
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized(new { message = "شناسه کاربر در توکن یافت نشد." });
        }

        var result = await _boardService.GetSubjectQuestionListAsync(
            userId,
            gradeId,
            courseId,
            subjectId,
            type,
            isReviewed,
            cancellationToken);
        return Ok(result);
    }

    [HttpGet("GetSubjectReport")]
    [HttpGet("subject-report")]
    public async Task<IActionResult> GetSubjectReport(
        [FromQuery] int gradeId,
        CancellationToken cancellationToken)
    {
        if (gradeId <= 0)
        {
            return BadRequest(new { message = "شناسه پایه نامعتبر است." });
        }

        var userId = ResolveCurrentUserId();
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized(new { message = "شناسه کاربر در توکن یافت نشد." });
        }

        var result = await _boardService.GetSubjectReportAsync(userId, gradeId, cancellationToken);
        return Ok(result);
    }

    [HttpGet("GetReviewedReport")]
    [HttpGet("reviewed-report")]
    public async Task<IActionResult> GetReviewedReport(
        [FromQuery] int gradeId,
        CancellationToken cancellationToken)
    {
        if (gradeId <= 0)
        {
            return BadRequest(new { message = "شناسه پایه نامعتبر است." });
        }

        var userId = ResolveCurrentUserId();
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized(new { message = "شناسه کاربر در توکن یافت نشد." });
        }

        var result = await _boardService.GetReviewedReportAsync(userId, gradeId, cancellationToken);
        return Ok(result);
    }

    [HttpGet("GetStudentTestQuestions")]
    [HttpGet("student-test-questions")]
    public async Task<IActionResult> GetStudentTestQuestions(
        [FromQuery] int examId,
        CancellationToken cancellationToken)
    {
        if (examId <= 0)
        {
            return BadRequest(new { message = "شناسه آزمون نامعتبر است." });
        }

        var userId = ResolveCurrentUserId();
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized(new { message = "شناسه کاربر در توکن یافت نشد." });
        }

        var result = await _boardService.GetStudentTestQuestionsAsync(examId, userId, cancellationToken);
        return Ok(result);
    }

    [HttpPost("UpdateTestTranscript")]
    [HttpPost("test-transcript/update")]
    public async Task<IActionResult> UpdateTestTranscript(
        [FromQuery] int testId,
        CancellationToken cancellationToken)
    {
        if (testId <= 0)
        {
            return BadRequest(new { message = "شناسه آزمون نامعتبر است." });
        }

        var userId = ResolveCurrentUserId();
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized(new { message = "شناسه کاربر در توکن یافت نشد." });
        }

        var result = await _boardService.UpdateTestTranscriptAsync(userId, testId, cancellationToken);
        return Ok(result);
    }

    [HttpPost("SubmitTestAnswerSheet")]
    public async Task<IActionResult> SubmitTestAnswerSheet(
        [FromBody] SubmitTestAnswerSheetRequest request,
        CancellationToken cancellationToken)
    {
        if (request.TestId <= 0)
        {
            return BadRequest(new { status = 400, message = "شناسه آزمون نامعتبر است." });
        }

        if (request.Answers.Count == 0)
        {
            return BadRequest(new { status = 400, message = "حداقل یک پاسخ معتبر باید ارسال شود." });
        }

        var userId = ResolveCurrentUserId();
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized(new { status = 401, message = "شناسه کاربر در توکن یافت نشد." });
        }

        try
        {
            var result = await _boardService.SubmitTestAnswerSheetAsync(userId, request, cancellationToken);
            return Ok(new
            {
                status = 200,
                message = "پاسخ‌های آزمون با موفقیت ثبت شد.",
                data = result
            });
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { status = 400, message = ex.Message });
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { status = 400, message = ex.Message });
        }
    }

    [HttpPost("ClearTestAnswerSheet")]
    [HttpPost("/api/Exam/ClearTestAnswerSheet")]
    public async Task<IActionResult> ClearTestAnswerSheet(
        [FromBody] ClearTestAnswerSheetRequest request,
        CancellationToken cancellationToken)
    {
        if (request.TestId <= 0)
        {
            return BadRequest(new { status = 400, message = "شناسه آزمون نامعتبر است." });
        }

        var userId = ResolveCurrentUserId();
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized(new { status = 401, message = "شناسه کاربر در توکن یافت نشد." });
        }

        try
        {
            var result = await _boardService.ClearTestAnswerSheetAsync(userId, request, cancellationToken);
            return Ok(new
            {
                status = 200,
                message = "اطلاعات پاسخ آزمون پاک شد.",
                data = result
            });
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { status = 400, message = ex.Message });
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { status = 400, message = ex.Message });
        }
    }

    private string? ResolveCurrentUserId()
    {
        return User.FindFirst(ClaimTypes.NameIdentifier)?.Value
            ?? User.FindFirst(JwtRegisteredClaimNames.Sub)?.Value
            ?? User.FindFirst("sub")?.Value;
    }
}
