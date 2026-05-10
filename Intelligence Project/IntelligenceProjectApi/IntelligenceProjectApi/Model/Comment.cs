using System.ComponentModel.DataAnnotations.Schema;

namespace IntelligenceProjectApi.Model
{
    public class Comment
    {
        public int Id { get; set; }
        public DateTime EntryDate { get; set; }
        public int Rate { get; set; }
        public string Description { get; set; }
        public int? ExamId { get; set; }
        public int? Statuse { get; set; }
        public string? Answer { get; set; }
        public string? AnswerUserId { get; set; }
        public DateTime? AnswerDate { get; set; }
        public Exam Exam { get; set; }
        public string UserID { get; set; }
        public int? BookInfoId { get; set; }
        public int? level { get; set; }
        public int? Order { get; set; }
        public int? ArticleId { get; set; }
        public Article Article { get; set; }
    }
}
