using System;
using System.ComponentModel.DataAnnotations;

namespace IntelligenceProjectApi.Model
{
    public class SupportTicket
    {
        [Key]
        public int Id { get; set; }

        [Required]
        [MaxLength(150)]
        public string FullName { get; set; }

        [Required]
        [MaxLength(20)]
        public string Mobile { get; set; }

        [MaxLength(50)]
        public string Grade { get; set; }

        [Required]
        [MaxLength(80)]
        public string IssueType { get; set; }

        [Required]
        [MaxLength(1500)]
        public string Description { get; set; }

        [Required]
        [MaxLength(40)]
        public string Status { get; set; } = "pending";

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }
}
