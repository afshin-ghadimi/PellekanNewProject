using Newtonsoft.Json;
using Newtonsoft.Json.Serialization;
using IntelligenceProjectApi.Helper;
using System.ComponentModel;
using System.ComponentModel.DataAnnotations;

namespace IntelligenceProjectApi.ViewModel
{
    [JsonObject(NamingStrategyType = typeof(CamelCaseNamingStrategy))]
    public class MobileRequest
    {
        [Description("تلفن همراه")]
        [RegularExpression(ConstsHelper.strMobileFormat, ErrorMessage = "فرمت تلفن همراه وارد شده صحیح نمی باشد، فقط اعداد انگلیسی مورد قبول می باشد")]
        [Required(ErrorMessage = "تلفن همراه را وارد نمایید")]
        [MaxLength(11, ErrorMessage = "حداکثر کاراکتر مجاز برای تلفن همراه 11 کاراکتر می باشد")]
        public string Mobile { get; set; }

        public bool? InRegister { get; set; }

    }
}
