namespace PellekanApiNewProject.Contracts.Exam;

public class SubmitTestAnswerSheetRequest
{
    public int TestId { get; set; }
    public int? GradeId { get; set; }
    public int? TestType { get; set; }
    public List<SubmitTestAnswerSheetAnswerItemRequest> Answers { get; set; } = new();
}

public class SubmitTestAnswerSheetAnswerItemRequest
{
    public int QuestionId { get; set; }
    public short Answer { get; set; }
}
