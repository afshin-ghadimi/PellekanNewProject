namespace PellekanApiNewProject.Contracts.Exam;

public class SubmitKanoonBookAnswerSheetRequest
{
    public int GradeId { get; set; }
    public int BookInfoId { get; set; }
    public int OrderId { get; set; }
    public List<SubmitKanoonBookAnswerSheetAnswerItemRequest> Answers { get; set; } = new();
}

public class SubmitKanoonBookAnswerSheetAnswerItemRequest
{
    public int QuestionNo { get; set; }
    public int Answer { get; set; }
}
