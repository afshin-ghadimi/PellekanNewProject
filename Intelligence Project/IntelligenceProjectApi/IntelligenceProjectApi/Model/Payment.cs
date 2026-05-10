using System.ComponentModel.DataAnnotations;

namespace IntelligenceProjectApi.Model
{
    public class Payment
    {

        public int Id { get; set; }
        public int? Status { get; set; }
        public decimal Amount { get; set; }
        public string UserId { get; set; }
        public long PeygiriCode { get; set; }
        public long ErjaCode { get; set; }
        public DateTime? PayDate { get; set; }
        public string Description { get; set; }
        public string Authority { get; set; }
        public DateTime? InsertDate { get; set; }
        [Required]
        public decimal Tax { get; set; }
        public decimal FinalAmount { get; set; }
        public virtual AspNetUser User { get; set; }
        public virtual ICollection<UserTransaction> UserTransactions { get; set; }

    }
}
