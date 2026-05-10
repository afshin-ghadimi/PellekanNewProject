using Newtonsoft.Json;
using Newtonsoft.Json.Serialization;

namespace IntelligenceProjectApi.ViewModel
{
    [JsonObject(NamingStrategyType = typeof(CamelCaseNamingStrategy))]
    public class CastAuthInfo
    {
        public string Name { get; set; }
        public string Family { get; set; }
        public string Username { get; set; }
        public string UserID { get; set; }
        public string UserCode { get; set; }
        public string Email { get; set; }
    }
}
