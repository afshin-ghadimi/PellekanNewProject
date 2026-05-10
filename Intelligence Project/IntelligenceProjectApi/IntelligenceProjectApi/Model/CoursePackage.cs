using System;
using System.Collections.Generic;

#nullable disable

namespace IntelligenceProjectApi.Model
{
    public partial class CoursePackage
    {
       

        public int Id { get; set; }
        public int CourseId { get; set; }
        public DateTime EntryDate { get; set; }
        public DateTime LastModified { get; set; }
        public bool IsActive { get; set; }
        public string Image { get; set; }
        public int? GradeId { get; set; }
        public int Testi { get; set; }
        public int Tashrihi { get; set; }
        public int Darsname { get; set; }
        public int ExamCount { get; set; }

        public virtual Course Course { get; set; }
        public virtual Grade Grade { get; set; }
    }
}
