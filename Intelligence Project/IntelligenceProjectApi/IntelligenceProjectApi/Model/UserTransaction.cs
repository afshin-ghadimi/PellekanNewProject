using System;
using System.Collections.Generic;

#nullable disable

namespace IntelligenceProjectApi.Model
{
    public partial class UserTransaction
    {
        public int Id { get; set; }
        public int? Type { get; set; }
        public decimal? Amount { get; set; }
        public DateTime? InsertDate { get; set; }
        public int? OrderId { get; set; }
        public int? PaymentId { get; set; }
        public int? Status { get; set; }
        public string UserId { get; set; }
        public string Descripotion { get; set; }

        public virtual Order Order { get; set; }
        public virtual Payment Payment { get; set; }
    }
}
