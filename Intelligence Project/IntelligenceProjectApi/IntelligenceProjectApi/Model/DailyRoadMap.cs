using IntelligenceProjectApi.Model;

namespace IntelligenceProjectApi.Model
{
    public class DailyRoadMap
    {
        public int Id { get; set; }
        public int ExxamId { get; set; }
        public int GradeId { get; set; }
        public int CourseId { get; set; }
        public string ExamTitle { get; set; }
        public int QuestionCount { get; set; }
        public string Description { get; set; }
        public int ExamType { get; set; }
        public DateTime ActiveDate { get; set; }
        public int DayofLoop { get; set; }
    }
}