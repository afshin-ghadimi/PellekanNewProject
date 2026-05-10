using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace IntelligenceProjectApi.Model
{
    public class SSOAccessAPIToken
    {
        [Key]
        public long SSOAccessAPITokenID { get; set; }
        [Required]
        [ForeignKey(nameof(AspNetUser))]
        public string UserID { get; set; }
        [Required]
        public string APIJWT { get; set; }
        [Required]
        public string LastOTPCode { get; set; }
        [Required]
        public DateTime LastUpdate { get; set; }
        public AspNetUser AspNetUser
        {
            get; set;
        }
    }
}
