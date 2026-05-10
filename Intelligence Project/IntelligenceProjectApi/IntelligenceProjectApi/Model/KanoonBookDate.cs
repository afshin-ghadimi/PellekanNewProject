using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace IntelligenceProjectApi.Model
{
    public class KanoonBookDate
    {
        public int Id { get; set; }
        public int BookInfoId { get; set; }
        public int OrderId { get; set; }
        public int LevelId { get; set; }
        public int NoteBookNumber { get; set; }
        public DateTime TestDate { get; set; }
        public string Title { get; set; }
        public string Description { get; set; }
    }
}
