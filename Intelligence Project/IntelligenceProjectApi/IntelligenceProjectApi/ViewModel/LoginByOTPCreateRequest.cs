using Newtonsoft.Json;
using Newtonsoft.Json.Serialization;

namespace IntelligenceProjectApi.ViewModel
{
    [JsonObject(NamingStrategyType = typeof(CamelCaseNamingStrategy))]
    public class LoginByOTPCreateRequest : MobileRequest
    {
    }
}
