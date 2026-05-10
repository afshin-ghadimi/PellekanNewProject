using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace IntelligenceProjectApi.Model
{
    public class OnlineLevel
    {
        public int Id { get; set; }
        public int? ExamId { get; set; }
        public int? GradeId { get; set; }
        public int? CourseId { get; set; }
        public int? Percentage { get; set; }
        public int? Level { get; set; }
    }
}
