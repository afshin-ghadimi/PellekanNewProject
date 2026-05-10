using Microsoft.AspNetCore.Identity;

namespace PellekanApiNewProject.ViewModel
{
    public class ApplicationUserModel : IdentityUser
    {
        public string Name { get; set; }
        public string Family { get; set; }
        public bool IsActive { get; set; }
        public bool IsConfirm { get; set; }
        public bool? HasCounter { get; set; }
        public string NationalCode { get; set; }

        public string? ReferralCode { get; set; }

        public int? ResourceId { get; set; }
        public string IntroducerUserId { get; set; }
    }
}
