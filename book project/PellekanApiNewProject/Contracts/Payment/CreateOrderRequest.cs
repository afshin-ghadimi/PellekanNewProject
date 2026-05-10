namespace PellekanApiNewProject.Contracts.Payment;

public class CreateOrderRequest
{
    public int GradeId { get; set; }
    public int CourseId { get; set; }
    public int ExamId { get; set; }

    // Mirrors GetPackageItemsListItem.Id (PackageId to store on OrderDetail).
    public int PackageId { get; set; }

    // Optional: if provided, we can pick the exact PackageItems row.
    public int? PackageItemId { get; set; }
}

