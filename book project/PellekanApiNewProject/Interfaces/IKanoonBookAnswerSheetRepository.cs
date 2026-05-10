using PellekanApiNewProject.Contracts.Exam;
using PellekanApiNewProject.ViewModel;

namespace PellekanApiNewProject.Interfaces;

public interface IKanoonBookAnswerSheetRepository
{
    Task<APIResult<object>> SubmitAsync(
        string userId,
        SubmitKanoonBookAnswerSheetRequest request,
        CancellationToken cancellationToken = default);

    Task ReplaceAnswersAsync(
        string userId,
        int gradeId,
        int bookInfoId,
        int orderId,
        IReadOnlyCollection<SubmitKanoonBookAnswerSheetAnswerItemRequest> answers,
        CancellationToken cancellationToken = default);
}
