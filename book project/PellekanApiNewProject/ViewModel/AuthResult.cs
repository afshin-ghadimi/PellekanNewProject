using Newtonsoft.Json;
using Newtonsoft.Json.Serialization;

namespace PellekanApiNewProject.ViewModel
{
    [JsonObject(NamingStrategyType = typeof(CamelCaseNamingStrategy))]
    public class AuthResult
    {
        public CastAuthInfo AuthInfo { get; set; }
        public string JWTToken { get; set; }
       
    }
}
