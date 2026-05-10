using System;
using System.Collections.Generic;

#nullable disable

namespace IntelligenceProjectApi.Model
{
    public partial class TestCourseGrade
    {
        public int Id { get; set; }
        public int GradeId { get; set; }
        public int CrsId { get; set; }
        public string CrsName { get; set; }
        public string GeneralTitle { get; set; }
        public int ParentId { get; set; }
        public string ParentTitle { get; set; }
        public int? AuxiliaryGradeId { get; set; }
    }
}
