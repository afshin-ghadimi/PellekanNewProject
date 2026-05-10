using System.ComponentModel;

namespace IntelligenceProjectApi.Model
{
    public class Like
    {
        public int Id { get; set; }
        [DisplayName("تصویر")]
        public bool Value { get; set; }

        [DisplayName("کاربر")]
        public AspNetUser User { get; set; }
        [DisplayName("کاربر")]
        public int? UserId { get; set; }

        [DisplayName("مقاله")]
        public Article Article { get; set; }
        [DisplayName("مقاله")]
        public int ArticleId { get; set; }
    }
}
