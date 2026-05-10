using IntelligenceProjectApi.Contracts.Board;
using IntelligenceProjectApi.Interfaces;

namespace IntelligenceProjectApi.Services;

public class BoardService : IBoardService
{
    private readonly IBoardRepository _boardRepository;

    public BoardService(IBoardRepository boardRepository)
    {
        _boardRepository = boardRepository;
    }

    public Task<List<BoardExamListItem>> GetBoardExamListAsync(
        string userId,
        int gradeId,
        CancellationToken cancellationToken = default)
    {
        return _boardRepository.GetBoardExamListAsync(userId, gradeId, cancellationToken);
    }

    public Task<CorrectCountSummary> GetCorrectCountAsync(
        string userId,
        int gradeId,
        CancellationToken cancellationToken = default)
    {
        return _boardRepository.GetCorrectCountAsync(userId, gradeId, cancellationToken);
    }

    public Task<List<BoardExamListItem>> GetMonthlyExamsHistoryAsync(
        string userId,
        int gradeId,
        CancellationToken cancellationToken = default)
    {
        return _boardRepository.GetMonthlyExamsHistoryAsync(userId, gradeId, cancellationToken);
    }

    public Task<List<BoardExamListItem>> GetWeeklyExamsHistoryAsync(
        string userId,
        int gradeId,
        CancellationToken cancellationToken = default)
    {
        return _boardRepository.GetWeeklyExamsHistoryAsync(userId, gradeId, cancellationToken);
    }

    public Task<MonthlyExamsReport> GetMonthlyExamsReportAsync(
        string userId,
        int gradeId,
        CancellationToken cancellationToken = default)
    {
        return _boardRepository.GetMonthlyExamsReportAsync(userId, gradeId, cancellationToken);
    }

    public Task<WeeklyExamsReport> GetWeeklyExamsReportAsync(
        string userId,
        int gradeId,
        CancellationToken cancellationToken = default)
    {
        return _boardRepository.GetWeeklyExamsReportAsync(userId, gradeId, cancellationToken);
    }

    public Task<List<OnlineExamTranscriptItem>> GetOnlineExamsTranscriptAsync(
        string userId,
        int testId,
        CancellationToken cancellationToken = default)
    {
        return _boardRepository.GetOnlineExamsTranscriptAsync(userId, testId, cancellationToken);
    }

    public Task<List<ReviewedQuestionItem>> GetReviewedQuestionListAsync(
        string userId,
        int gradeId,
        int courseId,
        int subjectId,
        CancellationToken cancellationToken = default)
    {
        return _boardRepository.GetReviewedQuestionListAsync(
            userId,
            gradeId,
            courseId,
            subjectId,
            cancellationToken);
    }

    public Task<List<SubjectQuestionItem>> GetSubjectQuestionListAsync(
        string userId,
        int gradeId,
        int courseId,
        int subjectId,
        int type,
        int isReviewed,
        CancellationToken cancellationToken = default)
    {
        return _boardRepository.GetSubjectQuestionListAsync(
            userId,
            gradeId,
            courseId,
            subjectId,
            type,
            isReviewed,
            cancellationToken);
    }

    public Task<List<SubjectReportItem>> GetSubjectReportAsync(
        string userId,
        int gradeId,
        CancellationToken cancellationToken = default)
    {
        return _boardRepository.GetSubjectReportAsync(userId, gradeId, cancellationToken);
    }

    public Task<List<ReviewedReportItem>> GetReviewedReportAsync(
        string userId,
        int gradeId,
        CancellationToken cancellationToken = default)
    {
        return _boardRepository.GetReviewedReportAsync(userId, gradeId, cancellationToken);
    }

    public Task<List<StudentTestQuestionItem>> GetStudentTestQuestionsAsync(
        int examId,
        string userId,
        CancellationToken cancellationToken = default)
    {
        return _boardRepository.GetStudentTestQuestionsAsync(examId, userId, cancellationToken);
    }

    public Task<List<TestTranscriptResult>> UpdateTestTranscriptAsync(
        string userId,
        int testId,
        CancellationToken cancellationToken = default)
    {
        return _boardRepository.UpdateTestTranscriptAsync(userId, testId, cancellationToken);
    }

    public Task<SubmitTestAnswerSheetResult> SubmitTestAnswerSheetAsync(
        string userId,
        SubmitTestAnswerSheetRequest request,
        CancellationToken cancellationToken = default)
    {
        return _boardRepository.SubmitTestAnswerSheetAsync(userId, request, cancellationToken);
    }

    public Task<ClearTestAnswerSheetResult> ClearTestAnswerSheetAsync(
        string userId,
        ClearTestAnswerSheetRequest request,
        CancellationToken cancellationToken = default)
    {
        return _boardRepository.ClearTestAnswerSheetAsync(userId, request, cancellationToken);
    }
}
