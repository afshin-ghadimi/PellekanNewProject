using System.Collections.Generic;
using System.Threading.Tasks;
using PellekanApiNewProject.Model;

namespace PellekanApiNewProject.Interfaces
{
    public interface ISupportTicketRepository
    {
        Task<SupportTicket> CreateAsync(SupportTicket ticket);
        Task<IEnumerable<SupportTicket>> GetAllAsync();
        Task<SupportTicket> UpdateStatusAsync(int id, string status);
    }
}
