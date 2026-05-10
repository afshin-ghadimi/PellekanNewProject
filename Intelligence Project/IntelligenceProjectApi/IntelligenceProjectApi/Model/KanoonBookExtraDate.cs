using Microsoft.EntityFrameworkCore.Update.Internal;

namespace IntelligenceProjectApi.Model
{
    public class KanoonBookExtraDate
    {
        public int Id { get; set; }
        public int BookInfoId { get; set; }
        public int OrderId { get; set; }
        public int LevelId { get; set; }
        public string PeriodTitle { get; set; }
        public string Subjects { get; set; }
        public int KonkourBudegets { get; set; }
        public int NorouzQCount { get; set; }
        public bool KonkourSelected { get; set; }
        public string VideoId { get; set; }
        public int PellekanExamId { get; set; }
        public string CourseIds { get; set; }
        public string CourseTitle { get; set; }
        public string ObjectIds { get; set; }
        public int Duration { get; set; }
        public DateTime StartDate { get; set; }
        public DateTime EndDate { get; set; }
    }
}