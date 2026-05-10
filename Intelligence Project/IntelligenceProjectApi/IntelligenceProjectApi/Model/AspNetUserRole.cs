namespace IntelligenceProjectApi.Model
{
    public class AspNetUserRole
    {
        public string UserId { get; set; } = string.Empty;
        public string RoleId { get; set; } = string.Empty;

        public virtual AspNetUser User { get; set; } = null!;
        public virtual AspNetRole Role { get; set; } = null!;
    }
}
