using PellekanApiNewProject.Helper;
using PellekanApiNewProject.Interfaces;
using PellekanApiNewProject.Model;
using PellekanApiNewProject.ViewModel;
using static PellekanApiNewProject.Helper.APICallerHelper;

namespace PellekanApiNewProject.Services
{
    public class SSOService : ISSO
    {
        private readonly PellekanDbContext objContext;
        private readonly IConfig objAppConfig;

        public SSOService(PellekanDbContext objContext,
            IConfig objAppConfig)
        {
            this.objContext = objContext;
            this.objAppConfig = objAppConfig;
        }


        public async Task<SSOAPIResult<CreateOTPResult, CreateOTPResult.EnmCreateOTP>> GetCreateOTPV2(CreateOTPRequest objRequest)
        {
            objRequest.CodeLength = 5;
            RequestAPICaller objAPICallerRequest = new();
            objAPICallerRequest.StrAPIURL = objAppConfig.GetConfig().SSOURL + "Auth/GetCreateOTPV2";
            objAPICallerRequest.StrJSONRequest = ConvertHelper.GetJSONSerialize(objRequest);
            var objAPICallerResult = await APICallerHelper.GetPostJSONToAPI(objAPICallerRequest);
            if (objAPICallerResult.BlnSuccess == true && objAPICallerResult.EnmErrorID == EnmError.NoError)
            {
                var objResult = ConvertHelper.GetJSONDeserialize<SSOAPIResult<CreateOTPResult, CreateOTPResult.EnmCreateOTP>>(objAPICallerResult.StrJSONResult);
                return objResult;
            }
            else
            {
                return null;
            }
        }


        public async Task<SSOAPIResult<CreateOTPResult, CreateOTPResult.EnmCreateOTP>> GetCreateOTP(CreateOTPRequest objRequest)
        {
            RequestAPICaller objAPICallerRequest = new();
            objAPICallerRequest.StrAPIURL = objAppConfig.GetConfig().SSOURL + "Auth/GetCreateOTP";
            objAPICallerRequest.StrJSONRequest = ConvertHelper.GetJSONSerialize(objRequest);
            var objAPICallerResult = await APICallerHelper.GetPostJSONToAPI(objAPICallerRequest);
            if (objAPICallerResult.BlnSuccess == true && objAPICallerResult.EnmErrorID == EnmError.NoError)
            {
                var objResult = ConvertHelper.GetJSONDeserialize<SSOAPIResult<CreateOTPResult, CreateOTPResult.EnmCreateOTP>>(objAPICallerResult.StrJSONResult);
                return objResult;
            }
            else
            {
                return null;
            }
        }


        public async Task<SSOAPIResult<AccessTokenByOTPResult, AccessTokenByOTPResult.EnmAccessTokenByOTP>> GetAccessTokenByOTP(AccessTokenByOTPRequest objRequest)
        {
            RequestAPICaller objAPICallerRequest = new();
            objAPICallerRequest.StrAPIURL = objAppConfig.GetConfig().SSOURL + "Auth/GetAccessTokenByOTP";
            objAPICallerRequest.StrJSONRequest = ConvertHelper.GetJSONSerialize(objRequest);
            var objAPICallerResult = await APICallerHelper.GetPostJSONToAPI(objAPICallerRequest);
            if (objAPICallerResult.StrJSONResult.Length > 0)
            {
                var objResult = ConvertHelper.GetJSONDeserialize<SSOAPIResult<AccessTokenByOTPResult, AccessTokenByOTPResult.EnmAccessTokenByOTP>>(objAPICallerResult.StrJSONResult);
                return objResult;
            }
            else
            {
                return null;
            }
        }
    }
}
