using System.Collections.Generic;
using System.Threading;
using System.Threading.Tasks;
using PellekanApiNewProject.Model;
using PellekanApiNewProject.ViewModel.Article;

namespace PellekanApiNewProject.Interfaces;

public interface IArticleRepository
{
    Task<List<Article>> SearchAsync(ArticleListQuery query, CancellationToken cancellationToken = default);
    Task<int> CountAsync(ArticleListQuery query, CancellationToken cancellationToken = default);
    Task<Article?> GetByIdAsync(int id, CancellationToken cancellationToken = default);
    Task<List<Category>> GetCategoriesAsync(CancellationToken cancellationToken = default);
    Task<List<Category>> GetCategoriesAsync(bool includeInactive, CancellationToken cancellationToken = default);
    Task<Category?> GetCategoryByIdAsync(int id, CancellationToken cancellationToken = default);
    Task<Category> CreateCategoryAsync(Category category, CancellationToken cancellationToken = default);
    Task<List<Tag>> GetTagsAsync(CancellationToken cancellationToken = default);
    Task<List<Tag>> GetTagsAsync(bool includeInactive, CancellationToken cancellationToken = default);
    Task<Tag?> GetTagByIdAsync(int id, CancellationToken cancellationToken = default);
    Task<Tag> CreateTagAsync(Tag tag, CancellationToken cancellationToken = default);
    Task<List<Tag>> GetTagsByIdsAsync(IEnumerable<int> tagIds, CancellationToken cancellationToken = default);
    Task<Article> CreateAsync(Article article, CancellationToken cancellationToken = default);
    void Remove(Article article);
    void ReplaceAttachments(Article article, IEnumerable<ArticleAttachment> attachments);
    Task SaveChangesAsync(CancellationToken cancellationToken = default);
}
