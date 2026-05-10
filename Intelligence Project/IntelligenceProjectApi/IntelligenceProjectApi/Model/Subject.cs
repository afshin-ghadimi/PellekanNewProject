using System;
using System.Collections.Generic;

#nullable disable

namespace IntelligenceProjectApi.Model
{
    public partial class Subject
    {
        public int SubjectId { get; set; }
        public string Title { get; set; }
        public DateTime EntryDate { get; set; }
        public int CourseId { get; set; }
        public int Order { get; set; }
        public bool? IsActive { get; set; }

        public virtual Course Course { get; set; }
        public virtual ICollection<QuestionEditorial> QuestionEditorials { get; set; }

    }
}
