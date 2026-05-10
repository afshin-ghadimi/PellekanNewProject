using System;
using System.Collections.Generic;

#nullable disable

namespace IntelligenceProjectApi.Model
{
    public partial class EditedQuestion
    {
        public int Id { get; set; }
        public int QuestionId { get; set; }
        public int CrsId { get; set; }
        public int Objid { get; set; }
        public string QuestionBody { get; set; }
        public string Choice1 { get; set; }
        public string Choice2 { get; set; }
        public string Choice3 { get; set; }
        public string Choice4 { get; set; }
        public string AnswerBody { get; set; }
        public bool? IsHtml { get; set; }
        public int? RenderType { get; set; }
        public string Questionpic { get; set; }
        public string AnswerPic { get; set; }
        public bool? IsRtl { get; set; }
    }
}
