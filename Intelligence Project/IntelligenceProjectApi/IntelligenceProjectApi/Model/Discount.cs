using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace IntelligenceProjectApi.Model
{
    public class Discount
    {
        [Key]
        public Guid DiscountID { get; set; }
        public string Title { get; set; }
        public bool IsActive { get; set; }
        public bool MultiUse { get; set; }
        public DateTime EntryDate { get; set; }
        public DateTime StartDate { get; set; }
        public DateTime ExpirationDate { get; set; }
        public int Percentage { get; set; }
        public int Amount { get; set; }
        public int MaxDiscountAmount { get; set; }
        public int MinAmount { get; set; }
        public bool AllowExtraCoin { get; set; }
        public int MaxExtraCoinDiscountAmount { get; set; } = 0;
        public bool AllowAzmoonsaazPackages { get; set; }
        public int MaxAzmoonsaazPackageDiscountAmount { get; set; } = 0;
        public bool AllowPackage { get; set; }
        public int MaxPackageDiscountAmount { get; set; } = 0;
        public bool AllowOnlineStudentCoin { get; set; }
        public int MaxOnlineStudentDiscountAmount { get; set; } = 0;
        public string Code { get; set; }
        [ForeignKey(nameof(AspNetUser))]
        public string UserID { get; set; }
        [ForeignKey(nameof(ReferAspNetUser))]
        public string ReferUserID { get; set; }
        public AspNetUser AspNetUser { get; set; }
        public AspNetUser ReferAspNetUser { get; set; }
        public virtual ICollection<Order> Orders { get; set; }

    }
}
