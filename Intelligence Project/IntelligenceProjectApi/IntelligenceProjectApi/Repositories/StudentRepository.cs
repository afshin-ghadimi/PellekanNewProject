using Microsoft.AspNetCore.Http;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using IntelligenceProjectApi.Contracts.Profile;
using IntelligenceProjectApi.Helper;
using IntelligenceProjectApi.Interfaces;
using IntelligenceProjectApi.Model;
using IntelligenceProjectApi.ViewModel;
using System.Data;
using System.IdentityModel.Tokens.Jwt;
using System.Net;
using System.Security.Claims;

namespace IntelligenceProjectApi.Repositories;

public class StudentRepository : GenericRepository<Student>, IStudentRepository
{

    private readonly IHttpContextAccessor _httpContextAccessor;
    public StudentRepository(IntelligenceProjectDbContext context, IHttpContextAccessor httpContextAccessor) : base(context)
    {
        _httpContextAccessor = httpContextAccessor;

    }

    public async Task<APIResult<List<GetStudentInfoItem>>> GetStudentInfoAsync(int gradeId, CancellationToken cancellationToken = default)
    {
        var apiResult = new APIResult<List<GetStudentInfoItem>>
        {
            Data = new List<GetStudentInfoItem>()
        };

        if (gradeId <= 0)
        {
            apiResult.Status = (int)HttpStatusCode.BadRequest;
            apiResult.Message = "شناسه پایه (GradeId) نامعتبر است.";
            return apiResult;
        }

        var userId = await ResolveCurrentUserIdAsync(cancellationToken);
        if (string.IsNullOrWhiteSpace(userId))
        {
            apiResult.Status = (int)HttpStatusCode.Unauthorized;
            apiResult.Message = "توکن نامعتبر است: شناسه کاربر یافت نشد.";
            return apiResult;
        }

        var connectionString = Context.Database.GetDbConnection().ConnectionString;
        if (string.IsNullOrWhiteSpace(connectionString))
        {
            apiResult.Status = (int)HttpStatusCode.InternalServerError;
            apiResult.Message = "رشته اتصال پایگاه داده پیکربندی نشده است.";
            return apiResult;
        }

        try
        {
            await using var connection = new SqlConnection(connectionString);
            await using var command = new SqlCommand("[dbo].[GetStudentInfo]", connection)
            {
                CommandType = CommandType.StoredProcedure
            };

            command.Parameters.Add(new SqlParameter("@userid", SqlDbType.VarChar, -1) { Value = userId });
            command.Parameters.Add(new SqlParameter("@Gradeid", SqlDbType.Int) { Value = gradeId });

            await connection.OpenAsync(cancellationToken);
            await using var reader = await command.ExecuteReaderAsync(CommandBehavior.CloseConnection, cancellationToken);

            while (await reader.ReadAsync(cancellationToken))
            {
                var item = new GetStudentInfoItem
                {
                    FullName = reader["FullName"] as string,
                    InspName = reader["InspName"] as string,
                    BranchName = reader["branchName"] as string,
                    Counter = reader["counter"] == DBNull.Value ? null : Convert.ToInt32(reader["counter"]),
                    GradeId = reader["GradeId"] == DBNull.Value ? 0 : Convert.ToInt32(reader["GradeId"]),
                    GradeTitle = reader["GradeTitle"] as string
                };

                apiResult.Data.Add(item);
            }

            apiResult.Status = (int)HttpStatusCode.OK;
            apiResult.Message = apiResult.Data.Count == 0
                ? "اطلاعاتی برای کاربر یافت نشد."
                : "اطلاعات دانش‌آموز با موفقیت دریافت شد.";
        }
        catch (SqlException ex)
        {
            apiResult.Status = (int)HttpStatusCode.InternalServerError;
            apiResult.Message = "دریافت اطلاعات دانش‌آموز با خطای پایگاه داده مواجه شد.";
            apiResult.Errors.Add($"SqlException {ex.Number}: {ex.Message}");
        }
        catch (Exception ex)
        {
            apiResult.Status = (int)HttpStatusCode.InternalServerError;
            apiResult.Message = "دریافت اطلاعات دانش‌آموز با خطا مواجه شد.";
            apiResult.Errors.Add(ex.Message);
        }

        return apiResult;
    }

