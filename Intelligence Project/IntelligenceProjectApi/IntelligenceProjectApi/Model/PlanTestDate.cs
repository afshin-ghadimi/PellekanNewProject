using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace IntelligenceProjectApi.Model
{
    public class PlanTestDate
    {
        [Key]
        public int Id { get; set; }
        [ForeignKey(nameof(PlanTopic))]
        public int PlanTopicID { get; set; }
        public int TestDate { get; set; }
        public string Title { get; set; }
        public int IsDefault { get; set; }
        public DateTime? ActiveFrom { get; set; }
        public DateTime? ActiveTo { get; set; }
        public virtual PlanTopic PlanTopic { get; set; }

    }
}
