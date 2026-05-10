using Newtonsoft.Json;
using Newtonsoft.Json.Serialization;

namespace PellekanApiNewProject.ViewModel
{
    [JsonObject(NamingStrategyType = typeof(CamelCaseNamingStrategy))]
    public class LoginByOTPCreateRequest : MobileRequest
    {
    }
}
