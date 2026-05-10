using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using PellekanApiNewProject.Contracts.Auth;
using PellekanApiNewProject.Contracts.Profile;
using PellekanApiNewProject.Interfaces;
using PellekanApiNewProject.Model;
using PellekanApiNewProject.ViewModel;
using System.Net;
using PellekanApiNewProject.Helper;
using Newtonsoft.Json.Linq;

namespace PellekanApiNewProject.Repositories;

public class AuthRepository : IAuthRepository
{
    private readonly PellekanDbContext objContext;
    private readonly IPasswordHasher<AspNetUser> _passwordHasher;
    private readonly IConfiguration _configuration;
    private readonly IConfig objAppConfig;
    private readonly ISSO objServiceSSO;
    private readonly IHttpContextAccessor _httpContextAccessor;
    private readonly ILogger<AuthRepository> _logger;

    public AuthRepository(
        PellekanDbContext objContext,
        IPasswordHasher<AspNetUser> passwordHasher,
        IConfiguration configuration,
        IConfig objAppConfig,
        ISSO objServiceSSO,
        IHttpContextAccessor httpContextAccessor,
        ILogger<AuthRepository> logger)
    {
        this.objContext = objContext;
        _passwordHasher = passwordHasher;
        _configuration = configuration;
        this.objAppConfig = objAppConfig;
        this.objServiceSSO = objServiceSSO;
        _httpContextAccessor = httpContextAccessor;
        _logger = logger;

    }

    public Task<AspNetUser?> GetByUserNameOrEmailAsync(string userNameOrEmail, CancellationToken cancellationToken = default)
    {
        var normalized = userNameOrEmail.Trim().ToUpperInvariant();

        return objContext.AspNetUsers
            .AsTracking()
            .FirstOrDefaultAsync(
                u =>
                    u.NormalizedUserName == normalized ||
                    u.NormalizedEmail == normalized ||
                    (u.UserName != null && u.UserName.ToUpper() == normalized) ||
                    (u.Email != null && u.Email.ToUpper() == normalized) ||
                    (u.PhoneNumber != null && u.PhoneNumber.ToUpper() == normalized),
                cancellationToken);
    }

    public Task<bool> ExistsByUserNameOrEmailAsync(string userName, string email, CancellationToken cancellationToken = default)
    {
        var normalizedUserName = userName.Trim().ToUpperInvariant();
        var normalizedEmail = email.Trim().ToUpperInvariant();

        return objContext.AspNetUsers.AnyAsync(
            u =>
                u.NormalizedUserName == normalizedUserName ||
                u.NormalizedEmail == normalizedEmail ||
                (u.UserName != null && u.UserName.ToUpper() == normalizedUserName) ||
                (u.Email != null && u.Email.ToUpper() == normalizedEmail),
            cancellationToken);
    }

    public async Task CreateUserWithStudentAsync(AspNetUser user, Student student, CancellationToken cancellationToken = default)
    {
        await using var transaction = await objContext.Database.BeginTransactionAsync(cancellationToken);

        await objContext.AspNetUsers.AddAsync(user, cancellationToken);

        var existingStudent = await objContext.Students
            .FirstOrDefaultAsync(s => s.UserId == user.Id, cancellationToken);

        if (existingStudent is null)
        {
            student.UserId = user.Id;
            await objContext.Students.AddAsync(student, cancellationToken);
        }
        else
        {
            existingStudent.Name = student.Name ?? existingStudent.Name;
            existingStudent.Family = student.Family ?? existingStudent.Family;
            existingStudent.NationalCode = student.NationalCode ?? existingStudent.NationalCode;
            existingStudent.GradeId = student.GradeId ?? existingStudent.GradeId;
            existingStudent.CityId = student.CityId ?? existingStudent.CityId;
            existingStudent.BirthDay = student.BirthDay ?? existingStudent.BirthDay;
            existingStudent.IsActive = student.IsActive;
            existingStudent.LastUpdate = DateTime.UtcNow;
        }

        await objContext.SaveChangesAsync(cancellationToken);
        await transaction.CommitAsync(cancellationToken);
    }

