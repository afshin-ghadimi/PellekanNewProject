using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace IntelligenceProjectApi.Model
{
    public class OnlineExamDetaile
    {

        public int Id { get; set; }
        public int? TypeId { get; set; }
        public int? Examid { get; set; }
        public int? CourseId { get; set; }
        public int? SubjectId { get; set; }
        public int? ObjectId { get; set; }
        public int? IsActive { get; set; }
    }
}
