namespace PellekanApiNewProject.ViewModel;

public class GetNorouzPellekanExamListItem
{
    public int CourseId { get; set; }
    public string? CourseTitle { get; set; }
    public int PellekanExamId { get; set; }
    public string? Subjects { get; set; }
    public string? ExamTitle { get; set; }
    public int TotalCount { get; set; }
    public int CorrectCount { get; set; }
    public int WrongCount { get; set; }
    public int NoAnswerCount { get; set; }
    public int KonkourSelected { get; set; }
    public bool IsParticipated { get; set; }
}
