using System.ComponentModel.DataAnnotations;

namespace IntelligenceProjectApi.ViewModel
{
    public class AccessTokenByOTPRequest : MobileRequest
    {

        [MaxLength(10)]
        public string OTPCode { get; set; }
    }
}
