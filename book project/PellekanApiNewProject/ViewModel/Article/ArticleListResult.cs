using System.Collections.Generic;

namespace PellekanApiNewProject.ViewModel.Article;

public class ArticleListResult
{
    public int Page { get; set; }
    public int PageSize { get; set; }
    public int TotalCount { get; set; }
    public List<ArticleSummaryDto> Items { get; set; } = new();
}
