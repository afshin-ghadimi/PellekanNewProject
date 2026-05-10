using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations.Schema;

#nullable disable

namespace IntelligenceProjectApi.Model
{
    public partial class Package
    {

        public int Id { get; set; }
        public string Image { get; set; }
        public string Desc { get; set; }
        public string Title { get; set; }
        public int? Price { get; set; }
        public bool? IsActive { get; set; }
        public DateTime? InsertDate { get; set; }
        public string ShortName { get; set; }
        public bool? AllowToBuy { get; set; }
        public int? Discount { get; set; }

        [ForeignKey(nameof(TeacherUser))]
        public string TeacherUserID { get; set; }

        [ForeignKey(nameof(TestPlanType))]
        public int? TestPlanTypeID { get; set; }

        public virtual AspNetUser TeacherUser { get; set; }
        public virtual TestPlanType TestPlanType { get; set; }

        public virtual ICollection<PackageItem> PackageItems { get; set; }

    }
}
