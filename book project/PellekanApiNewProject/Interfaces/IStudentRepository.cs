using PellekanApiNewProject.Contracts.Profile;
using PellekanApiNewProject.Model;
using PellekanApiNewProject.ViewModel;

namespace PellekanApiNewProject.Interfaces;

public interface IStudentRepository : IGenericRepository<Student>
{
    Task<APIResult<Student>> GetByUserIdAsync(CancellationToken cancellationToken = default);
    Task<ProfileDto?> GetByUserIdAsync(string userId, CancellationToken cancellationToken = default);
    Task<bool> UpdateByUserIdAsync(string userId, UpdateProfileRequest request, CancellationToken cancellationToken = default);
    Task<APIResult<List<GetStudentInfoItem>>> GetStudentInfoAsync(int gradeId, CancellationToken cancellationToken = default);
}
