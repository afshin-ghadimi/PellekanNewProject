namespace IntelligenceProjectApi.Contracts.Profile;

public class ProfileDto
{
    public string UserId { get; set; } = string.Empty;
    public string? MobileNumber { get; set; }
    public string? NationalCode { get; set; }
    public string? FirstName { get; set; }
    public string? LastName { get; set; }
    public int? GradeId { get; set; }
    public string? GradeTitle { get; set; }
    public int? CityId { get; set; }
    public string? CityTitle { get; set; }
    public int? StateId { get; set; }
    public string? StateTitle { get; set; }
    public DateTime? BirthDay { get; set; }
}
