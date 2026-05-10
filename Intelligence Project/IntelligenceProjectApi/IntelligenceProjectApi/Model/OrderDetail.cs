using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations.Schema;

#nullable disable

namespace IntelligenceProjectApi.Model
{
    public partial class OrderDetail
    {
        public int Id { get; set; }
        public int? OrderId { get; set; }
        public int? PackageItemId { get; set; }
        public decimal ActualAmount { get; set; }
        public int? Discount { get; set; }
        public DateTime? StartDate { get; set; }
        public DateTime EndDate { get; set; }
        public decimal FinalAmount { get; set; }
        public virtual Order Order { get; set; }
        public virtual Package Package { get; set; }
    }
}
