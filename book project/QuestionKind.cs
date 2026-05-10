using System;
using System.Collections.Generic;

#nullable disable

namespace AskBankModel.Entity
{
    public partial class QuestionKind
    {
        public QuestionKind()
        {
            Questions = new HashSet<Question>();
        }

        public int Id { get; set; }
        public string Title { get; set; }
        public DateTime EntryDate { get; set; }
        public bool IsActive { get; set; }

        public virtual ICollection<Question> Questions { get; set; }
    }
}
