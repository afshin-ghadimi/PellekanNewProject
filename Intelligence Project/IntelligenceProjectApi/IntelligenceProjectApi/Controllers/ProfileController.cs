using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using IntelligenceProjectApi.Contracts.Profile;
using IntelligenceProjectApi.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace IntelligenceProjectApi.Controllers;

[ApiController]
[Authorize]
[Route("api/[controller]")]
public class ProfileController : ControllerBase
{
    private readonly IStudentRepository _studentRepository;
    private readonly IAuthService _authService;

    public ProfileController(IStudentRepository studentRepository, IAuthService authService)
    {
        _studentRepository = studentRepository;
        _authService = authService;
    }

    [HttpGet("me")]
    public async Task<IActionResult> GetMe(CancellationToken cancellationToken)
    {
        var userId = ResolveCurrentUserId();
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized(new { message = "شناسه کاربر در توکن یافت نشد." });
        }

        var profile = await _studentRepository.GetByUserIdAsync(userId, cancellationToken);
        if (profile is null)
        {
            return NotFound(new { message = "پروفایل کاربر یافت نشد." });
        }

        return Ok(profile);
    }

    [HttpPut("me")]
    public async Task<IActionResult> UpdateMe(
        [FromBody] UpdateProfileRequest request,
        CancellationToken cancellationToken)
    {
        var userId = ResolveCurrentUserId();
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized(new { message = "شناسه کاربر در توکن یافت نشد." });
        }

        var updated = await _studentRepository.UpdateByUserIdAsync(userId, request, cancellationToken);
        if (!updated)
        {
            return NotFound(new { message = "پروفایل کاربر یافت نشد." });
        }

        var profile = await _studentRepository.GetByUserIdAsync(userId, cancellationToken);
        return Ok(profile);
    }

    [HttpPut("{userId}")]
    public async Task<IActionResult> UpdateByUserId(
        string userId,
        [FromBody] UpdateProfileRequest request,
        CancellationToken cancellationToken)
    {
        var currentUserId = ResolveCurrentUserId();
        if (string.IsNullOrWhiteSpace(currentUserId))
        {
            return Unauthorized(new { message = "شناسه کاربر در توکن یافت نشد." });
        }

        if (!string.Equals(currentUserId, userId, StringComparison.OrdinalIgnoreCase))
        {
            return Forbid();
        }

        var updated = await _studentRepository.UpdateByUserIdAsync(currentUserId, request, cancellationToken);
        if (!updated)
        {
            return NotFound(new { message = "پروفایل کاربر یافت نشد." });
        }

        var profile = await _studentRepository.GetByUserIdAsync(currentUserId, cancellationToken);
        return Ok(profile);
    }

    [HttpPost("change-password")]
    public async Task<IActionResult> ChangePassword(
        [FromBody] ChangePasswordRequest request,
        CancellationToken cancellationToken)
    {
        var userId = ResolveCurrentUserId();
        if (string.IsNullOrWhiteSpace(userId))
        {
            return Unauthorized(new { message = "شناسه کاربر در توکن یافت نشد." });
        }

        var result = await _authService.ChangePasswordAsync(userId, request, cancellationToken);
        if (result.NotFound)
        {
            return NotFound(new { message = result.Error });
        }

        if (!result.Succeeded)
        {
            return BadRequest(new { message = result.Error });
        }

        return Ok(new { message = "رمز عبور با موفقیت تغییر کرد." });
    }

    private string? ResolveCurrentUserId()
    {
        return User.FindFirst(ClaimTypes.NameIdentifier)?.Value
            ?? User.FindFirst(JwtRegisteredClaimNames.Sub)?.Value
            ?? User.FindFirst("sub")?.Value;
    }
}
