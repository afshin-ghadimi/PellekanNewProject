namespace IntelligenceProjectApi.ViewModel
{
    public class CreateOTPRequest : MobileRequest
    {
        public bool SendSMS { get; set; } = true;
        public byte? CodeLength { get; set; }
    }
}
