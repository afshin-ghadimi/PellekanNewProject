using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PellekanApiNewProject.Contracts.Auth;
using PellekanApiNewProject.Interfaces;
using PellekanApiNewProject.Model;
using PellekanApiNewProject.ViewModel;

namespace PellekanApiNewProject.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly IAuthRepository _auth;
    private readonly IStudentRepository _studentRepository;
    private readonly PellekanDbContext _dbContext;

    public AuthController(IAuthRepository authRepository, IStudentRepository studentRepository, PellekanDbContext dbContext)
    {
        _auth = authRepository;
        _studentRepository = studentRepository;
        _dbContext = dbContext;
    }

    [HttpPost("register")]
    public async Task<ActionResult<AuthResponse>> Register(
        [FromBody] RegisterRequest request,
        CancellationToken cancellationToken)
    {
        var result = await _auth.RegisterAsync(request, cancellationToken);
        if (!result.Succeeded)
        {
            return BadRequest(new { message = result.Error });
        }

        return Ok(result.Response);
    }

    [HttpPost("register-complete")]
    [AllowAnonymous]
    public async Task<ActionResult<AuthResponse>> RegisterComplete(
        [FromBody] RegisterRequest request,
        CancellationToken cancellationToken)
    {
        var result = await _auth.CompleteRegisterAfterOtpAsync(request, cancellationToken);
        if (!result.Succeeded)
        {
            return BadRequest(new { message = result.Error });
        }

        return Ok(result.Response);
    }

    [HttpPost("login")]
    public async Task<ActionResult<AuthResponse>> Login(
        [FromBody] LoginRequest request,
        CancellationToken cancellationToken)
    {
        var result = await _auth.LoginAsync(request, cancellationToken);
        if (!result.Succeeded)
        {
            return Unauthorized(new { message = result.Error });
        }

        return Ok(result.Response);
    }

    [HttpPost("login-otp-create")]
    [AllowAnonymous]
    public async Task<APIResult<object>> LoginByOTPCreate(LoginByOTPCreateRequest request)
    {
        return await _auth.LoginByOTPCreateV2(request);
    }

    [HttpPost("login-otp-verify")]
    [AllowAnonymous]
    public async Task<APIResult<AuthResult>> LoginByOTPVerify(LoginByOTPVerifyRequest request)
    {
        return await _auth.LoginByOTPVerifyV2(request);
    }

    [HttpPost("GetByUserIdAsync")]
    [AllowAnonymous]
    public async Task<APIResult<Student>> GetByUserIdAsync()
    {
        return await _studentRepository.GetByUserIdAsync();
    }

    [HttpGet("register-states")]
    [AllowAnonymous]
    public async Task<IActionResult> GetRegisterStates(CancellationToken cancellationToken)
    {
        var states = await _dbContext.States
            .AsNoTracking()
            .OrderBy(x => x.Title)
            .Select(x => new { x.Id, x.Title })
            .ToListAsync(cancellationToken);

        return Ok(states);
    }

    [HttpGet("register-cities")]
    [AllowAnonymous]
    public async Task<IActionResult> GetRegisterCities([FromQuery] int stateId, CancellationToken cancellationToken)
    {
        var cities = await _dbContext.Cities
            .AsNoTracking()
            .Where(x => x.StateId == stateId)
            .OrderBy(x => x.Title)
            .Select(x => new { x.Id, x.Title, x.StateId })
            .ToListAsync(cancellationToken);

        return Ok(cities);
    }

    [HttpGet("register-grades")]
    [AllowAnonymous]
    public async Task<IActionResult> GetRegisterGrades(CancellationToken cancellationToken)
    {
        var grades = await _dbContext.Grades
            .AsNoTracking()
            .Where(x => x.IsActive == null || x.IsActive == true)
            .OrderBy(x => x.Title)
            .Select(x => new { x.Id, x.Title })
            .ToListAsync(cancellationToken);

        return Ok(grades);
    }
}