    public async Task<(bool Succeeded, string? Error, AuthResponse? Response)> RegisterAsync(
        RegisterRequest request,
        CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(request.PhoneNumber) ||
            string.IsNullOrWhiteSpace(request.Password))
        {
            return (false, "شماره موبایل و رمز عبور الزامی است.", null);
        }

        var normalizedPassword = NormalizePasswordDigits(request.Password);
        if (normalizedPassword.Length < 6)
        {
            return (false, "رمز عبور باید حداقل 6 کاراکتر باشد.", null);
        }

        var mobile = ConvertHelper.GetNumberToEnglish(request.PhoneNumber.Trim());
        var generatedEmail = $"mobile-{mobile}@pellekan.local";

        if (request.StateId is null || request.CityId is null || request.GradeId is null)
        {
            return (false, "انتخاب استان، شهر و پایه تحصیلی الزامی است.", null);
        }

        var stateExists = await objContext.States
            .AnyAsync(x => x.Id == request.StateId.Value, cancellationToken);
        if (!stateExists)
        {
            return (false, "استان انتخاب‌شده معتبر نیست.", null);
        }

        var cityExistsForState = await objContext.Cities
            .AnyAsync(x => x.Id == request.CityId.Value && x.StateId == request.StateId.Value, cancellationToken);
        if (!cityExistsForState)
        {
            return (false, "شهر انتخاب‌شده برای استان انتخاب‌شده معتبر نیست.", null);
        }

        var gradeExists = await objContext.Grades
            .AnyAsync(x => x.Id == request.GradeId.Value, cancellationToken);
        if (!gradeExists)
        {
            return (false, "پایه تحصیلی انتخاب‌شده معتبر نیست.", null);
        }

        var exists = await ExistsByUserNameOrEmailAsync(
            mobile,
            generatedEmail,
            cancellationToken);

        if (exists)
        {
            return (false, "کاربری با این شماره موبایل قبلا ثبت شده است.", null);
        }

        var user = new AspNetUser
        {
            Id = Guid.NewGuid().ToString(),
            UserName = mobile,
            Name = request.FirstName?.Trim(),
            Family = request.LastName?.Trim(),
            NormalizedUserName = mobile.ToUpperInvariant(),
            Email = generatedEmail,
            NormalizedEmail = generatedEmail.ToUpperInvariant(),
            EmailConfirmed = false,
            SecurityStamp = Guid.NewGuid().ToString(),
            ConcurrencyStamp = Guid.NewGuid().ToString(),
            RegisterDate = request.RegisterDate?.ToUniversalTime() ?? DateTime.UtcNow,
            PhoneNumber = mobile,
            PhoneNumberConfirmed = false,
            TwoFactorEnabled = false,
            LockoutEnabled = false,
            AccessFailedCount = 0
        };

        user.PasswordHash = _passwordHasher.HashPassword(user, normalizedPassword);

        var student = new Student
        {
            UserId = user.Id,
            Name = request.FirstName,
            Family = request.LastName,
            NationalCode = request.NationalCode,
            GradeId = request.GradeId,
            CityId = request.CityId,
            IsActive = true,
            Gender = false,
            EntryDate = DateTime.UtcNow,
            LastUpdate = DateTime.UtcNow
        };

        await CreateUserWithStudentAsync(user, student, cancellationToken);

