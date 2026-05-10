namespace IntelligenceProjectApi.ViewModel
{
    public class CreateOTPResult
    {
        public CreateOTPResult()
        {
            SecondNeedToWait = 0;
            NeedRegister = false;
        }
        public int SecondNeedToWait { get; set; }
        public bool NeedRegister { get; set; }
        public string OTPCode { get; set; }
        public enum EnmCreateOTP
        {
            Failure,
            Success,
            NeedToWait
        }
    }
}
