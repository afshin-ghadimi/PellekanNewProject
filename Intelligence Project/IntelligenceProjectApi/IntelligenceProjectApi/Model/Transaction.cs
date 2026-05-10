using System;
using System.Collections.Generic;

#nullable disable

namespace IntelligenceProjectApi.Model
{
    public partial class Transaction
    {
        public long Id { get; set; }
        public DateTime Date { get; set; }
        public int? FactorId { get; set; }
        public string ServiceName { get; set; }
        public string RefId { get; set; }
        public bool IsSuccesfull { get; set; }
        public string Authority { get; set; }
        public int? Status { get; set; }
        public int? ChargeId { get; set; }
        public decimal Amount { get; set; }
        public string RoleId { get; set; }
        public string UserId { get; set; }

    }
}
