using System;
using System.Collections.Generic;

#nullable disable

namespace IntelligenceProjectApi.Model
{
    public partial class EducationPeriod
    {
        public EducationPeriod()
        {
            Grades = new HashSet<Grade>();
        }

        public byte Id { get; set; }
        public string Title { get; set; }
        public bool? IsActive { get; set; }

        public virtual ICollection<Grade> Grades { get; set; }
    }
}
