using System;
using System.Collections.Generic;

#nullable disable

namespace IntelligenceProjectApi.Model
{
    public partial class TestAnswerSheet
    {
        public long Id { get; set; }
        public int TestId { get; set; }
        public string UserId { get; set; }
        public int QuestionId { get; set; }
        public short Answer { get; set; }
        public string TashrihiAnswerImage { get; set; }
        public int? TashrihiScore { get; set; }
        public string ScoringUser { get; set; }
        public int? QuestionStatus { get; set; }
        public DateTime SubmitDate { get; set; }
        public int? GradeId { get; set; }
        public bool? Modify { get; set; }
        public string ProfileId { get; set; }
        public int? StudentId { get; set; }
        public bool? IsAuto { get; set; }
        public int? TestType { get; set; }

        public virtual Question Question { get; set; }
        public virtual Exam Test { get; set; }
        public virtual AspNetUser User { get; set; }
    }
}
