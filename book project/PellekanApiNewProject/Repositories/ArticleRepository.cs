using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using PellekanApiNewProject.Interfaces;
using PellekanApiNewProject.Model;
using PellekanApiNewProject.ViewModel.Article;

namespace PellekanApiNewProject.Repositories;

public class ArticleRepository : IArticleRepository
{
    private readonly PellekanDbContext _context;
    private readonly DbSet<Article> _articles;

    public ArticleRepository(PellekanDbContext context)
    {
        _context = context;
        _articles = context.Set<Article>();
    }

    public async Task<List<Article>> SearchAsync(
        ArticleListQuery query,
        CancellationToken cancellationToken = default)
    {
        var filtered = ApplyFilters(CreateBaseQuery(includeAttachments: false, includePrevious: false), query);
        return await filtered
            .OrderByDescending(a => a.DateTime)
            .Skip((query.Page - 1) * query.PageSize)
            .Take(query.PageSize)
            .AsNoTracking()
            .ToListAsync(cancellationToken);
    }

    public Task<int> CountAsync(ArticleListQuery query, CancellationToken cancellationToken = default)
    {
        var filtered = ApplyFilters(_articles, query);
        return filtered.CountAsync(cancellationToken);
    }

    public Task<Article?> GetByIdAsync(int id, CancellationToken cancellationToken = default)
    {
        var query = CreateBaseQuery(includeAttachments: true, includePrevious: true);
        return query.FirstOrDefaultAsync(article => article.Id == id, cancellationToken);
    }

    public Task<List<Category>> GetCategoriesAsync(CancellationToken cancellationToken = default)
        => GetCategoriesAsync(false, cancellationToken);

    public async Task<List<Category>> GetCategoriesAsync(bool includeInactive, CancellationToken cancellationToken = default)
    {
        var query = _context.Categoris
            .Include(c => c.Parent)
            .AsQueryable();

        if (!includeInactive)
        {
            query = query.Where(c => c.isActive);
        }

        return await query
            .OrderBy(c => c.Name)
            .AsNoTracking()
            .ToListAsync(cancellationToken);
    }

    public Task<Category?> GetCategoryByIdAsync(int id, CancellationToken cancellationToken = default)
    {
        return _context.Categoris
            .Include(c => c.Parent)
            .FirstOrDefaultAsync(category => category.Id == id, cancellationToken);
    }

    public async Task<Category> CreateCategoryAsync(Category category, CancellationToken cancellationToken = default)
    {
        await _context.Categoris.AddAsync(category, cancellationToken);
        return category;
    }

    public Task<List<Tag>> GetTagsAsync(CancellationToken cancellationToken = default)
        => GetTagsAsync(false, cancellationToken);

    public async Task<List<Tag>> GetTagsAsync(bool includeInactive, CancellationToken cancellationToken = default)
    {
        var query = _context.Tags.AsQueryable();

        if (!includeInactive)
        {
            query = query.Where(tag => tag.IsActive);
        }

        return await query
            .OrderBy(tag => tag.TagName)
            .AsNoTracking()
            .ToListAsync(cancellationToken);
    }

    public Task<Tag?> GetTagByIdAsync(int id, CancellationToken cancellationToken = default)
    {
        return _context.Tags.FirstOrDefaultAsync(tag => tag.Id == id, cancellationToken);
    }

    public async Task<Tag> CreateTagAsync(Tag tag, CancellationToken cancellationToken = default)
    {
        await _context.Tags.AddAsync(tag, cancellationToken);
        return tag;
    }

    public async Task<List<Tag>> GetTagsByIdsAsync(IEnumerable<int> tagIds, CancellationToken cancellationToken = default)
    {
        return await _context.Tags
            .Where(tag => tagIds.Contains(tag.Id) && tag.IsActive)
            .ToListAsync(cancellationToken);
    }

    public async Task<Article> CreateAsync(Article article, CancellationToken cancellationToken = default)
    {
        await _articles.AddAsync(article, cancellationToken);
        return article;
    }

    public void Remove(Article article)
    {
        _articles.Remove(article);
    }

    public void ReplaceAttachments(Article article, IEnumerable<ArticleAttachment> attachments)
    {
        var existing = article.Attachments ?? Enumerable.Empty<ArticleAttachment>();
        _context.ArticleAttachments.RemoveRange(existing);
        var list = attachments.ToList();
        foreach (var attachment in list)
        {
            attachment.Article = article;
        }
        article.Attachments = list;
    }

    public Task SaveChangesAsync(CancellationToken cancellationToken = default)
    {
        return _context.SaveChangesAsync(cancellationToken);
    }

    private IQueryable<Article> CreateBaseQuery(bool includeAttachments, bool includePrevious)
    {
        IQueryable<Article> query = _articles
            .Include(article => article.Category)
            .Include(article => article.Tags)
            .Include(article => article.User);

        if (includeAttachments)
        {
            query = query.Include(article => article.Attachments);
        }

        if (includePrevious)
        {
            query = query
                .Include(article => article.PreviousArticle)
                .ThenInclude(previous => previous.Category)
                .Include(article => article.PreviousArticle)
                .ThenInclude(previous => previous.Tags);
        }

        return query;
    }

    private static IQueryable<Article> ApplyFilters(IQueryable<Article> source, ArticleListQuery parameters)
    {
        var query = source;

        if (parameters.Status.HasValue)
        {
            query = query.Where(article => article.Status == parameters.Status.Value);
        }
        else
        {
            query = query.Where(article => article.Status == 1);
        }

        if (parameters.CategoryId.HasValue)
        {
            query = query.Where(article => article.CategoryId == parameters.CategoryId.Value);
        }

        var tagFilter = Normalize(parameters.TagName);
        if (!string.IsNullOrEmpty(tagFilter))
        {
            query = query.Where(article =>
                (!string.IsNullOrEmpty(article.Tag) && article.Tag.ToLowerInvariant().Contains(tagFilter)) ||
                article.Tags.Any(tag => tag.TagName.ToLowerInvariant().Contains(tagFilter)));
        }

        var writerFilter = Normalize(parameters.Writer);
        if (!string.IsNullOrEmpty(writerFilter))
        {
            query = query.Where(article =>
                (!string.IsNullOrEmpty(article.Writer) &&
                 article.Writer.ToLowerInvariant().Contains(writerFilter)) ||
                (article.User != null &&
                 (
                     (!string.IsNullOrEmpty(article.User.Name) &&
                      article.User.Name.ToLowerInvariant().Contains(writerFilter)) ||
                     (!string.IsNullOrEmpty(article.User.Family) &&
                      article.User.Family.ToLowerInvariant().Contains(writerFilter)) ||
                     (((article.User.Name ?? string.Empty) + " " + (article.User.Family ?? string.Empty))
                         .ToLowerInvariant()
                         .Contains(writerFilter))
                 )));
        }

        var searchValue = Normalize(parameters.Search);
        if (!string.IsNullOrEmpty(searchValue))
        {
            query = query.Where(article =>
                article.Title.ToLowerInvariant().Contains(searchValue) ||
                article.Abstract.ToLowerInvariant().Contains(searchValue) ||
                article.Text.ToLowerInvariant().Contains(searchValue));
        }

        return query;
    }

    private static string Normalize(string? value)
    {
        return string.IsNullOrWhiteSpace(value) ? string.Empty : value.Trim().ToLowerInvariant();
    }
}
