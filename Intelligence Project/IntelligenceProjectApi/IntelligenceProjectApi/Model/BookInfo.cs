using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace IntelligenceProjectApi.Model
{
    public class BookInfo
    {
        [Key]
        public int Id { get; set; }
        public int BookID { get; set; }
        public int PrintNo { get; set; }
        [ForeignKey(nameof(Grade))]
        public int? GradeID { get; set; }
        [ForeignKey(nameof(Course))]
        public int? CourseID { get; set; }
        public string BookTitle { get; set; }
        public Grade? Grade { get; set; }
        public Course? Course { get; set; }
        public int? BookType { get; set; }

    }
}