    public async Task<APIResult<Student>> GetByUserIdAsync( CancellationToken cancellationToken = default)
    {
        var objAPIResult = new APIResult<Student>
        {
            Data = new Student()
        };
        var userId = await ResolveCurrentUserIdAsync(cancellationToken);
        if (string.IsNullOrWhiteSpace(userId))
        {
            objAPIResult.Status = (int)HttpStatusCode.Unauthorized;
            objAPIResult.Message = "توکن نامعتبر است: شناسه کاربر یافت نشد.";
            return objAPIResult;
        }
        var data = await Context.Students
            .Include(s => s.User)
            .Include(s => s.City)
                .ThenInclude(c => c.State)
            .Include(s => s.Grade)
            .AsNoTracking()
            .FirstOrDefaultAsync(s => s.UserId == userId, cancellationToken);

        if (data is null)
        {
            objAPIResult.Status = (int)HttpStatusCode.NotFound;
            objAPIResult.Message = "اطلاعات دانش‌آموز برای کاربر جاری یافت نشد.";
            objAPIResult.Data = null;
            return objAPIResult;
        }

        // Map to a non-cyclic shape to prevent JSON reference loops.
        objAPIResult.Status = (int)HttpStatusCode.OK;
        objAPIResult.Data = new Student
        {
            Id = data.Id,
            IsActive = data.IsActive,
            EntryDate = data.EntryDate,
            LastUpdate = data.LastUpdate,
            CityId = data.CityId,
            UserId = data.UserId,
            Gender = data.Gender,
            GradeId = data.GradeId,
            BirthDay = data.BirthDay,
            AspNetRolesId = data.AspNetRolesId,
            ProfileId = data.ProfileId,
            Name = data.Name,
            Family = data.Family,
            Counter = data.Counter,
            NationalCode = data.NationalCode,
            AreaCode = data.AreaCode,
            User = data.User is null
                ? null
                : new AspNetUser
                {
                    Id = data.User.Id,
                    UserName = data.User.UserName,
                    Name = data.User.Name,
                    Family = data.User.Family,
                    Email = data.User.Email,
                    RegisterDate = data.User.RegisterDate,
                    PhoneNumber = data.User.PhoneNumber
                },
            Grade = data.Grade is null
                ? null
                : new Grade
                {
                    Id = data.Grade.Id,
                    Title = data.Grade.Title,
                    EducationPeriodId = data.Grade.EducationPeriodId,
                    IsActive = data.Grade.IsActive
                },
            City = data.City is null
                ? null
                : new City
                {
                    Id = data.City.Id,
                    Title = data.City.Title,
                    StateId = data.City.StateId,
                    State = data.City.State is null
                        ? null
                        : new State
                        {
                            Id = data.City.State.Id,
                            Title = data.City.State.Title
                        }
                }
        };
        return objAPIResult;
    }

    public async Task<ProfileDto?> GetByUserIdAsync(string userId, CancellationToken cancellationToken = default)
    {
        var student = await Context.Students
            .Include(s => s.User)
            .Include(s => s.City)
                .ThenInclude(c => c.State)
            .Include(s => s.Grade)
            .AsNoTracking()
            .FirstOrDefaultAsync(s => s.UserId == userId, cancellationToken);

        return student is null ? null : MapToProfileDto(student);
    }

    public async Task<bool> UpdateByUserIdAsync(string userId, UpdateProfileRequest request, CancellationToken cancellationToken = default)
    {
        var student = await Context.Students
            .Include(s => s.User)
            .FirstOrDefaultAsync(s => s.UserId == userId, cancellationToken);

        if (student is null)
        {
            return false;
        }

        student.NationalCode = request.NationalCode ?? student.NationalCode;
        student.Name = request.FirstName ?? student.Name;
        student.Family = request.LastName ?? student.Family;
        student.GradeId = request.GradeId ?? student.GradeId;
        student.CityId = request.CityId ?? student.CityId;
        student.BirthDay = request.BirthDay ?? student.BirthDay;

        if (student.User is not null && request.MobileNumber is not null)
        {
            student.User.PhoneNumber = request.MobileNumber;
        }

        student.LastUpdate = DateTime.UtcNow;

        await Context.SaveChangesAsync(cancellationToken);
        return true;
    }

