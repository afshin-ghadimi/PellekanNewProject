using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using PellekanApiNewProject.Interfaces;
using PellekanApiNewProject.Model;

namespace PellekanApiNewProject.Repositories
{
    public class SupportTicketRepository : ISupportTicketRepository
    {
        private readonly PellekanDbContext _context;

        public SupportTicketRepository(PellekanDbContext context)
        {
            _context = context;
        }

        public async Task<SupportTicket> CreateAsync(SupportTicket ticket)
        {
            _context.SupportTickets.Add(ticket);
            await _context.SaveChangesAsync();
            return ticket;
        }

        public async Task<IEnumerable<SupportTicket>> GetAllAsync()
        {
            return await _context.SupportTickets
                .OrderByDescending(t => t.CreatedAt)
                .ToListAsync();
        }

        public async Task<SupportTicket> UpdateStatusAsync(int id, string status)
        {
            var ticket = await _context.SupportTickets.FindAsync(id);
            if (ticket == null) return null;

            ticket.Status = status;
            await _context.SaveChangesAsync();
            return ticket;
        }
    }
}
