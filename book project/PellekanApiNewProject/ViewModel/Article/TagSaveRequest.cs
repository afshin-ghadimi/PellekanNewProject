using System.ComponentModel.DataAnnotations;

namespace PellekanApiNewProject.ViewModel.Article;

public class TagSaveRequest
{
    [Required(ErrorMessage = "پرکردن این فیلد الزامی است")]
    [StringLength(30, MinimumLength = 3, ErrorMessage = "طول متن مورد نیاز استاندارد نیست")]
    public string TagName { get; set; } = string.Empty;

    public bool IsActive { get; set; } = true;
}
