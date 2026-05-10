namespace IntelligenceProjectApi.Contracts.Board;

public class SubmitTestAnswerSheetRequest
{
    public int TestId { get; set; }
    public int? GradeId { get; set; }
    public int? TestType { get; set; }
    public List<SubmitTestAnswerSheetAnswerItemRequest> Answers { get; set; } = new();
}
