using IntelligenceProjectApi.Contracts.Auth;
using IntelligenceProjectApi.Contracts.Profile;
using IntelligenceProjectApi.Model;
using IntelligenceProjectApi.ViewModel;

namespace IntelligenceProjectApi.Interfaces;

public interface IAuthService
{
    Task<(bool Succeeded, string? Error, AuthResponse? Response)> RegisterAsync(RegisterRequest request, CancellationToken cancellationToken = default);
    Task<(bool Succeeded, string? Error, AuthResponse? Response)> CompleteRegisterAfterOtpAsync(RegisterRequest request, CancellationToken cancellationToken = default);
    Task<(bool Succeeded, string? Error, AuthResponse? Response)> LoginAsync(LoginRequest request, CancellationToken cancellationToken = default);
    Task<APIResult<object>> LoginByOTPCreateV2(LoginByOTPCreateRequest objRequest);
    Task<APIResult<AuthResult>> LoginByOTPVerifyV2(LoginByOTPVerifyRequest objRequest);
    Task<AspNetUser?> GetByUserNameOrEmailAsync(string userNameOrEmail, CancellationToken cancellationToken = default);
    Task<bool> ExistsByUserNameOrEmailAsync(string userName, string email, CancellationToken cancellationToken = default);
    Task CreateUserWithStudentAsync(AspNetUser user, Student student, CancellationToken cancellationToken = default);
    Task<(bool Succeeded, bool NotFound, string? Error)> ChangePasswordAsync(
        string userId,
        ChangePasswordRequest request,
        CancellationToken cancellationToken = default);
}
