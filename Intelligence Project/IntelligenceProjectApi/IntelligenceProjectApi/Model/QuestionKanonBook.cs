using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace IntelligenceProjectApi.Model
{
    public class QuestionKanonBook
    {
        [Key]
        public int QuestionKanonBookID { get; set; }
        public int BookID { get; set; }
        public int PrintNo { get; set; }
        [ForeignKey(nameof(Grade))]
        public int GradeID { get; set; }
        [ForeignKey(nameof(Course))]
        public int CourseID { get; set; }
        public int? SubjectID { get; set; }
        public int? ObjectID { get; set; }
        public int? OrderID { get; set; }
        public int QuestionNo { get; set; }
        public int? QuestionId { get; set; }
        public int Key { get; set; }
        public DateTime EntryDate { get; set; }
        public string SubjectTitle { get; set; }
        public int? PeriodNumber { get; set; }
        public int? LevelID { get; set; }
        public int Duration { get; set; }
        public string Description { get; set; }
        public int? NotebookNumber { get; set; }
        public virtual Grade Grade { get; set; }
        public virtual Course Course { get; set; }
        public string CourseTitle { get; set; }
        public string ObjectTitle { get; set; }
    }
}
