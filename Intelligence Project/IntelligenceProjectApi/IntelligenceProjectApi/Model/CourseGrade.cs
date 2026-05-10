using System;
using System.Collections.Generic;

#nullable disable

namespace IntelligenceProjectApi.Model
{
    public partial class CourseGrade
    {
        public int CourseId { get; set; }
        public int GradeId { get; set; }

        public virtual Course Course { get; set; }
        public virtual Grade Grade { get; set; }
    }
}
