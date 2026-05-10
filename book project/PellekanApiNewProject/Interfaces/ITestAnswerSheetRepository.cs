using PellekanApiNewProject.Contracts.Exam;
using PellekanApiNewProject.ViewModel;

namespace PellekanApiNewProject.Interfaces;

public interface ITestAnswerSheetRepository
{
    Task<APIResult<object>> SubmitAsync(
        SubmitTestAnswerSheetRequest request,
        CancellationToken cancellationToken = default);

    Task<APIResult<object>> ClearAsync(
        ClearTestAnswerSheetRequest request,
        CancellationToken cancellationToken = default);
}
