using PellekanApiNewProject.ViewModel;

namespace PellekanApiNewProject.Interfaces;

public interface IExamRepository
{
    Task<List<GetOnlinExamsTranscriptItem>> GetOnlinExamsTranscriptAsync(
        string userId,
        int testId,
        CancellationToken cancellationToken = default);
    Task<List<GetNorouzPellekanExamListItem>> GetNorouzPellekanExamListAsync(
        string userId,
        int gradeId,
        CancellationToken cancellationToken = default);
    Task<List<GetPackageItemsListItem>> GetPackageItemsListAsync(
        string userId,
        int gradeId,
        int courseId,
        int examId,
        CancellationToken cancellationToken = default);
    Task<List<GetStudentTestQuestionItem>> GetStudentTestQuestionsAsync(
        int examId,
        string userId,
        CancellationToken cancellationToken = default);
    Task<List<GetPersonalReportCourseListItem>> GetPersonalReportCourseListAsync(
        string userId,
        int gradeId,
        CancellationToken cancellationToken = default);
    Task<List<GetPersonalReportItem>> GetPersonalReportAsync(
        string userId,
        int gradeId,
        int courseId,
        int type,
        CancellationToken cancellationToken = default);
    Task<List<GetPersonalReportHtmlItem>> GetPersonalReportHtmlAsync(
        string userId,
        int gradeId,
        int courseId,
        int type,
        CancellationToken cancellationToken = default);
}
