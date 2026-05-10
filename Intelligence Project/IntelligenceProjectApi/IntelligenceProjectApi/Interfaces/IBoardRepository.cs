using IntelligenceProjectApi.Contracts.Board;

namespace IntelligenceProjectApi.Interfaces;

public interface IBoardRepository
{
    Task<List<BoardExamListItem>> GetBoardExamListAsync(
        string userId,
        int gradeId,
        CancellationToken cancellationToken = default);

    Task<CorrectCountSummary> GetCorrectCountAsync(
        string userId,
        int gradeId,
        CancellationToken cancellationToken = default);

    Task<List<BoardExamListItem>> GetMonthlyExamsHistoryAsync(
        string userId,
        int gradeId,
        CancellationToken cancellationToken = default);

    Task<List<BoardExamListItem>> GetWeeklyExamsHistoryAsync(
        string userId,
        int gradeId,
        CancellationToken cancellationToken = default);

    Task<MonthlyExamsReport> GetMonthlyExamsReportAsync(
        string userId,
        int gradeId,
        CancellationToken cancellationToken = default);

    Task<WeeklyExamsReport> GetWeeklyExamsReportAsync(
        string userId,
        int gradeId,
        CancellationToken cancellationToken = default);

    Task<List<OnlineExamTranscriptItem>> GetOnlineExamsTranscriptAsync(
        string userId,
        int testId,
        CancellationToken cancellationToken = default);

    Task<List<ReviewedQuestionItem>> GetReviewedQuestionListAsync(
        string userId,
        int gradeId,
        int courseId,
        int subjectId,
        CancellationToken cancellationToken = default);

    Task<List<SubjectQuestionItem>> GetSubjectQuestionListAsync(
        string userId,
        int gradeId,
        int courseId,
        int subjectId,
        int type,
        int isReviewed,
        CancellationToken cancellationToken = default);

    Task<List<SubjectReportItem>> GetSubjectReportAsync(
        string userId,
        int gradeId,
        CancellationToken cancellationToken = default);

    Task<List<ReviewedReportItem>> GetReviewedReportAsync(
        string userId,
        int gradeId,
        CancellationToken cancellationToken = default);

    Task<List<StudentTestQuestionItem>> GetStudentTestQuestionsAsync(
        int examId,
        string userId,
        CancellationToken cancellationToken = default);

    Task<List<TestTranscriptResult>> UpdateTestTranscriptAsync(
        string userId,
        int testId,
        CancellationToken cancellationToken = default);

    Task<SubmitTestAnswerSheetResult> SubmitTestAnswerSheetAsync(
        string userId,
        SubmitTestAnswerSheetRequest request,
        CancellationToken cancellationToken = default);

    Task<ClearTestAnswerSheetResult> ClearTestAnswerSheetAsync(
        string userId,
        ClearTestAnswerSheetRequest request,
        CancellationToken cancellationToken = default);
}
