using System;

namespace PellekanApiNewProject.ViewModel.Article;

public class ArticleListQuery
{
    private int _page = 1;
    private int _pageSize = 10;

    public int Page
    {
        get => _page;
        set => _page = value < 1 ? 1 : value;
    }

    public int PageSize
    {
        get => _pageSize;
        set => _pageSize = value < 1 ? 10 : Math.Min(50, value);
    }

    public int? CategoryId { get; set; }
    public string? Search { get; set; }
    public string? TagName { get; set; }
    public string? Writer { get; set; }
    public int? Status { get; set; }
}
