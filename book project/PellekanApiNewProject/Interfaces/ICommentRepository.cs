using System.Collections.Generic;
using System.Threading;
using PellekanApiNewProject.Model;

namespace PellekanApiNewProject.Interfaces;

public interface ICommentRepository
{
    Task<Comment> CreateAsync(Comment comment, CancellationToken cancellationToken = default);
    Task<Comment?> GetByIdAsync(int id, CancellationToken cancellationToken = default);
    Task<List<Comment>> GetByExamIdAsync(int examId, CancellationToken cancellationToken = default);
    Task<Comment?> AnswerCommentAsync(
        int commentId,
        string answer,
        string? answerUserId,
        int? statuse,
        CancellationToken cancellationToken = default);
}
