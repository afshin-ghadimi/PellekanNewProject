using System;
using System.Collections.Generic;

#nullable disable

namespace IntelligenceProjectApi.Model
{
    public partial class AnswerSheet
    {
        public long Id { get; set; }
        public int ExamId { get; set; }
        public int? TeacherStudentId { get; set; }
        public DateTime SubmitDate { get; set; }
        public short Answer { get; set; }
        public int QuestionId { get; set; }
        public string TashrihiAnswerImage { get; set; }
        public string UserId { get; set; }
        public int? TashrihiScore { get; set; }
        public string ScoringUser { get; set; }
        public bool? IsAuto { get; set; }
        public bool CorrectedWithOmr { get; set; } = false;

        public virtual Exam Exam { get; set; }
        public virtual Question Question { get; set; }
        public virtual AspNetUser User { get; set; }
    }
}
