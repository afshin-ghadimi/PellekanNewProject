using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace IntelligenceProjectApi.Model
{
    public class DuelExams
    {
        public int Id { get; set; }
        public int FirstExamId { get; set; }
        public string InviterUserId { get; set; }
        public int? Duration { get; set; }
        public DateTime ExpireDate { get; set; }
        public DateTime EntryDate { get; set; }
        public int? SecondExamId { get; set; }
        public int DuelType { get; set; }
        public int? CorrectCount { get; set; }
        public int? WrongCount { get; set; }
        public string WinnerUserId { get; set; }
    }
}