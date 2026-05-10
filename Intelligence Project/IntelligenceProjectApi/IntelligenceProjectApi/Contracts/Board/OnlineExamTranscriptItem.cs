namespace IntelligenceProjectApi.Contracts.Board;

public class OnlineExamTranscriptItem
{
    public int CourseId { get; set; }
    public string? ExamTitle { get; set; }
    public int TotalCount { get; set; }
    public int CorrectCount { get; set; }
    public int WrongCount { get; set; }
    public int NoAnswerCount { get; set; }
    public int Rank { get; set; }
    public DateTime TranscriptTime { get; set; }
    public string? StrategicPlans { get; set; }
    public int? Duration { get; set; }
    public int Level { get; set; }
}
