using System;
using System.Collections.Generic;

namespace PellekanApiNewProject.ViewModel.Article;

public class ArticleDetailDto
{
    public int Id { get; set; }
    public string Title { get; set; }
    public string Abstract { get; set; }
    public string Text { get; set; }
    public string Video { get; set; }
    public string Banner { get; set; }
    public string Writer { get; set; }
    public string? AuthorName { get; set; }
    public string Tag { get; set; }
    public string Keywords { get; set; }
    public DateTime DateTime { get; set; }
    public int LikeCount { get; set; }
    public int ViewCount { get; set; }
    public int? Status { get; set; }
    public CategoryDto? Category { get; set; }
    public List<TagDto> Tags { get; set; } = new();
    public List<ArticleAttachmentDto> Attachments { get; set; } = new();
    public ArticleSummaryDto? RelatedArticle { get; set; }
}
