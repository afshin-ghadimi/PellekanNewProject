using System;

#nullable disable

namespace IntelligenceProjectApi.Model
{
    public class ComprehensiveTest
    {
        public int Id { get; set; }
        public int GradeId { get; set; }
        public int ExamId { get; set; }
        public DateTime ActiveFrom { get; set; }
        public DateTime ActiveTo { get; set; }
        public int PlanTopicId { get; set; }
        public bool IsActive { get; set; }
        public string Description { get; set; }
        public int? TestGroupId { get; set; }
        public int Level { get; set; }
        public int Order { get; set; }
        public int OfficeEvent { get; set; }
        public bool? HasRank { get; set; }
        public bool? HasLimitedTime { get; set; }
        public bool? IsCompensatory { get; set; }
        public bool? IsDefault { get; set; }
        public bool? IsSpecialExam { get; set; }
        public int? PassageType { get; set; }
        public string TeacherName { get; set; }
        public int? TeacherId { get; set; }
        public string StrategicPlans { get; set; }
        public DateTime DateHolding { get; set; }
        public virtual Exam Exam { get; set; }
        public virtual Grade Grade { get; set; }
        public virtual TestGroup TestGroup { get; set; }
        public PlanTopic PlanTopic { get; set; }
    }
}
