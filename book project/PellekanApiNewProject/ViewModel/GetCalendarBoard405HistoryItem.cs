namespace PellekanApiNewProject.ViewModel;

public class GetCalendarBoard405HistoryItem
{
    public int JDayNum { get; set; }
    public string? JWeekDay { get; set; }
    public string? Package { get; set; }
    public string? ShamsiDate { get; set; }
    public int CorrectCountFirst { get; set; }
    public int CorrectCountByEdit { get; set; }
    public bool IsToday { get; set; }
    public int JalaliDate { get; set; }
}
