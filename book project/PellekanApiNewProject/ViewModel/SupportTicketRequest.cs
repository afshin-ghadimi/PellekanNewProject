using System.ComponentModel.DataAnnotations;

namespace PellekanApiNewProject.ViewModel
{
    public class SupportTicketRequest
    {
        [Required]
        public string FullName { get; set; }

        [Required]
        public string Mobile { get; set; }

        public string Grade { get; set; }

        [Required]
        public string IssueType { get; set; }

        [Required]
        public string Description { get; set; }
    }

    public class SupportTicketStatusRequest
    {
        [Required]
        public string Status { get; set; }
    }
}
