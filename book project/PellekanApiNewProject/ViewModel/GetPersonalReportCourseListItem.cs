namespace PellekanApiNewProject.ViewModel;

public class GetPersonalReportCourseListItem
{
    public int CourseId { get; set; }
    public string? CourseTitle { get; set; }
    public int OneWrong { get; set; }
    public int TwoWrong { get; set; }
    public int NotAnswered { get; set; }
}
