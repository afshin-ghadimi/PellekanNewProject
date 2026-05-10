using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations.Schema;

#nullable disable

namespace IntelligenceProjectApi.Model
{
    public partial class Order
    {
        public int Id { get; set; }
        public DateTime InsertDate { get; set; }
        [ForeignKey(nameof(AspNetUser))]
        public string UserId { get; set; }
        public int? ItemCount { get; set; }
        public int? DiscountValue { get; set; }
        public decimal? FinalAmount { get; set; }
        public int? Status { get; set; }
        public int? OrderSourceId { get; set; }
        public string RegistrantUserId { get; set; }
        [ForeignKey(nameof(Discount))]
        public Guid? DiscountId { get; set; }
        public virtual Discount Discount { get; set; }
        public virtual AspNetUser AspNetUser { get; set; }
        public virtual ICollection<OrderDetail> OrderDetails { get; set; }
        public virtual ICollection<UserTransaction> UserTransactions { get; set; }

    }
}
