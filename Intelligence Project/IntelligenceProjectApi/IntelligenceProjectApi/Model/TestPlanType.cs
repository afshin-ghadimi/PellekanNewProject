using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace IntelligenceProjectApi.Model
{
    public class TestPlanType
    {
        [Key]
        public int TestPlanTypeID { get; set; }
        [Required]
        public string Title { get; set; }

    }
}
