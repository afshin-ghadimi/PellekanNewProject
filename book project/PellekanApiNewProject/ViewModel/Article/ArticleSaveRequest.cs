using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;

namespace PellekanApiNewProject.ViewModel.Article;

public class ArticleSaveRequest
{
    [Required(ErrorMessage = "پرکردن این فیلد الزامی است")]
    [StringLength(200, MinimumLength = 10, ErrorMessage = "طول متن استاندارد نیست")]
    public string Title { get; set; }

    [Required(ErrorMessage = "پرکردن این فیلد الزامی است")]
    [StringLength(2000, MinimumLength = 10, ErrorMessage = "طول متن استاندارد نیست")]
    public string Abstract { get; set; }

    [Required(ErrorMessage = "پرکردن این فیلد الزامی است")]
    [StringLength(200000, MinimumLength = 10, ErrorMessage = "طول متن استاندارد نیست")]
    public string Text { get; set; }

    [Required(ErrorMessage = "پرکردن این فیلد الزامی است")]
    public string Video { get; set; }

    [Required(ErrorMessage = "پرکردن این فیلد الزامی است")]
    public string Banner { get; set; }

    [Required(ErrorMessage = "پرکردن این فیلد الزامی است")]
    [StringLength(20, MinimumLength = 5, ErrorMessage = "طول متن استاندارد نیست")]
    public string Writer { get; set; }

    [Required(ErrorMessage = "پرکردن این فیلد الزامی است")]
    public string Tag { get; set; }

    [Required(ErrorMessage = "پرکردن این فیلد الزامی است")]
    public string Keywords { get; set; }

    [Range(1, int.MaxValue, ErrorMessage = "دسته‌بندی معتبر نیست")]
    public int CategoryId { get; set; }

    public int? Status { get; set; }
    public int? PreviousArticleId { get; set; }
    public List<int>? TagIds { get; set; }
    public List<ArticleAttachmentRequest>? Attachments { get; set; }
}

public class ArticleAttachmentRequest
{
    [Required(ErrorMessage = "پرکردن این فیلد الزامی است")]
    public string Title { get; set; }

    [Required(ErrorMessage = "پرکردن این فیلد الزامی است")]
    public string FileName { get; set; }
}
