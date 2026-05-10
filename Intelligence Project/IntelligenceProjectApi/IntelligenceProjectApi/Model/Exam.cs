using Microsoft.EntityFrameworkCore;
using Newtonsoft.Json.Serialization;
using Newtonsoft.Json;
using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations.Schema;

#nullable disable

namespace IntelligenceProjectApi.Model
{
    public partial class Exam
    {

        public int Id { get; set; }
        public string Title { get; set; }
        public string UserId { get; set; }
        public string RoleId { get; set; }
        public string Description { get; set; }
        public bool IsRtl { get; set; }
        public decimal ExamTime { get; set; }
        public decimal Price { get; set; }
        public DateTime EntryDate { get; set; }
        public bool IsActive { get; set; }
        public int? GradeId { get; set; }
        public bool ShowAnswerEnabled { get; set; }
        public bool HasNegativeScore { get; set; }
        public DateTime? StartDate { get; set; }
        public DateTime? EndDate { get; set; }
        public int Duration { get; set; }
        public string ParentId { get; set; }
        public string ExamHtml { get; set; }
        public bool? CanBeRepeat { get; set; }
        public bool IsRandom { get; set; } = false;
        public int RandomQuestionSimpleCount { get; set; } = 0;
        public int RandomQuestionQuiteSimpleCount { get; set; } = 0;
        public int RandomQuestionMediumCount { get; set; } = 0;
        public int RandomQuestionQuiteHardCount { get; set; } = 0;
        public int RandomQuestionHardCount { get; set; } = 0;
        [NotMapped]
        public int RandomQuestionCountSum
        {
            get
            {
                return RandomQuestionSimpleCount + RandomQuestionQuiteSimpleCount + RandomQuestionMediumCount + RandomQuestionQuiteHardCount + RandomQuestionHardCount;
            }
        }
        public virtual Grade Grade { get; set; }
        public virtual AspNetRole Role { get; set; }
        public virtual AspNetUser User { get; set; }
        public virtual ICollection<AnswerSheet> AnswerSheets { get; set; }
        public virtual ICollection<ExamQuestion> ExamQuestions { get; set; }
        public virtual ICollection<TestAnswerSheet> TestAnswerSheets { get; set; }
        public virtual ICollection<TestTranscript> TestTranscripts { get; set; }
        public virtual ICollection<Transcript> Transcripts { get; set; }
        public virtual ICollection<ComprehensiveTest> ComprehensiveTest { get; set; }

    }
}
