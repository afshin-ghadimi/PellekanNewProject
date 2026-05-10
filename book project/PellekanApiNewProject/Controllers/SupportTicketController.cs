using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using PellekanApiNewProject.Interfaces;
using PellekanApiNewProject.Model;
using PellekanApiNewProject.ViewModel;

namespace PellekanApiNewProject.Controllers
{
    [ApiController]
    [Route("[controller]")]
    public class SupportTicketController : ControllerBase
    {
        private static readonly string[] AllowedStatuses = { "pending", "in-progress", "done" };
        private readonly ISupportTicketRepository _repository;

        public SupportTicketController(ISupportTicketRepository repository)
        {
            _repository = repository;
        }

        [HttpPost("ticket")]
        public async Task<ActionResult<SupportTicket>> CreateTicket([FromBody] SupportTicketRequest request)
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(ModelState);
            }

            var ticket = new SupportTicket
            {
                FullName = request.FullName,
                Mobile = request.Mobile,
                Grade = request.Grade,
                IssueType = request.IssueType,
                Description = request.Description,
                Status = "pending",
                CreatedAt = DateTime.UtcNow
            };

            var created = await _repository.CreateAsync(ticket);
            return Ok(created);
        }

        [HttpGet("ticket")]
        public async Task<ActionResult<IEnumerable<SupportTicket>>> GetTickets()
        {
            var tickets = await _repository.GetAllAsync();
            return Ok(tickets);
        }

        [HttpPatch("ticket/{id}/status")]
        public async Task<ActionResult<SupportTicket>> UpdateStatus(int id, [FromBody] SupportTicketStatusRequest request)
        {
            if (!AllowedStatuses.Contains(request.Status))
            {
                return BadRequest("وضعیت معتبر نیست.");
            }

            var updated = await _repository.UpdateStatusAsync(id, request.Status);
            if (updated == null)
            {
                return NotFound();
            }

            return Ok(updated);
        }
    }
}
