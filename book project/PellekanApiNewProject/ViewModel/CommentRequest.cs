using System.ComponentModel.DataAnnotations;

namespace PellekanApiNewProject.ViewModel;

public class CommentRequest
{
    [Required]
    public string UserID { get; set; } = null!;

    [Required]
    [Range(1, 5)]
    public int Rate { get; set; }

    [Required]
    public string Description { get; set; } = null!;

    public int? ExamId { get; set; }

    public int? BookInfoId { get; set; }

    public int? Level { get; set; }

    public int? Order { get; set; }

    public int? Statuse { get; set; }
}

public class CommentAnswerRequest
{
    [Required]
    public string Answer { get; set; } = null!;

    public string? AnswerUserId { get; set; }

    public int? Statuse { get; set; }
}
