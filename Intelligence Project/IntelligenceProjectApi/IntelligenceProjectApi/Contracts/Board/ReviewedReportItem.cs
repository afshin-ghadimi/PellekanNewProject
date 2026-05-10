namespace IntelligenceProjectApi.Contracts.Board;

public class ReviewedReportItem
{
    public int CourseId { get; set; }
    public string? CourseTitle { get; set; }
    public int SubjectId { get; set; }
    public string? SubjectTitle { get; set; }
    public int CorrectCount { get; set; }
    public int WrongCount { get; set; }
    public int NoAnswerCount { get; set; }
}
