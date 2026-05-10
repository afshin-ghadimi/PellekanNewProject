using System;
using System.Collections.Generic;
using System.Threading;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using PellekanApiNewProject.Interfaces;
using PellekanApiNewProject.Model;
using PellekanApiNewProject.ViewModel;

namespace PellekanApiNewProject.Controllers;

[ApiController]
[Route("api/[controller]")]
public class CommentController : ControllerBase
{
    private readonly ICommentRepository _commentRepository;

    public CommentController(ICommentRepository commentRepository)
    {
        _commentRepository = commentRepository;
    }

    [HttpPost]
    public async Task<ActionResult<Comment>> Create(
        [FromBody] CommentRequest request,
        CancellationToken cancellationToken)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        var comment = new Comment
        {
            EntryDate = DateTime.UtcNow,
            Rate = request.Rate,
            Description = request.Description,
            ExamId = request.ExamId,
            BookInfoId = request.BookInfoId,
            level = request.Level,
            Order = request.Order,
            UserID = request.UserID,
            Statuse = request.Statuse ?? 0
        };

        var created = await _commentRepository.CreateAsync(comment, cancellationToken);
        return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<Comment>> GetById(int id, CancellationToken cancellationToken)
    {
        var comment = await _commentRepository.GetByIdAsync(id, cancellationToken);
        if (comment == null)
        {
            return NotFound();
        }

        return Ok(comment);
    }

    [HttpGet("exam/{examId:int}")]
    public async Task<ActionResult<List<Comment>>> GetByExam(
        int examId,
        CancellationToken cancellationToken)
    {
        var comments = await _commentRepository.GetByExamIdAsync(examId, cancellationToken);
        return Ok(comments);
    }

    [HttpPatch("{id:int}/answer")]
    public async Task<ActionResult<Comment>> AnswerComment(
        int id,
        [FromBody] CommentAnswerRequest request,
        CancellationToken cancellationToken)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        var updated = await _commentRepository.AnswerCommentAsync(
            id,
            request.Answer,
            request.AnswerUserId,
            request.Statuse,
            cancellationToken);

        if (updated == null)
        {
            return NotFound();
        }

        return Ok(updated);
    }
}

