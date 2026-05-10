using System.ComponentModel;
using System.ComponentModel.DataAnnotations;

namespace IntelligenceProjectApi.Model
{
    public class Category
    {

        public int Id { get; set; }
        [DisplayName("نام گروه")]
        [StringLength(50, MinimumLength = 3, ErrorMessage = "طول متن مورد نیاز استاندارد نیست")]
        [Required(ErrorMessage = "پرکردن این فیلد الزامی است")]
        public string Name { get; set; }
        [DisplayName("ایکون")]
        public string Icon { get; set; }
        [DisplayName("بنر")]
        public string Banner { get; set; }
        [DisplayName("وضعیت")]
        public bool isActive { get; set; }
        [DisplayName("سرگروه")]
        public int? CategoryId { get; set; }
        [DisplayName("سرگروه")]
        public Category Parent { get; set; }

        public virtual ICollection<Category> Categories { get; set; }
        public virtual ICollection<Article> Articles { get; set; }
    }
}
