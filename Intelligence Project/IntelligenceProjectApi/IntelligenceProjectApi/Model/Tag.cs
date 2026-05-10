using System.ComponentModel;
using System.ComponentModel.DataAnnotations;

namespace IntelligenceProjectApi.Model
{
    public class Tag
    {
        public int Id { get; set; }
        [DisplayName("تگ")]
        [StringLength(30, MinimumLength = 3, ErrorMessage = "طول متن مورد نیاز استاندارد نیست")]
        [Required(ErrorMessage = "پرکردن این فیلد الزامی است")]
        public string TagName { get; set; }
        [DisplayName("امکان نمایش")]
        public bool IsActive { get; set; }
        public virtual ICollection<Article> Articles { get; set; }
    }
}
