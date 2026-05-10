using System.ComponentModel.DataAnnotations;

namespace PellekanApiNewProject.ViewModel
{
    public class AccessTokenByOTPRequest : MobileRequest
    {

        [MaxLength(10)]
        public string OTPCode { get; set; }
    }
}
