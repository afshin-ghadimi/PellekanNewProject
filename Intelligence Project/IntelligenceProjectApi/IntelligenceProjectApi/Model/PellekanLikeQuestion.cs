using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace IntelligenceProjectApi.Model
{
    public partial class PellekanLikeQuestion
    {
        public int Id { get; set; }
        public string UserId { get; set; }
        public bool Like { get; set; }
        public DateTime EntryDate { get; set; }
        public int QuestionId { get; set; }
        public int TestId { get; set; }
    }
}
