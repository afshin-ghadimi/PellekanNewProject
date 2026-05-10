namespace IntelligenceProjectApi.Contracts.Board;

public class BoardExamListItem
{
    public string? JWeekDay { get; set; }
    public string? JalaliDate { get; set; }
    public int ExamId { get; set; }
    public string? ExamTitle { get; set; }
    public int QuestionCount { get; set; }
    public string? Description { get; set; }
    public int CorrectCount { get; set; }
    public int WrongCount { get; set; }
    public int NoAnswerCount { get; set; }
    public int? Level { get; set; }
    public int? Rank { get; set; }
    public bool IsParticipated { get; set; }
    public int ExamType { get; set; }
    public string? ExamTypeTitle { get; set; }
}
