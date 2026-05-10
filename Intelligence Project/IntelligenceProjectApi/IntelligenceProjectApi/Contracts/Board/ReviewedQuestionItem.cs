namespace IntelligenceProjectApi.Contracts.Board;

public class ReviewedQuestionItem
{
    public int CourseId { get; set; }
    public string? CourseTitle { get; set; }
    public int SubjectId { get; set; }
    public string? SubjectTitle { get; set; }
    public int Id { get; set; }
    public int QuestionId { get; set; }
    public int CrsId { get; set; }
    public int Objid { get; set; }
    public string? QuestionBody { get; set; }
    public string? Choice1 { get; set; }
    public string? Choice2 { get; set; }
    public string? Choice3 { get; set; }
    public string? Choice4 { get; set; }
    public string? AnswerBody { get; set; }
    public bool? IsHtml { get; set; }
    public int? RenderType { get; set; }
    public string? Questionpic { get; set; }
    public string? AnswerPic { get; set; }
    public bool? IsRtl { get; set; }
    public string? QuestionStatuse { get; set; }
}
