using System;
using System.Collections.Generic;

#nullable disable

namespace IntelligenceProjectApi.Model
{
    public partial class QuestionEditorial
    {
        public int QuestionId { get; set; }
        public int CourseId { get; set; }
        public int SubjectId { get; set; }
        public int ObjectId { get; set; }

        public virtual Course Course { get; set; }
        public virtual Question Question { get; set; }
        public virtual QuestionObject QuestionObject { get; set; }
        public virtual Subject Subject { get; set; }
    }
}
