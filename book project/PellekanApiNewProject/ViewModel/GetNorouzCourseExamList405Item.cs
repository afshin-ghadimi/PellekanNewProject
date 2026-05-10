namespace PellekanApiNewProject.ViewModel;

public class GetNorouzCourseExamList405Item
{
    public int BookInfoId { get; set; }
    public int OrderId { get; set; }
    public int LevelId { get; set; }
    public string? CourseTitle { get; set; }
    public int NorouzQCount { get; set; }
    public int NorouzCorrectCount { get; set; }
    public decimal DahakNorouz { get; set; }
    public int DahakKanoon { get; set; }
    public int WrongCount { get; set; }
    public int NoAnswerCount { get; set; }
    public string? Subjects { get; set; }
    public int KonkourBudegets { get; set; }
    public decimal OrangeBullet { get; set; }
    public DateTime StartDate { get; set; }
    public DateTime EndDate { get; set; }
    public bool ActiveToday { get; set; }
    public bool IsParticipated { get; set; }
}
