using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using PellekanApiNewProject.Interfaces;
using PellekanApiNewProject.Model;

namespace PellekanApiNewProject.Repositories;

public class CommentRepository : ICommentRepository
{
    private readonly PellekanDbContext _context;
    private readonly DbSet<Comment> _dbSet;

    public CommentRepository(PellekanDbContext context)
    {
        _context = context;
        _dbSet = context.Set<Comment>();
    }

    public async Task<Comment> CreateAsync(Comment comment, CancellationToken cancellationToken = default)
    {
        await _dbSet.AddAsync(comment, cancellationToken);
        await _context.SaveChangesAsync(cancellationToken);
        return comment;
    }

    public async Task<Comment?> GetByIdAsync(int id, CancellationToken cancellationToken = default)
    {
        return await _dbSet.FindAsync(new object[] { id }, cancellationToken);
    }

    public async Task<List<Comment>> GetByExamIdAsync(int examId, CancellationToken cancellationToken = default)
    {
        return await _dbSet
            .Where(c => c.ExamId == examId)
            .OrderByDescending(c => c.EntryDate)
            .AsNoTracking()
            .ToListAsync(cancellationToken);
    }

    public async Task<Comment?> AnswerCommentAsync(
        int commentId,
        string answer,
        string? answerUserId,
        int? statuse,
        CancellationToken cancellationToken = default)
    {
        var comment = await _dbSet.FindAsync(new object[] { commentId }, cancellationToken);
        if (comment == null)
        {
            return null;
        }

        comment.Answer = answer;
        comment.AnswerUserId = answerUserId;
        comment.AnswerDate = DateTime.UtcNow;

        if (statuse.HasValue)
        {
            comment.Statuse = statuse;
        }

        await _context.SaveChangesAsync(cancellationToken);
        return comment;
    }
}
