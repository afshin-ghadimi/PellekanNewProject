using Microsoft.AspNetCore.Identity;

using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace IntelligenceProjectApi.Model
{
    public class KanoonBookAnswerSheetHistory
    {
        [Key]
        public int KanoonBookAnswerSheetID { get; set; }
        [ForeignKey(nameof(AspNetUser))]
        public string UserID { get; set; }
        [ForeignKey(nameof(TblBookInfo))]
        public int BookInfoID { get; set; }
        [ForeignKey(nameof(Grade))]
        public int GradeID { get; set; }
        public int QuestionNo { get; set; }
        public int Answer { get; set; }
        public string TashrihiAnswerImage { get; set; }
        public int? Tashrihiscore { get; set; }
        public DateTime SubmitDate { get; set; }
        public bool Modify { get; set; }
        public int? NotebookNumber { get; set; }
        public Grade Grade { get; set; }
        public AspNetUser AspNetUser { get; set; }
        public BookInfo TblBookInfo { get; set; }
    }
}
