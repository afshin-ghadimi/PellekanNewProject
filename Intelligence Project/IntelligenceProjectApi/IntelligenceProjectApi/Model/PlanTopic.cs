using System;
using System.Collections.Generic;

#nullable disable

namespace IntelligenceProjectApi.Model
{
    public partial class PlanTopic
    {
        public PlanTopic()
        {
            ComprehensiveTest = new HashSet<ComprehensiveTest>();
        }

        public int Id { get; set; }
        public string Title { get; set; }
        public DateTime? ActiveFromDate { get; set; }
        public DateTime? ActiveToDate { get; set; }
        public int TestDate { get; set; }
        public bool Isdefault { get; set; }
        public bool? IsActive { get; set; }
        public bool? AllowToBuy { get; set; }
        public int? Duration { get; set; }
        public virtual ICollection<ComprehensiveTest> ComprehensiveTest { get; set; }
    }
}