        var response = BuildAuthResponse(user);
        return (true, null, response);
    }

    public async Task<(bool Succeeded, string? Error, AuthResponse? Response)> CompleteRegisterAfterOtpAsync(
        RegisterRequest request,
        CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(request.PhoneNumber) ||
            string.IsNullOrWhiteSpace(request.Password))
        {
            return (false, "شماره موبایل و رمز عبور الزامی است.", null);
        }

        var normalizedPassword = NormalizePasswordDigits(request.Password);
        if (normalizedPassword.Length < 6)
        {
            return (false, "رمز عبور باید حداقل 6 کاراکتر باشد.", null);
        }

        var mobile = ConvertHelper.GetNumberToEnglish(request.PhoneNumber.Trim());
        var generatedEmail = $"mobile-{mobile}@pellekan.local";

        if (request.StateId is null || request.CityId is null || request.GradeId is null)
        {
            return (false, "انتخاب استان، شهر و پایه تحصیلی الزامی است.", null);
        }

        var stateExists = await objContext.States
            .AnyAsync(x => x.Id == request.StateId.Value, cancellationToken);
        if (!stateExists)
        {
            return (false, "استان انتخاب‌شده معتبر نیست.", null);
        }

        var cityExistsForState = await objContext.Cities
            .AnyAsync(x => x.Id == request.CityId.Value && x.StateId == request.StateId.Value, cancellationToken);
        if (!cityExistsForState)
        {
            return (false, "شهر انتخاب‌شده برای استان انتخاب‌شده معتبر نیست.", null);
        }

        var gradeExists = await objContext.Grades
            .AnyAsync(x => x.Id == request.GradeId.Value, cancellationToken);
        if (!gradeExists)
        {
            return (false, "پایه تحصیلی انتخاب‌شده معتبر نیست.", null);
        }

        var existingUser = await objContext.AspNetUsers
            .AsTracking()
            .FirstOrDefaultAsync(
                u => u.UserName == mobile || u.PhoneNumber == mobile,
                cancellationToken);

        if (existingUser is null)
        {
            return await RegisterAsync(request, cancellationToken);
        }

        var duplicateUser = await objContext.AspNetUsers
            .AnyAsync(
                u => u.Id != existingUser.Id &&
                     ((u.NormalizedUserName != null && u.NormalizedUserName == mobile.ToUpperInvariant()) ||
                      (u.UserName != null && u.UserName == mobile) ||
                      (u.NormalizedEmail != null && u.NormalizedEmail == generatedEmail.ToUpperInvariant()) ||
                      (u.Email != null && u.Email == generatedEmail)),
                cancellationToken);
        if (duplicateUser)
        {
            return (false, "کاربری با این شماره موبایل قبلا ثبت شده است.", null);
        }

        existingUser.UserName = mobile;
        existingUser.NormalizedUserName = mobile.ToUpperInvariant();
        existingUser.PhoneNumber = mobile;
        existingUser.Email = generatedEmail;
        existingUser.NormalizedEmail = generatedEmail.ToUpperInvariant();
        existingUser.Name = request.FirstName?.Trim();
        existingUser.Family = request.LastName?.Trim();
        existingUser.PasswordHash = _passwordHasher.HashPassword(existingUser, normalizedPassword);
        existingUser.SecurityStamp = Guid.NewGuid().ToString();
        existingUser.ConcurrencyStamp = Guid.NewGuid().ToString();

        var student = await objContext.Students
            .AsTracking()
            .FirstOrDefaultAsync(s => s.UserId == existingUser.Id, cancellationToken);

        if (student is null)
        {
            student = new Student
            {
                UserId = existingUser.Id,
                EntryDate = DateTime.UtcNow,
                IsActive = true,
                Gender = false
            };

            await objContext.Students.AddAsync(student, cancellationToken);
        }

        student.Name = request.FirstName?.Trim();
        student.Family = request.LastName?.Trim();
        student.NationalCode = request.NationalCode?.Trim();
        student.GradeId = request.GradeId;
        student.CityId = request.CityId;
        student.LastUpdate = DateTime.UtcNow;

        await objContext.SaveChangesAsync(cancellationToken);

        var response = BuildAuthResponse(existingUser);
        return (true, null, response);
    }

    public async Task<(bool Succeeded, string? Error, AuthResponse? Response)> LoginAsync(
        LoginRequest request,
        CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(request.UserNameOrEmail) || string.IsNullOrWhiteSpace(request.Password))
        {
            return (false, "نام کاربری/ایمیل و رمز عبور الزامی است.", null);
        }

        var normalizedPassword = NormalizePasswordDigits(request.Password);

        var normalizedUserNameOrEmail = ConvertHelper.GetNumberToEnglish(request.UserNameOrEmail.Trim());
        var user = await GetByUserNameOrEmailAsync(normalizedUserNameOrEmail, cancellationToken);
        if (user is null || string.IsNullOrWhiteSpace(user.PasswordHash))
        {
            return (false, "نام کاربری/ایمیل یا رمز عبور اشتباه است.", null);
        }
        
        var verifyResult = _passwordHasher.VerifyHashedPassword(user, user.PasswordHash, normalizedPassword);
        if (verifyResult == PasswordVerificationResult.Failed)
        {
            var trimmedPassword = normalizedPassword.Trim();
            if (!string.Equals(trimmedPassword, normalizedPassword, StringComparison.Ordinal))
            {
                verifyResult = _passwordHasher.VerifyHashedPassword(user, user.PasswordHash, trimmedPassword);
            }
        }

        if (verifyResult == PasswordVerificationResult.Failed)
        {
            return (false, "نام کاربری/ایمیل یا رمز عبور اشتباه است.", null);
        }

        var response = BuildAuthResponse(user);
        await SyncStudentInfoFromApiAsync(response.AccessToken, user.Id, cancellationToken);
        return (true, null, response);
    }

    public async Task<(bool Succeeded, bool NotFound, string? Error)> ChangePasswordAsync(
        string userId,
        ChangePasswordRequest request,
        CancellationToken cancellationToken = default)
    {
        var normalizedNewPassword = NormalizePasswordDigits(request.NewPassword);
        var normalizedConfirmPassword = NormalizePasswordDigits(request.ConfirmNewPassword);

        if (string.IsNullOrWhiteSpace(normalizedNewPassword) ||
            string.IsNullOrWhiteSpace(normalizedConfirmPassword))
        {
            return (false, false, "رمز عبور جدید و تکرار آن الزامی است.");
        }

        if (!string.Equals(normalizedNewPassword, normalizedConfirmPassword, StringComparison.Ordinal))
        {
            return (false, false, "رمز عبور جدید و تکرار آن یکسان نیست.");
        }

        if (normalizedNewPassword.Length < 6)
        {
            return (false, false, "رمز عبور باید حداقل 6 کاراکتر باشد.");
        }

        var user = await objContext.AspNetUsers
            .AsTracking()
            .FirstOrDefaultAsync(x => x.Id == userId, cancellationToken);

        if (user is null)
        {
            return (false, true, "کاربر یافت نشد.");
        }

        if (!string.IsNullOrWhiteSpace(user.PasswordHash) &&
            _passwordHasher.VerifyHashedPassword(user, user.PasswordHash, normalizedNewPassword) != PasswordVerificationResult.Failed)
        {
            return (false, false, "رمز عبور جدید نباید با رمز عبور فعلی یکسان باشد.");
        }

        user.PasswordHash = _passwordHasher.HashPassword(user, normalizedNewPassword);
        user.SecurityStamp = Guid.NewGuid().ToString();
        user.ConcurrencyStamp = Guid.NewGuid().ToString();

        await objContext.SaveChangesAsync(cancellationToken);
        return (true, false, null);
    }

    private static string NormalizePasswordDigits(string password)
    {
        if (string.IsNullOrEmpty(password))
        {
            return string.Empty;
        }

        return password
            .Replace('?', '0')
            .Replace('?', '1')
            .Replace('?', '2')
            .Replace('?', '3')
            .Replace('?', '4')
            .Replace('?', '5')
            .Replace('?', '6')
            .Replace('?', '7')
            .Replace('?', '8')
            .Replace('?', '9')
            .Replace('?', '0')
            .Replace('?', '1')
            .Replace('?', '2')
            .Replace('?', '3')
            .Replace('?', '4')
            .Replace('?', '5')
            .Replace('?', '6')
            .Replace('?', '7')
            .Replace('?', '8')
            .Replace('?', '9');
    }

    private AuthResponse BuildAuthResponse(AspNetUser user)
    {
        var key = _configuration["Jwt:Key"];
        if (string.IsNullOrWhiteSpace(key))
        {
            throw new InvalidOperationException("کلید Jwt:Key در تنظیمات پیکربندی نشده است.");
        }

        var issuer = _configuration["Jwt:Issuer"] ?? "PellekanApi";
        var audience = _configuration["Jwt:Audience"] ?? "PellekanClient";
        var expireMinutes = int.TryParse(_configuration["Jwt:ExpireMinutes"], out var minutes) ? minutes : 60;

        var expiresAt = DateTime.UtcNow.AddMinutes(expireMinutes);

        var claims = new List<Claim>
        {
            new(JwtRegisteredClaimNames.Sub, user.Id),
            new(JwtRegisteredClaimNames.UniqueName, user.UserName ?? string.Empty),
            new(JwtRegisteredClaimNames.Email, user.Email ?? string.Empty),
            new(ClaimTypes.NameIdentifier, user.Id)
        };

        var signingKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(key));
        var credentials = new SigningCredentials(signingKey, SecurityAlgorithms.HmacSha256);

        var token = new JwtSecurityToken(
            issuer: issuer,
            audience: audience,
            claims: claims,
            expires: expiresAt,
            signingCredentials: credentials);

        return new AuthResponse
        {
            AccessToken = new JwtSecurityTokenHandler().WriteToken(token),
            ExpiresAtUtc = expiresAt,
            UserId = user.Id,
            UserName = user.UserName,
            Email = user.Email
        };
    }

     public async Task<APIResult<object>> LoginByOTPCreateV2(LoginByOTPCreateRequest objRequest)
        {
            var objAPIResult = new APIResult<object>();
            if (objRequest is null || string.IsNullOrWhiteSpace(objRequest.Mobile))
            {
                objAPIResult.Status = (int)HttpStatusCode.BadRequest;
                objAPIResult.Message = "شماره موبایل الزامی است.";
                return objAPIResult;
            }

            

            var objCreateOTPRequest = new CreateOTPRequest()
            {
                Mobile = objRequest.Mobile,
                SendSMS = true
            };
            var objCreateOTPResult = await objServiceSSO.GetCreateOTP(objCreateOTPRequest);
            if (objCreateOTPResult != null && objCreateOTPResult.Status == CreateOTPResult.EnmCreateOTP.Success)
            {
                objAPIResult.Status = (int)HttpStatusCode.OK;
                objAPIResult.Message = "کد تایید با موفقیت ارسال شد.";
            }
            else
            {
                objAPIResult.Status = (int)HttpStatusCode.InternalServerError;
                objAPIResult.Message = objCreateOTPResult?.Message ?? "خطا در ارتباط با سرویس ارسال کد تایید.";
            }
            return objAPIResult;
        }
        public async Task<APIResult<AuthResult>> LoginByOTPVerifyV2(LoginByOTPVerifyRequest objRequest)
        {
            var objAPIResult = new APIResult<AuthResult>();
            // Normalize Persian/Arabic digits before checking the OTP.
            objRequest.Mobile = ConvertHelper.GetNumberToEnglish(objRequest.Mobile);
            objRequest.Code = ConvertHelper.GetNumberToEnglish(objRequest.Code);
            var objCallCenterVerificationCode = objContext.CallCenterVerificationCodes
                .FirstOrDefault(x => x.VerficationCode == objRequest.Code);
            var objApplicationUser = await objContext.AspNetUsers
                .FirstOrDefaultAsync(x => x.UserName == objRequest.Mobile)
                .ConfigureAwait(false);
            bool blnNeedVerifyOTP;
            SSOAccessAPIToken objSSOAccessAPIToken = null;
            SSOAPIResult<AccessTokenByOTPResult, AccessTokenByOTPResult.EnmAccessTokenByOTP> objResultAccessTokenByOTP = null;
            if (objApplicationUser != null)
            {
                // Load the latest cached SSO token for this user, if any.
                objSSOAccessAPIToken = objContext.SSOAccessAPIToken
                .Where(x => x.UserID == objApplicationUser.Id)
                .FirstOrDefault();
            }
            if (objCallCenterVerificationCode != null && objSSOAccessAPIToken == null)
            {
                // Call-center codes without a cached token still need SSO verification.
                blnNeedVerifyOTP = true;
            }
            else if (objSSOAccessAPIToken != null && objSSOAccessAPIToken.LastUpdate.AddMinutes(2) >= DateTime.Now && objSSOAccessAPIToken.LastOTPCode == objRequest.Code)
            {
                // Reuse a recently verified OTP.
                blnNeedVerifyOTP = false;
            }
            else
            {
                // Verify the OTP through SSO.
                blnNeedVerifyOTP = true;
            }
            if (blnNeedVerifyOTP == true)
            {
                if (objCallCenterVerificationCode != null)
                {
                    // For call-center codes, request an OTP without sending SMS and use the generated code.
                    var objCreateOTPRequest = new CreateOTPRequest()
                    {
                        Mobile = objRequest.Mobile,
                        SendSMS = false
                    };
                    var objCreateOTPResult = await objServiceSSO.GetCreateOTP(objCreateOTPRequest);
                    if (objCreateOTPResult == null || objCreateOTPResult.Status == CreateOTPResult.EnmCreateOTP.Failure)
                    {
                        objAPIResult.Status = (int)HttpStatusCode.InternalServerError;
                        objAPIResult.Message = "خطا در ارتباط با سرویس ارسال کد تایید.";
                        return objAPIResult;
                    }
                    if (objCreateOTPResult.Status == CreateOTPResult.EnmCreateOTP.Success)
                    {
                        objRequest.Code = objCreateOTPResult.Data.OTPCode;
                    }
                    else if (objCreateOTPResult.Status == CreateOTPResult.EnmCreateOTP.NeedToWait)
                    {
                        objAPIResult.Status = (int)HttpStatusCode.InternalServerError;
                        objAPIResult.Message = objCreateOTPResult.Message;
                        return objAPIResult;
                    }
                }
                // Exchange the verified OTP for an SSO access token.
                var objRequestAccessTokenByOTP = new AccessTokenByOTPRequest()
                {
                    Mobile = objRequest.Mobile,
                    OTPCode = objRequest.Code,
                };
                objResultAccessTokenByOTP = await objServiceSSO.GetAccessTokenByOTP(objRequestAccessTokenByOTP);
                if (objResultAccessTokenByOTP != null)
                {
                    if (objResultAccessTokenByOTP.Status != AccessTokenByOTPResult.EnmAccessTokenByOTP.Success)
                    {
                        objAPIResult.Status = (int)HttpStatusCode.NotFound;
                        objAPIResult.Message = objResultAccessTokenByOTP.Message;
                        return objAPIResult;
                    }
                }
                else
                {
                    objAPIResult.Status = (int)HttpStatusCode.InternalServerError;
                    objAPIResult.Message = "خطا در ارتباط با سرویس تایید کد.";
                    return objAPIResult;
                }
            }
            if (objApplicationUser == null)
            {
                // Create a local user after a successful OTP verification.
                objApplicationUser = new AspNetUser
                {
                    Id = Guid.NewGuid().ToString(),
                    UserName = objRequest.Mobile,
                    NormalizedUserName = objRequest.Mobile?.ToUpperInvariant(),
                    SecurityStamp = Guid.NewGuid().ToString(),
                    ConcurrencyStamp = Guid.NewGuid().ToString(),
                    RegisterDate = DateTime.UtcNow,
                    EmailConfirmed = false,
                    PhoneNumberConfirmed = false,
                    TwoFactorEnabled = false,
                    LockoutEnabled = false,
                    AccessFailedCount = 0,
                    PhoneNumber = objRequest.Mobile
                };
                objApplicationUser.PasswordHash = _passwordHasher.HashPassword(objApplicationUser, "123456");

                await objContext.AspNetUsers.AddAsync(objApplicationUser);
                await objContext.SaveChangesAsync();
                objAPIResult.Message = "کاربر با موفقیت ایجاد شد.";
            }
            if (objResultAccessTokenByOTP != null)
            {
                if (objSSOAccessAPIToken == null)
                {
                    // Store the SSO token for later authenticated calls.
                    objSSOAccessAPIToken = new()
                    {
                        UserID = objApplicationUser.Id,
                        APIJWT = objResultAccessTokenByOTP.Data.APIJWT,
                        LastOTPCode = objRequest.Code,
                        LastUpdate = DateTime.Now,
                    };
                    await objContext.SSOAccessAPIToken.AddAsync(objSSOAccessAPIToken);
                }
                else
                {
                    // Update the cached SSO token.
                    objSSOAccessAPIToken.APIJWT = objResultAccessTokenByOTP.Data.APIJWT;
                    objSSOAccessAPIToken.LastOTPCode = objRequest.Code;
                    objSSOAccessAPIToken.LastUpdate = DateTime.Now;
                }
                await objContext.SaveChangesAsync();
        }
            string strCallCenterVerficationCode = null;
            if (objCallCenterVerificationCode != null)
            {
                strCallCenterVerficationCode = objCallCenterVerificationCode.VerficationCode;
            }
            return await GetCreateJWTByApplicationUser(objApplicationUser,  strCallCenterVerficationCode);
        }

    private async Task<APIResult<AuthResult>> GetCreateJWTByApplicationUser(AspNetUser objApplicationUser,  string strCallCenterVerficationCode)
    {
        var objAPIResult = new APIResult<AuthResult>();
        objAPIResult.Data = new AuthResult();
       
        var objAuthInfo = objContext.AspNetUsers
            .Where(x => x.Id == objApplicationUser.Id)
            .Select(x => new CastAuthInfo
            {
                Name = x.Name,
                Family = x.Family,
                Username = x.UserName,
                UserID = x.Id,
                UserCode = strCallCenterVerficationCode,
                Email = x.Email,
            })
            .FirstOrDefault();
        objAPIResult.Data.AuthInfo = objAuthInfo;
        // Use the same token generation path as username/password login
        // so OTP tokens always carry identical claims and validation settings.
        var authResponse = BuildAuthResponse(objApplicationUser);
        objAPIResult.Data.JWTToken = authResponse.AccessToken;
        await SyncStudentInfoFromApiAsync(objAPIResult.Data.JWTToken, objApplicationUser.Id, CancellationToken.None);
        objAPIResult.Status = (int)HttpStatusCode.OK;
        return objAPIResult;
    }

    private async Task SyncStudentInfoFromApiAsync(string jwtToken, string userId, CancellationToken cancellationToken)
    {
        if (string.IsNullOrWhiteSpace(jwtToken) || string.IsNullOrWhiteSpace(userId))
        {
            _logger.LogWarning("همگام‌سازی اطلاعات دانش‌آموز انجام نشد: توکن یا شناسه کاربر خالی است.");
            return;
        }

        var apiUrl = GetGetByUserIdApiUrl();
        if (string.IsNullOrWhiteSpace(apiUrl))
        {
            _logger.LogWarning("همگام‌سازی اطلاعات دانش‌آموز انجام نشد: آدرس GetByUserIdAsync قابل تشخیص نیست.");
            return;
        }
        _logger.LogInformation("همگام‌سازی اطلاعات دانش‌آموز برای کاربر {UserId} شروع شد. آدرس: {Url}", userId, apiUrl);

        var apiRequest = new APICallerHelper.RequestAPICaller
        {
            StrAPIURL = apiUrl,
            StrJSONRequest = "{}",
            StrJWT = jwtToken
        };

        var apiResult = await APICallerHelper.GetPostJSONToAPI(apiRequest);
        if (!apiResult.BlnSuccess || string.IsNullOrWhiteSpace(apiResult.StrJSONResult))
        {
            _logger.LogWarning(
                "درخواست API همگام‌سازی اطلاعات دانش‌آموز برای کاربر {UserId} ناموفق بود. خطا: {Error}. EnmErrorId: {EnmErrorId}",
                userId,
                apiResult.StrError,
                apiResult.EnmErrorID);
            return;
        }

        var studentPayload = ParseStudentFromGetByUserId(apiResult.StrJSONResult);
        if (studentPayload is null)
        {
            _logger.LogWarning("API همگام‌سازی اطلاعات دانش‌آموز برای کاربر {UserId} پاسخ معتبر برنگرداند.", userId);
            return;
        }

        await UpsertStudentDataAsync(userId, studentPayload, cancellationToken);
        _logger.LogInformation("همگام‌سازی اطلاعات دانش‌آموز برای کاربر {UserId} با موفقیت انجام شد.", userId);
    }

    private string? GetGetByUserIdApiUrl()
    {
        var request = _httpContextAccessor.HttpContext?.Request;
        if (request is not null && request.Host.HasValue)
        {
            return $"{request.Scheme}://{request.Host}{request.PathBase}/api/Auth/GetByUserIdAsync";
        }

        // Fallback for cases where request host is unavailable.
        return "http://localhost:5257/api/Auth/GetByUserIdAsync";
    }

    private static StudentSyncPayload? ParseStudentFromGetByUserId(string rawApiResult)
    {
        try
        {
            var root = JObject.Parse(rawApiResult);
            var data = GetCaseInsensitiveProperty(root, "Data");
            if (data is null || data.Type == JTokenType.Null)
            {
                return null;
            }

            return new StudentSyncPayload
            {
                Name = ReadString(data, "Name"),
                Family = ReadString(data, "Family"),
                NationalCode = ReadString(data, "NationalCode"),
                GradeId = ReadInt(data, "GradeId") ?? ReadNestedInt(data, "Grade", "Id"),
                CityId = ReadInt(data, "CityId") ?? ReadNestedInt(data, "City", "Id"),
                BirthDay = ReadDateTime(data, "BirthDay"),
                Gender = ReadBool(data, "Gender"),
                IsActive = ReadBool(data, "IsActive")
            };
        }
        catch
        {
            return null;
        }
    }

    private async Task UpsertStudentDataAsync(string userId, StudentSyncPayload payload, CancellationToken cancellationToken)
    {
        var student = await objContext.Students.FirstOrDefaultAsync(x => x.UserId == userId, cancellationToken);
        if (student is null)
        {
            student = new Student
            {
                UserId = userId,
                EntryDate = DateTime.UtcNow,
                LastUpdate = DateTime.UtcNow
            };

            await objContext.Students.AddAsync(student, cancellationToken);
        }

        student.Name = payload.Name ?? student.Name;
        student.Family = payload.Family ?? student.Family;
        student.NationalCode = payload.NationalCode ?? student.NationalCode;
        student.GradeId = payload.GradeId ?? student.GradeId;
        student.CityId = payload.CityId ?? student.CityId;
        student.BirthDay = payload.BirthDay ?? student.BirthDay;
        student.Gender = payload.Gender ?? student.Gender;
        student.IsActive = payload.IsActive ?? student.IsActive;
        student.LastUpdate = DateTime.UtcNow;

        var user = await objContext.AspNetUsers.FirstOrDefaultAsync(x => x.Id == userId, cancellationToken);
        if (user is not null)
        {
            user.Name = payload.Name ?? user.Name;
            user.Family = payload.Family ?? user.Family;
        }

        await objContext.SaveChangesAsync(cancellationToken);
    }

    private static JToken? GetCaseInsensitiveProperty(JToken token, string propertyName)
    {
        return token[propertyName] ?? token[char.ToLowerInvariant(propertyName[0]) + propertyName[1..]];
    }

    private static string? ReadString(JToken token, string propertyName)
    {
        var value = GetCaseInsensitiveProperty(token, propertyName);
        return value?.Type == JTokenType.Null ? null : value?.ToString();
    }

    private static int? ReadInt(JToken token, string propertyName)
    {
        var raw = ReadString(token, propertyName);
        return int.TryParse(raw, out var result) ? result : null;
    }

    private static bool? ReadBool(JToken token, string propertyName)
    {
        var raw = ReadString(token, propertyName);
        return bool.TryParse(raw, out var result) ? result : null;
    }

    private static DateTime? ReadDateTime(JToken token, string propertyName)
    {
        var raw = ReadString(token, propertyName);
        return DateTime.TryParse(raw, out var result) ? result : null;
    }

    private static int? ReadNestedInt(JToken token, string parentPropertyName, string childPropertyName)
    {
        var parent = GetCaseInsensitiveProperty(token, parentPropertyName);
        if (parent is null || parent.Type == JTokenType.Null)
        {
            return null;
        }

        return ReadInt(parent, childPropertyName);
    }

    private sealed class StudentSyncPayload
    {
        public string? Name { get; set; }
        public string? Family { get; set; }
        public string? NationalCode { get; set; }
        public int? GradeId { get; set; }
        public int? CityId { get; set; }
        public DateTime? BirthDay { get; set; }
        public bool? Gender { get; set; }
        public bool? IsActive { get; set; }
    }

   
}

