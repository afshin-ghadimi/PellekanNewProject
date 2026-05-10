using System.ComponentModel;

namespace IntelligenceProjectApi.ViewModel
{
    public class AccessTokenByOTPResult
    {
        public Guid? ClientAccessToken { get; set; }
        public string APIJWT { get; set; }
        public enum EnmAccessTokenByOTP
        {
            [Description("خطای نامشخص")]
            Failure = 0,
            Success = 1,
            [Description("زمان استفاده از این کد به اتمام رسیده است، لطفا مجدد اقدام نمایید")]
            OTPExpired = 2,
            [Description("کد وارد شده معتبر نمی باشد")]
            OTPNotFound = 3
        }
    }
}
