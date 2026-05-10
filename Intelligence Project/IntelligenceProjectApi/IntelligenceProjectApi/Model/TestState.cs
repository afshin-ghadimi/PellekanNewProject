using System;
using System.Collections.Generic;
using System.ComponentModel;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

#nullable disable

namespace IntelligenceProjectApi.Model
{
    public partial class TestState
    {
        [Key]
        [DatabaseGenerated(DatabaseGeneratedOption.None)]
        public int AreaCode { get; set; }
        public string Areaname { get; set; }
        public string State { get; set; }
        public string DetectorName { get; set; }
        public string ExpertName { get; set; }
        public string UserID { get; set; }
        [MaxLength(50)]
        public string SalesManager { get; set; }
        public int? StateCode { get; set; }

        [DefaultValue(true)]
        public bool IsActive { get; set; } = true;


    }
}
