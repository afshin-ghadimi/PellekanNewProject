using System;
using System.Collections.Generic;

#nullable disable

namespace IntelligenceProjectApi.Model
{
    public partial class Course
    {
        public int Id { get; set; }
        public string Title { get; set; }
        public DateTime EntryDate { get; set; }
        public string Description { get; set; }
        public int? GeneralCourseId { get; set; }
        public int Order { get; set; }
        public int? Coefficient { get; set; }
        public bool? IsActive { get; set; }
        public string Shortname { get; set; }

        public virtual GeneralCourse GeneralCourse { get; set; }
        public virtual ICollection<QuestionEditorial> QuestionEditorials { get; set; }
        public virtual ICollection<Subject> Subjects { get; set; }



    }
}