    private static ProfileDto MapToProfileDto(Student student)
    {
        return new ProfileDto
        {
            UserId = student.UserId,
            MobileNumber = student.User?.PhoneNumber,
            NationalCode = student.NationalCode,
            FirstName = student.Name,
            LastName = student.Family,
            GradeId = student.GradeId,
            GradeTitle = student.Grade?.Title,
            CityId = student.CityId,
            CityTitle = student.City?.Title,
            StateId = student.City?.StateId,
            StateTitle = student.City?.State?.Title,
            BirthDay = student.BirthDay
        };
    }

    private async Task<string?> ResolveCurrentUserIdAsync(CancellationToken cancellationToken)
    {
        var user = _httpContextAccessor.HttpContext?.User;
        if (user is null)
        {
            return null;
        }

        var explicitUserId = user.FindFirst(ClaimTypes.NameIdentifier)?.Value?.Trim();
        if (!string.IsNullOrWhiteSpace(explicitUserId))
        {
            return ConvertHelper.GetNumberToEnglish(explicitUserId);
        }

        var rawCandidates = new[]
        {
            user.FindFirst(ClaimTypes.NameIdentifier)?.Value,
            user.FindFirst(JwtRegisteredClaimNames.Sub)?.Value,
            user.FindFirst("sub")?.Value,
            user.FindFirst("nameid")?.Value,
            user.FindFirst(ClaimTypes.Sid)?.Value,
            user.FindFirst(ClaimTypes.Name)?.Value,
            user.FindFirst("unique_name")?.Value,
            user.FindFirst(ClaimTypes.MobilePhone)?.Value,
            user.FindFirst("phone_number")?.Value,
            user.FindFirst(ClaimTypes.Email)?.Value,
            user.FindFirst("email")?.Value,
            user.FindFirst("preferred_username")?.Value,
            user.FindFirst(ClaimTypes.Upn)?.Value
        }
        .Where(x => !string.IsNullOrWhiteSpace(x))
        .Select(x => x!.Trim())
        .Distinct()
        .ToList();

        var candidates = ExpandIdentityCandidates(rawCandidates);
        var normalizedCandidates = candidates
            .Select(x => x.ToUpperInvariant())
            .Distinct()
            .ToList();

        if (candidates.Count == 0)
        {
            return null;
        }

        var directUserId = await Context.AspNetUsers
            .Where(x => candidates.Contains(x.Id))
            .Select(x => x.Id)
            .FirstOrDefaultAsync(cancellationToken);
        if (!string.IsNullOrWhiteSpace(directUserId))
        {
            return directUserId;
        }

        var mappedUserId = await Context.AspNetUsers
            .Where(x =>
                candidates.Contains(x.UserName) ||
                normalizedCandidates.Contains(x.NormalizedUserName) ||
                candidates.Contains(x.Email) ||
                candidates.Contains(x.PhoneNumber))
            .Select(x => x.Id)
            .FirstOrDefaultAsync(cancellationToken);
        if (!string.IsNullOrWhiteSpace(mappedUserId))
        {
            return mappedUserId;
        }

        var fallback = candidates.FirstOrDefault();
        return string.IsNullOrWhiteSpace(fallback) ? null : fallback;
    }

    private static List<string> ExpandIdentityCandidates(IEnumerable<string> rawCandidates)
    {
        var normalized = new HashSet<string>(StringComparer.OrdinalIgnoreCase);

        foreach (var candidate in rawCandidates)
        {
            if (string.IsNullOrWhiteSpace(candidate))
            {
                continue;
            }

            var value = candidate.Trim();
            normalized.Add(value);
            normalized.Add(ConvertHelper.GetNumberToEnglish(value));

            var compact = value.Replace(" ", "").Replace("-", "");
            normalized.Add(compact);
            normalized.Add(ConvertHelper.GetNumberToEnglish(compact));

            if (compact.StartsWith("+98", StringComparison.Ordinal))
            {
                normalized.Add($"0{compact[3..]}");
            }
            else if (compact.StartsWith("98", StringComparison.Ordinal))
            {
                normalized.Add($"0{compact[2..]}");
            }
        }

        return normalized.ToList();
    }
}
