namespace IntelligenceProjectApi.Contracts.Auth;

public class RegisterRequest
{
    public string Password { get; set; } = string.Empty;
    public string PhoneNumber { get; set; } = string.Empty;
    public DateTime? RegisterDate { get; set; }
    public string? FirstName { get; set; }
    public string? LastName { get; set; }
    public string? NationalCode { get; set; }
    public int? StateId { get; set; }
    public int? GradeId { get; set; }
    public int? CityId { get; set; }
}
