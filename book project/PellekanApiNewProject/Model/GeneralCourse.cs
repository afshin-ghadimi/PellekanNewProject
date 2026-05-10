using System;
using System.Collections.Generic;

#nullable disable


namespace PellekanApiNewProject.Model
{
    public partial class GeneralCourse
    {

        public int Id { get; set; }
        public string Title { get; set; }
        public bool? IsActive { get; set; }

        public virtual ICollection<Course> Courses { get; set; }
    }
}
