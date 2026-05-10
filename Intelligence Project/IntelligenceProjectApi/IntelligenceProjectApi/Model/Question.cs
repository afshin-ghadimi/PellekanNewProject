using System;
using System.Collections.Generic;

#nullable disable

namespace IntelligenceProjectApi.Model
{
    public partial class Question
    {
        public int QuestionId { get; set; }
        public int EffectiveDate { get; set; }
        public string ExtraCode { get; set; }
        public int BookLetTypeId { get; set; }
        public int TypeId { get; set; }
        public int? KindId { get; set; }
        public int GroupCode { get; set; }
        public int? HardLevel { get; set; }
        public string Traps { get; set; }
        public bool? IsTrap { get; set; }
        public DateTime EntryDate { get; set; }
        public DateTime LastModified { get; set; }
        public int Width { get; set; }
        public int Height { get; set; }
        public int Order { get; set; }
        public short? Key { get; set; }
        public short? P0 { get; set; }
        public short? P1 { get; set; }
        public short? P2 { get; set; }
        public short? P3 { get; set; }
        public short? P4 { get; set; }
        public int AnswerWidth { get; set; }
        public int AnswerHeight { get; set; }
        public bool IsActive { get; set; }
        public int? ParentId { get; set; }
        public string Source { get; set; }
        public int Barom { get; set; }
        public bool? HasImage { get; set; }
        public bool? HasAnswerimage { get; set; }
        public bool? SelectedFlag { get; set; }
        public bool? HasHtml { get; set; }
        public string HelpImage { get; set; }
        public string HelpText { get; set; }
        public bool ImageIsRtl { get; set; }
        public int? TestToAnatomicParentQuestionID { get; set; }
        public virtual QuestionKind Kind { get; set; }
        public virtual Question Parent { get; set; }
        public virtual QuestionType Type { get; set; }
        public virtual ICollection<AnswerSheet> AnswerSheets { get; set; }
        public virtual ICollection<ExamQuestion> ExamQuestions { get; set; }
        public virtual ICollection<Question> InverseParent { get; set; }
        public virtual ICollection<QuestionEditorial> QuestionEditorials { get; set; }
        public virtual ICollection<TestAnswerSheet> TestAnswerSheets { get; set; }
    }
}
