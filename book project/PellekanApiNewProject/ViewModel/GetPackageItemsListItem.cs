namespace PellekanApiNewProject.ViewModel;

public class GetPackageItemsListItem
{
    // For frontend selection, Id mirrors the PackageId that should be stored on OrderDetail.
    public int Id { get; set; }
    // PackageItems primary key (pit.Id) for debugging / precise selection when needed.
    public int PackageItemId { get; set; }
    public string? Name { get; set; }
    public string? Description { get; set; }
    public int ProductId { get; set; }
    public int GradeId { get; set; }
    public int? CourseId { get; set; }
    public int? ExamId { get; set; }
    public int? FinalPrice { get; set; }
    public bool IsActive { get; set; }
    public int? Discount { get; set; }
    public int? QuestionQuant { get; set; }
    public int? PackageId { get; set; }

    public string? Title { get; set; }
    public string? PackageDesc { get; set; }
    public bool IsBuy { get; set; }
}
