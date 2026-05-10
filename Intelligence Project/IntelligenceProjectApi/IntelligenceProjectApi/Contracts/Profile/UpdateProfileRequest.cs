namespace IntelligenceProjectApi.Contracts.Profile;

public class UpdateProfileRequest
{
    public string? MobileNumber { get; set; }
    public string? NationalCode { get; set; }
    public string? FirstName { get; set; }
    public string? LastName { get; set; }
    public int? GradeId { get; set; }
    public int? CityId { get; set; }
    public DateTime? BirthDay { get; set; }
}
