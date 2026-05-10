using Newtonsoft.Json;
using Newtonsoft.Json.Serialization;
using System.ComponentModel.DataAnnotations;

namespace IntelligenceProjectApi.ViewModel
{
    [JsonObject(NamingStrategyType = typeof(CamelCaseNamingStrategy))]
    public class LoginByOTPVerifyRequest : MobileRequest
    {
        [Required(ErrorMessage = "کد تایید تلفن همراه را وارد نمایید")]
        [MaxLength(10, ErrorMessage = "حداکثر کاراکتر مجاز برای کد تایید تلفن همراه 10 کاراکتر می باشد")]
        public string Code { get; set; }
    }
}
