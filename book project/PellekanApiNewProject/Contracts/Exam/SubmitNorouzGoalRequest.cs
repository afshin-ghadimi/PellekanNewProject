namespace PellekanApiNewProject.Contracts.Exam;

public class SubmitNorouzGoalRequest
{
    public int BookInfoId { get; set; }
    public int OrderId { get; set; }
    public int LevelId { get; set; }
    public int Goal { get; set; }
}

