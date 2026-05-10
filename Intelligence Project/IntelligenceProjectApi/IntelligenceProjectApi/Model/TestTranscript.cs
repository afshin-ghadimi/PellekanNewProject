using System;
using System.Collections.Generic;

#nullable disable

namespace IntelligenceProjectApi.Model
{
    public partial class TestTranscript
    {
        public long Id { get; set; }
        public int TestId { get; set; }
        public string UserId { get; set; }
        public DateTime EntryDate { get; set; }
        public int QuestionCount { get; set; }
        public int CorrectCount { get; set; }
        public int WrongCount { get; set; }
        public int NoAnswerCount { get; set; }
        public int? ModifyCount { get; set; }
        public decimal Score { get; set; }
        public int TashrihiScore { get; set; }
        public int TashrihiBarom { get; set; }
        public string Keys { get; set; }
        public string Answers { get; set; }
        public int? GradeId { get; set; }
        public int? Duration { get; set; }
        public int? Level { get; set; }
        public int? Rank { get; set; }
        public string ProfileId { get; set; }
        public DateTime? ModifyDate { get; set; }
        public int? TestType { get; set; }
        public byte[] ModifyAnswers { get; set; }
        public byte[] StudentAnswer { get; set; }
        public virtual Exam Test { get; set; }
        public virtual AspNetUser User { get; set; }
    }
}
