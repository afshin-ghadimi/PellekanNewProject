using System.Text;

namespace IntelligenceProjectApi.Helper
{
    public class APICallerHelper
    {
        public enum EnmError
        {
            NoError,
            UnkownError,
            StatusIsNot200,
        }
        public class RequestAPICaller
        {
            public string StrAPIURL { get; set; } = "";
            public string StrJSONRequest { get; set; }
            public string StrJWT { get; set; } = "";
            public string StrKeyName { get; set; } = null;
            public string StrKeyValue { get; set; } = null;
        }
        public class ResultAPICaller
        {
            public bool BlnSuccess { get; set; } = false;
            public string StrJSONResult { get; set; }
            public string StrError { get; set; } = "";
            public EnmError EnmErrorID { get; set; } = EnmError.NoError;
        }
        public async static Task<ResultAPICaller> GetPostJSONToAPI(RequestAPICaller ObjRequest)
        {
            var ObjResult = new ResultAPICaller();
            try
            {
                using (var ObjHttp = new HttpClient())
                {
                    StringContent ObjStringContent = new StringContent(ObjRequest.StrJSONRequest, Encoding.UTF8, "application/json");
                    if (ObjRequest.StrJWT.Length > 0)
                    {
                        ObjHttp.DefaultRequestHeaders.Add("Authorization", "Bearer " + ObjRequest.StrJWT);
                    }
                    if (string.IsNullOrEmpty(ObjRequest.StrKeyName) == false)
                    {
                        ObjHttp.DefaultRequestHeaders.Add(ObjRequest.StrKeyName, ObjRequest.StrKeyValue);
                    }
                    HttpResponseMessage ObjHttpResponse = await ObjHttp.PostAsync(ObjRequest.StrAPIURL, ObjStringContent);
                    ObjResult.StrJSONResult = await ObjHttpResponse.Content.ReadAsStringAsync();
                    if (ObjHttpResponse.IsSuccessStatusCode == true)
                    {
                        ObjResult.BlnSuccess = true;
                    }
                    else
                    {
                        ObjResult.EnmErrorID = EnmError.StatusIsNot200;
                    }
                }
                ;
            }
            catch (Exception ex)
            {
                ObjResult.EnmErrorID = EnmError.UnkownError;
                ObjResult.StrError = ex.GetFullExecptionString();
            }
            return ObjResult;
        }
        public async static Task<ResultAPICaller> GetJSONFromAPI(RequestAPICaller ObjRequest)
        {
            var ObjResult = new ResultAPICaller();
            try
            {
                using (var ObjHttp = new HttpClient())
                {
                    if (ObjRequest.StrJWT.Length > 0)
                    {
                        ObjHttp.DefaultRequestHeaders.Add("Authorization", "Bearer " + ObjRequest.StrJWT);
                    }
                    HttpResponseMessage ObjHttpResponse = await ObjHttp.GetAsync(ObjRequest.StrAPIURL);
                    ObjResult.StrJSONResult = await ObjHttpResponse.Content.ReadAsStringAsync();
                    if (ObjHttpResponse.IsSuccessStatusCode == true)
                    {
                        ObjResult.BlnSuccess = true;
                    }
                    else
                    {
                        ObjResult.EnmErrorID = EnmError.StatusIsNot200;
                    }
                }
                ;
            }
            catch (Exception ex)
            {
                ObjResult.EnmErrorID = EnmError.UnkownError;
                ObjResult.StrError = ex.GetFullExecptionString();
            }
            return ObjResult;
        }
    }
}
