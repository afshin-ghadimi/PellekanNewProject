namespace IntelligenceProjectApi.Contracts.Board;

public class TestTranscriptResult
{
    public long Id { get; set; }
    public int TestId { get; set; }
    public string? UserId { get; set; }
    public DateTime EntryDate { get; set; }
    public int QuestionCount { get; set; }
    public int CorrectCount { get; set; }
    public int WrongCount { get; set; }
    public int NoAnswerCount { get; set; }
    public int? ModifyCount { get; set; }
    public decimal Score { get; set; }
    public int TashrihiScore { get; set; }
    public int TashrihiBarom { get; set; }
    public string? Keys { get; set; }
    public string? Answers { get; set; }
    public int? GradeId { get; set; }
    public int? Duration { get; set; }
    public int? Level { get; set; }
    public int? Rank { get; set; }
    public string? ProfileId { get; set; }
    public DateTime? ModifyDate { get; set; }
    public int? TestType { get; set; }
    public byte[]? ModifyAnswers { get; set; }
    public byte[]? StudentAnswer { get; set; }
    public double StudentId { get; set; }
}
