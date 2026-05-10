using System;
using System.Collections.Generic;

#nullable disable

namespace IntelligenceProjectApi.Model
{
    public partial class Transcript
    {
        public long Id { get; set; }
        public int ExamId { get; set; }
        public string UserId { get; set; }
        public int? TeacherStudentId { get; set; }
        public DateTime EntryDate { get; set; }
        public decimal QuestionCount { get; set; }
        public decimal CorrectCount { get; set; }
        public decimal WrongCount { get; set; }
        public decimal NoAnswerCount { get; set; }
        public decimal Score { get; set; }
        public int TashrihiScore { get; set; }
        public int TashrihiBarom { get; set; }
        public int? testPartID { get; set; }
        public virtual Exam Exam { get; set; }
    }
}
