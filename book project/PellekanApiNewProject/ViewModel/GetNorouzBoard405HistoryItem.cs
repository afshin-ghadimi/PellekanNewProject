namespace PellekanApiNewProject.ViewModel;

public class GetNorouzBoard405HistoryItem
{
    public int BookInfoId { get; set; }
    public int CourseId { get; set; }
    public string? CourseTitle { get; set; }
    public int NorouzQCount { get; set; }
    public string? AnswerDate { get; set; }
    public int NorouzCorrectCountFirst { get; set; }
    public int NorouzCorrectCountByEdit { get; set; }
    public int NorouzWrongCount { get; set; }
    public DateTime StartDate { get; set; }
    public DateTime EndDate { get; set; }
    public bool ActiveToday { get; set; }
}
