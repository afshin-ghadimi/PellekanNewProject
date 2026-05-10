using System;
using System.Collections.Generic;

#nullable disable

namespace IntelligenceProjectApi.Model
{
    public partial class Grade
    {
        public string Title { get; set; }
        public byte EducationPeriodId { get; set; }
        public int Id { get; set; }
        public bool? IsActive { get; set; }

        public virtual EducationPeriod EducationPeriod { get; set; }
        public virtual ICollection<CourseGrade> CourseGrades { get; set; }
        public virtual ICollection<CoursePackage> CoursePackages { get; set; }
        public virtual ICollection<Exam> Exams { get; set; }
        public virtual ICollection<Student> Students { get; set; }

        public virtual ICollection<ComprehensiveTest> ComprehensiveTest { get; set; }

    }
}
