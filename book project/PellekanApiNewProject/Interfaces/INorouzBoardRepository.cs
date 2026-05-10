using PellekanApiNewProject.Contracts.Exam;
using PellekanApiNewProject.ViewModel;

namespace PellekanApiNewProject.Interfaces;

public interface INorouzBoardRepository
{
    Task<List<GetNorouzBoard405Item>> GetNorouzBoard405Async(
        string userId,
        int gradeId,
        CancellationToken cancellationToken = default);

    Task<List<GetNorouzBoard405V2Item>> GetNorouzBoard405V2Async(
        string userId,
        int gradeId,
        CancellationToken cancellationToken = default);

    Task<List<GetNorouzBoard405HistoryItem>> GetNorouzBoard405HistoryAsync(
        string userId,
        int gradeId,
        int weekNumber,
        CancellationToken cancellationToken = default);

    Task<List<GetNorouzBoard405HistoryV2Item>> GetNorouzBoard405HistoryV2Async(
        string userId,
        int gradeId,
        int weekNumber,
        CancellationToken cancellationToken = default);

    Task<List<GetNorouzBoard405HistoryTotalItem>> GetNorouzBoard405HistoryTotalAsync(
        string userId,
        int gradeId,
        CancellationToken cancellationToken = default);

    Task<List<GetNorouzBoard405HistoryTotalItem>> GetNorouzBoard405HistoryJamBandiAsync(
        string userId,
        int gradeId,
        CancellationToken cancellationToken = default);

    Task<List<GetBookHistoryCountItem>> GetBookHistoryCountAsync(
        string userId,
        int gradeId,
        CancellationToken cancellationToken = default);

    Task<List<GetBookHistoryCountTotalItem>> GetBookHistoryCountTotalAsync(
        string userId,
        int gradeId,
        CancellationToken cancellationToken = default);

    Task<List<GetCalendarBoard405Item>> GetCalendarBoard405Async(
        string userId,
        int gradeId,
        CancellationToken cancellationToken = default);

    Task<List<GetCalendarBoard405HistoryItem>> GetCalendarBoard405HistoryAsync(
        string userId,
        int gradeId,
        int weekNumber,
        CancellationToken cancellationToken = default);

    Task<List<GetNorouzCourseExamList405Item>> GetNorouzCourseExamList405Async(
        string userId,
        int gradeId,
        int courseId,
        CancellationToken cancellationToken = default);

    Task<List<GetNorouzAnswerSheet405Item>> GetNorouzAnswerSheet405Async(
        string userId,
        int gradeId,
        int courseId,
        int orderId,
        int levelId,
        CancellationToken cancellationToken = default);

    Task<List<GetNorouzAnswerSheet405V2Item>> GetNorouzAnswerSheet405V2Async(
        string userId,
        int gradeId,
        int courseId,
        int orderId,
        int levelId,
        int year,
        CancellationToken cancellationToken = default);

    Task UpsertNorouzGoalAsync(
        string userId,
        SubmitNorouzGoalRequest request,
        CancellationToken cancellationToken = default);
}
