using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace IntelligenceProjectApi.Model
{
    public class CourseHardLevelLimit
    {
        public int Id { get; set; }
        public int CourseId { get; set; }
        public int EasyLimit { get; set; }
        public int EasiestLimit { get; set; }
        public int HardestLimit { get; set; }
        public int HardLimit { get; set; }
    }
}
