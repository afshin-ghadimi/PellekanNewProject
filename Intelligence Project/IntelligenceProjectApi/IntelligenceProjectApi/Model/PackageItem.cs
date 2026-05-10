using Microsoft.EntityFrameworkCore.Update.Internal;

namespace IntelligenceProjectApi.Model
{
    public class PackageItem
    {
        public int Id { get; set; }
        public string Name { get; set; }
        public string Description { get; set; }
        public int ProductId { get; set; }
        public int GradeId { get; set; }
        public int? CourseID { get; set; }
        public int? ExamId { get; set; }
        public int? FinalPrice { get;set; }
        public bool IsActive { get; set; }
        public int? Discount { get; set; }
        public int? QuestionQuant { get; set; }

    }
}