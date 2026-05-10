using IntelligenceProjectApi.ViewModel;

namespace IntelligenceProjectApi.Interfaces
{
    public interface ISSO
    {
        public Task<SSOAPIResult<CreateOTPResult, CreateOTPResult.EnmCreateOTP>> GetCreateOTPV2(CreateOTPRequest objRequest);
        public Task<SSOAPIResult<CreateOTPResult, CreateOTPResult.EnmCreateOTP>> GetCreateOTP(CreateOTPRequest objRequest);
        public Task<SSOAPIResult<AccessTokenByOTPResult, AccessTokenByOTPResult.EnmAccessTokenByOTP>> GetAccessTokenByOTP(AccessTokenByOTPRequest objRequest);
    }
}
