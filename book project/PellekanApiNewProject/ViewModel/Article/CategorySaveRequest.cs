using System.ComponentModel.DataAnnotations;

namespace PellekanApiNewProject.ViewModel.Article;

public class CategorySaveRequest
{
    [Required(ErrorMessage = "پرکردن این فیلد الزامی است")]
    [StringLength(50, MinimumLength = 3, ErrorMessage = "طول متن مورد نیاز استاندارد نیست")]
    public string Name { get; set; } = string.Empty;

    public string Icon { get; set; } = string.Empty;
    public string Banner { get; set; } = string.Empty;
    public bool IsActive { get; set; } = true;
    public int? ParentId { get; set; }
}
