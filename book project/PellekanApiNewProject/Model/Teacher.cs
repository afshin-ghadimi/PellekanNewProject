using System;

#nullable disable

namespace PellekanApiNewProject.Model
{
    public partial class Teacher
    {
        public int Id { get; set; }
        public int TaecherName { get; set; }
        public string TeacherProfile { get; set; }
        public string CourseGroup { get; set; }
        public string Description { get; set; }
    }
}
