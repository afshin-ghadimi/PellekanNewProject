using System.ComponentModel;

namespace IntelligenceProjectApi.Model
{
    public class ArticleAttachment
    {
        public int Id { get; set; }
        [DisplayName("عنوان")]
        public string Title { get; set; }
        [DisplayName("نام فایل ")]
        public string FileName { get; set; }

        public Article Article { get; set; }
        public int ArticleId { get; set; }

    }
}
