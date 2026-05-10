using PellekanApiNewProject.Model;
using System;

#nullable disable

namespace PellekanApiNewProject.Model
{
    public partial class PishraftVideo
    {
        public int Id { get; set; }
        public string Link { get; set; }
        public int GradeId { get; set; }
        public int CrsId { get; set; }
        public int SbjId { get; set; }
        public int ObjId { get; set; }
        public int TeacherId { get; set; }
        public int Duration { get; set; }
        public string VideoTitle { get; set; }
        public bool IsDemo { get; set; }
        public int? BookInfoId { get; set; }
        public int? OrderId { get; set; }
        public int? LevelId { get; set; }
    }
}