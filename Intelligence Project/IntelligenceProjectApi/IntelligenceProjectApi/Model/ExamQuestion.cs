
using System.ComponentModel.DataAnnotations;

namespace IntelligenceProjectApi.Model
{
    public class ExamQuestion
    {
        [Key]
        public long Id { get; set; }
        [Required]
        public int ExamId { get; set; }
        [Required]
        public DateTime EntryDate { get; set; }
        [Required]
        public DateTime LastUpdate { get; set; }
        public short Order { get; set; }
        public int? QuestionId { get; set; }
        public short ItemCount { get; set; }
        public short? Barom { get; set; }
        public int CourseID { get; set; }
        public int ObjectID { get; set; }
        public int SubjectID { get; set; }
        public virtual Exam Exam { get; set; }
        public virtual Question Question { get; set; }
    }
}
