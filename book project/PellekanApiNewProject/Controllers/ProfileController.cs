using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PellekanApiNewProject.Contracts.Profile;
using PellekanApiNewProject.Interfaces;
using PellekanApiNewProject.ViewModel;

namespace PellekanApiNewProject.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ProfileController : ControllerBase
{
    private readonly IStudentRepository _studentRepository;
    private readonly IAuthRepository _authRepository;

    public ProfileController(IStudentRepository studentRepository, IAuthRepository authRepository)
    {
        _studentRepository = studentRepository;
        _authRepository = authRepository;
    }

    [Authorize]
    [HttpGet("student-info")]
    public async Task<APIResult<List<GetStudentInfoItem>>> GetStudentInfo(
        [FromQuery] int gradeId,
        CancellationToken cancellationToken)
    {
        return await _studentRepository.GetStudentInfoAsync(gradeId, cancellationToken);
    }

    [HttpGet("{userId}")]
    public async Task<ActionResult<ProfileDto>> GetByUserId(string userId, CancellationToken cancellationToken)
    {
        var profile = await _studentRepository.GetByUserIdAsync(userId, cancellationToken);
        if (profile is null)
        {
            return NotFound($"پروفایل دانش‌آموز با شناسه کاربری '{userId}' یافت نشد.");
        }

        return Ok(profile);
    }

    [HttpPut("{userId}")]
    public async Task<IActionResult> UpdateByUserId(
        string userId,
        [FromBody] UpdateProfileRequest request,
        CancellationToken cancellationToken)
    {
        var updated = await _studentRepository.UpdateByUserIdAsync(userId, request, cancellationToken);
        if (!updated)
        {
            return NotFound($"پروفایل دانش‌آموز با شناسه کاربری '{userId}' یافت نشد.");
        }

        return NoContent();
    }

    [Authorize]
    [HttpPost("change-password")]
    public async Task<IActionResult> ChangePassword(
        [FromBody] ChangePasswordRequest request,
        CancellationToken cancellationToken)
    {
        var currentUserId = ResolveCurrentUserId();
        if (string.IsNullOrWhiteSpace(currentUserId))
        {
            return Unauthorized(new { message = "توکن نامعتبر است: شناسه کاربر یافت نشد." });
        }

        var result = await _authRepository.ChangePasswordAsync(currentUserId, request, cancellationToken);
        if (result.NotFound)
        {
            return NotFound(new { message = result.Error ?? "کاربر یافت نشد." });
        }

        if (!result.Succeeded)
        {
            return BadRequest(new { message = result.Error ?? "تغییر رمز عبور ناموفق بود." });
        }

        return NoContent();
    }

    private string? ResolveCurrentUserId()
    {
        var user = HttpContext.User;
        if (user?.Identity?.IsAuthenticated != true)
        {
            return null;
        }

        return user.FindFirst(ClaimTypes.NameIdentifier)?.Value?.Trim()
            ?? user.FindFirst(JwtRegisteredClaimNames.Sub)?.Value?.Trim()
            ?? user.FindFirst("sub")?.Value?.Trim();
    }
}
