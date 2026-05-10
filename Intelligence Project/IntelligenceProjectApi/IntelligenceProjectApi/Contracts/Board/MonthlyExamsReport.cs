namespace IntelligenceProjectApi.Contracts.Board;

public class MonthlyExamsReport
{
    public string? DateTitle { get; set; }
    public int ExamId { get; set; }
    public int PassedExams { get; set; }
}
