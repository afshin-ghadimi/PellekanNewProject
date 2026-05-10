using System.ComponentModel;
using System.ComponentModel.DataAnnotations;
using System.Net.Mail;

namespace IntelligenceProjectApi.Model
{
    public class Article
    {

        public int Id { get; set; }
        [DisplayName("عنوان")]
        [StringLength(200, MinimumLength = 10, ErrorMessage = "طول متن مورد نیاز استاندارد نیست")]
        [Required(ErrorMessage = "پرکردن این فیلد الزامی است")]
        public string Title { get; set; }
        [DisplayName("خلاصه مقاله")]
        [StringLength(2000, MinimumLength = 10, ErrorMessage = "طول متن مورد نیاز استاندارد نیست")]
        [Required(ErrorMessage = "پرکردن این فیلد الزامی است")]
        public string Abstract { get; set; }
        [DisplayName("ویدیو اصلی")]
        public string Video { get; set; }
        [DisplayName("تصویر اصلی")]
        public string Banner { get; set; }
        [DisplayName("متن مقاله")]
        [StringLength(200000, MinimumLength = 10, ErrorMessage = "طول متن مورد نیاز استاندارد نیست")]
        [Required(ErrorMessage = "پرکردن این فیلد الزامی است")]
        public string Text { get; set; }
        [DisplayName("نویسنده مقاله")]
        [StringLength(20, MinimumLength = 5, ErrorMessage = "طول متن مورد نیاز استاندارد نیست")]
        [Required(ErrorMessage = "پرکردن این فیلد الزامی است")]
        public string Writer { get; set; }
        [DisplayName("وضعیت مقاله")]
        public int Status { get; set; }
        [DisplayName("تاریخ")]
        [Required(ErrorMessage = "پرکردن این فیلد الزامی است")]
        public DateTime DateTime { get; set; }
        [DisplayName("تعداد لایک")]
        public int LikeCount { get; set; }
        [DisplayName("تعداد بازدید")]
        public int ViewCount { get; set; }
        [DisplayName(" برچسب")]
        public string Tag { get; set; }

        [DisplayName("کلمات کلیدی")]
        public string Keywords { get; set; }

        [DisplayName("مقاله مرتبط")]
        public int? ArticleId { get; set; }
        [DisplayName("مقاله مرتبط")]
        public Article PreviousArticle { get; set; }


        [DisplayName("دسته بندی")]
        public Category Category { get; set; }
        [DisplayName("دسته بندی")]
        public int CategoryId { get; set; }

        public AspNetUser User { get; set; }
        [DisplayName("نویسنده ")]
        public int UserId { get; set; }
        [DisplayName("نویسنده ")]

        public virtual ICollection<ArticleAttachment> Attachments { get; set; }
        public virtual ICollection<Article> Articles { get; set; }
        public virtual ICollection<Like> Likes { get; set; }
        public virtual ICollection<Comment> Comments { get; set; }

        public virtual ICollection<Tag> Tags { get; set; }


    }
}
