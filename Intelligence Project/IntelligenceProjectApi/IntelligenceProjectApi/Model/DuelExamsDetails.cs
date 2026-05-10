using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace IntelligenceProjectApi.Model
{
    public class DuelExamsDetails
    {
        public int Id { get; set; }
        public int DuelExamId { get; set; }
        public string InvitedUserId { get; set; }
        public string InvitedName { get; set; }
        public int Status { get; set; }
        public DateTime EntryDate { get; set; }

    }
}
