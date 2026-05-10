using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using PellekanApiNewProject.Interfaces;
using PellekanApiNewProject.Model;
using PellekanApiNewProject.ViewModel.Article;

namespace PellekanApiNewProject.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ArticleController : ControllerBase
{
    private readonly IArticleRepository _articleRepository;
    private readonly IWebHostEnvironment _webHostEnvironment;

    private const string ArticleImageFolder = "uploaded/article";
    private const string ArticleImageUrlPrefix = "/" + ArticleImageFolder;

    public ArticleController(IArticleRepository articleRepository, IWebHostEnvironment webHostEnvironment)
    {
        _articleRepository = articleRepository;
        _webHostEnvironment = webHostEnvironment;
    }

    [HttpGet]
    public async Task<ActionResult<ArticleListResult>> Get([
        FromQuery] ArticleListQuery query,
        CancellationToken cancellationToken)
    {
        var articles = await _articleRepository.SearchAsync(query, cancellationToken);
        var totalCount = await _articleRepository.CountAsync(query, cancellationToken);

        return Ok(new ArticleListResult
        {
            Page = query.Page,
            PageSize = query.PageSize,
            TotalCount = totalCount,
            Items = articles.Select(MapSummary).ToList()
        });
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<ArticleDetailDto>> GetById(int id, CancellationToken cancellationToken)
    {
        var article = await _articleRepository.GetByIdAsync(id, cancellationToken);
        if (article == null || article.Status != 1)
        {
            return NotFound();
        }

        article.ViewCount++;
        await _articleRepository.SaveChangesAsync(cancellationToken);

        return Ok(MapDetail(article));
    }

    [HttpGet("categories")]
    public async Task<ActionResult<List<CategoryDto>>> GetCategories(
        CancellationToken cancellationToken,
        [FromQuery] bool includeInactive = false)
    {
        var categories = await _articleRepository.GetCategoriesAsync(includeInactive, cancellationToken);
        return Ok(categories.Select(MapCategory).ToList());
    }

    [HttpGet("tags")]
    public async Task<ActionResult<List<TagDto>>> GetTags(
        CancellationToken cancellationToken,
        [FromQuery] bool includeInactive = false)
    {
        var tags = await _articleRepository.GetTagsAsync(includeInactive, cancellationToken);
        return Ok(tags.Select(MapTag).ToList());
    }

    [Authorize]
    [HttpPost("categories")]
    public async Task<ActionResult<CategoryDto>> CreateCategory(
        [FromBody] CategorySaveRequest request,
        CancellationToken cancellationToken)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        if (request.ParentId.HasValue)
        {
            var parent = await _articleRepository.GetCategoryByIdAsync(request.ParentId.Value, cancellationToken);
            if (parent == null)
            {
                ModelState.AddModelError(nameof(request.ParentId), "دسته‌بندی انتخاب شده وجود ندارد.");
                return BadRequest(ModelState);
            }
        }

        var category = new Category();
        ApplyCategoryRequest(category, request);
        await _articleRepository.CreateCategoryAsync(category, cancellationToken);
        await _articleRepository.SaveChangesAsync(cancellationToken);

        return CreatedAtAction(nameof(GetCategories), new { includeInactive = true }, MapCategory(category));
    }

    [Authorize]
    [HttpPut("categories/{id:int}")]
    public async Task<ActionResult<CategoryDto>> UpdateCategory(
        int id,
        [FromBody] CategorySaveRequest request,
        CancellationToken cancellationToken)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        if (request.ParentId.HasValue && request.ParentId.Value == id)
        {
            ModelState.AddModelError(nameof(request.ParentId), "دسته‌بندی نمی‌تواند خودش را به‌عنوان سرگروه انتخاب کند.");
            return BadRequest(ModelState);
        }

        if (request.ParentId.HasValue)
        {
            var parent = await _articleRepository.GetCategoryByIdAsync(request.ParentId.Value, cancellationToken);
            if (parent == null)
            {
                ModelState.AddModelError(nameof(request.ParentId), "دسته‌بندی انتخاب شده وجود ندارد.");
                return BadRequest(ModelState);
            }
        }

        var category = await _articleRepository.GetCategoryByIdAsync(id, cancellationToken);
        if (category == null)
        {
            return NotFound();
        }

        ApplyCategoryRequest(category, request);
        await _articleRepository.SaveChangesAsync(cancellationToken);

        return Ok(MapCategory(category));
    }

    [Authorize]
    [HttpDelete("categories/{id:int}")]
    public async Task<IActionResult> DeleteCategory(int id, CancellationToken cancellationToken)
    {
        var category = await _articleRepository.GetCategoryByIdAsync(id, cancellationToken);
        if (category == null)
        {
            return NotFound();
        }

        category.isActive = false;
        await _articleRepository.SaveChangesAsync(cancellationToken);

        return NoContent();
    }

    [Authorize]
    [HttpPost("tags")]
    public async Task<ActionResult<TagDto>> CreateTag(
        [FromBody] TagSaveRequest request,
        CancellationToken cancellationToken)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        var tag = new Tag
        {
            TagName = NormalizeValue(request.TagName),
            IsActive = request.IsActive
        };

        await _articleRepository.CreateTagAsync(tag, cancellationToken);
        await _articleRepository.SaveChangesAsync(cancellationToken);

        return CreatedAtAction(nameof(GetTags), new { includeInactive = true }, MapTag(tag));
    }

    [Authorize]
    [HttpPut("tags/{id:int}")]
    public async Task<ActionResult<TagDto>> UpdateTag(
        int id,
        [FromBody] TagSaveRequest request,
        CancellationToken cancellationToken)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        var tag = await _articleRepository.GetTagByIdAsync(id, cancellationToken);
        if (tag == null)
        {
            return NotFound();
        }

        tag.TagName = NormalizeValue(request.TagName);
        tag.IsActive = request.IsActive;

        await _articleRepository.SaveChangesAsync(cancellationToken);

        return Ok(MapTag(tag));
    }

    [Authorize]
    [HttpDelete("tags/{id:int}")]
    public async Task<IActionResult> DeleteTag(int id, CancellationToken cancellationToken)
    {
        var tag = await _articleRepository.GetTagByIdAsync(id, cancellationToken);
        if (tag == null)
        {
            return NotFound();
        }

        tag.IsActive = false;
        await _articleRepository.SaveChangesAsync(cancellationToken);

        return NoContent();
    }

    [Authorize]
    [HttpPost]
    public async Task<ActionResult<ArticleDetailDto>> Create([
        FromBody] ArticleSaveRequest request,
        CancellationToken cancellationToken)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        var article = new Article();
        await PrepareArticleAsync(article, request, cancellationToken, isNew: true);
        await _articleRepository.CreateAsync(article, cancellationToken);
        await _articleRepository.SaveChangesAsync(cancellationToken);

        var created = await _articleRepository.GetByIdAsync(article.Id, cancellationToken) ?? article;
        return CreatedAtAction(nameof(GetById), new { id = article.Id }, MapDetail(created));
    }

    [Authorize]
    [HttpPut("{id:int}")]
    public async Task<ActionResult<ArticleDetailDto>> Update(
        int id,
        [FromBody] ArticleSaveRequest request,
        CancellationToken cancellationToken)
    {
        if (!ModelState.IsValid)
        {
            return BadRequest(ModelState);
        }

        var article = await _articleRepository.GetByIdAsync(id, cancellationToken);
        if (article == null)
        {
            return NotFound();
        }

        await PrepareArticleAsync(article, request, cancellationToken, isNew: false);
        await _articleRepository.SaveChangesAsync(cancellationToken);

        var updated = await _articleRepository.GetByIdAsync(id, cancellationToken) ?? article;
        return Ok(MapDetail(updated));
    }

    [Authorize]
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id, CancellationToken cancellationToken)
    {
        var article = await _articleRepository.GetByIdAsync(id, cancellationToken);
        if (article == null)
        {
            return NotFound();
        }

        _articleRepository.Remove(article);
        await _articleRepository.SaveChangesAsync(cancellationToken);
        return NoContent();
    }

    private static ArticleSummaryDto MapSummary(Article article)
    {
        return new ArticleSummaryDto
        {
            Id = article.Id,
            Title = article.Title,
            Abstract = article.Abstract,
            Banner = article.Banner,
            Writer = article.Writer,
            AuthorName = GetAuthorName(article),
            Tag = article.Tag ?? string.Empty,
            Keywords = article.Keywords ?? string.Empty,
            DateTime = article.DateTime,
            LikeCount = article.LikeCount,
            ViewCount = article.ViewCount,
            Status = article.Status,
            Category = article.Category == null ? null : MapCategory(article.Category),
            Tags = article.Tags?.Where(tag => tag.IsActive).Select(MapTag).ToList()
                  ?? new List<TagDto>()
        };
    }

    private static ArticleDetailDto MapDetail(Article article)
    {
        return new ArticleDetailDto
        {
            Id = article.Id,
            Title = article.Title,
            Abstract = article.Abstract,
            Text = article.Text,
            Video = article.Video,
            Banner = article.Banner,
            Writer = article.Writer,
            AuthorName = GetAuthorName(article),
            Tag = article.Tag ?? string.Empty,
            Keywords = article.Keywords ?? string.Empty,
            DateTime = article.DateTime,
            LikeCount = article.LikeCount,
            ViewCount = article.ViewCount,
            Category = article.Category == null ? null : MapCategory(article.Category),
            Tags = article.Tags?.Where(tag => tag.IsActive).Select(MapTag).ToList()
                  ?? new List<TagDto>(),
            Attachments = article.Attachments?.Select(MapAttachment).ToList()
                          ?? new List<ArticleAttachmentDto>(),
            RelatedArticle = article.PreviousArticle == null ? null : MapSummary(article.PreviousArticle),
            Status = article.Status
        };
    }

    private static string? GetAuthorName(Article article)
    {
        if (article.User is { } user && !string.IsNullOrWhiteSpace(user.Name))
        {
            var family = string.IsNullOrWhiteSpace(user.Family) ? string.Empty : $" {user.Family.Trim()}";
            return $"{user.Name.Trim()}{family}".Trim();
        }

        return string.IsNullOrWhiteSpace(article.Writer) ? null : article.Writer.Trim();
    }

    private static CategoryDto MapCategory(Category category)
    {
        return new CategoryDto
        {
            Id = category.Id,
            Name = category.Name,
            Icon = category.Icon,
            Banner = category.Banner,
            IsActive = category.isActive,
            ParentId = category.CategoryId
        };
    }

    private static TagDto MapTag(Tag tag)
    {
        return new TagDto
        {
            Id = tag.Id,
            TagName = tag.TagName,
            IsActive = tag.IsActive
        };
    }

    private static ArticleAttachmentDto MapAttachment(ArticleAttachment attachment)
    {
        return new ArticleAttachmentDto
        {
            Id = attachment.Id,
            Title = attachment.Title,
            FileName = attachment.FileName
        };
    }

    private static void ApplyCategoryRequest(Category category, CategorySaveRequest request)
    {
        category.Name = NormalizeValue(request.Name);
        category.Icon = NormalizeValue(request.Icon);
        category.Banner = NormalizeValue(request.Banner);
        category.isActive = request.IsActive;
        category.CategoryId = request.ParentId;
    }

    private async Task PrepareArticleAsync(
        Article article,
        ArticleSaveRequest request,
        CancellationToken cancellationToken,
        bool isNew)
    {
        article.Title = NormalizeValue(request.Title);
        article.Abstract = NormalizeValue(request.Abstract);
        article.Text = NormalizeValue(request.Text);
        article.Video = NormalizeValue(request.Video);
        article.Banner = NormalizeValue(request.Banner);
        article.Writer = NormalizeValue(request.Writer);
        article.Tag = NormalizeValue(request.Tag);
        article.Keywords = NormalizeValue(request.Keywords);
        article.CategoryId = request.CategoryId;
        article.ArticleId = request.PreviousArticleId;
        article.Status = request.Status ?? (isNew ? 1 : article.Status);

        if (isNew)
        {
            article.DateTime = DateTime.UtcNow;
            article.LikeCount = 0;
            article.ViewCount = 0;
        }

        if (request.TagIds != null)
        {
            article.Tags = await _articleRepository.GetTagsByIdsAsync(request.TagIds, cancellationToken);
        }

        if (request.Attachments != null)
        {
            _articleRepository.ReplaceAttachments(article, BuildAttachments(article, request.Attachments));
        }
    }

    private static List<ArticleAttachment> BuildAttachments(
        Article article,
        IEnumerable<ArticleAttachmentRequest> attachments)
    {
        return attachments.Select(a => new ArticleAttachment
        {
            Title = NormalizeValue(a.Title),
            FileName = NormalizeValue(a.FileName),
            Article = article
        }).ToList();
    }

    private static string NormalizeValue(string value) => value?.Trim() ?? string.Empty;

    [Authorize]
    [RequestSizeLimit(25 * 1024 * 1024)] // limit upload to ~25 MB
    [HttpPost("upload-image")]
    public async Task<ActionResult> UploadImage(IFormFile file, CancellationToken cancellationToken)
    {
        if (file == null || file.Length == 0)
        {
            return BadRequest("فایل تصویری ارسال نشده است.");
        }

        var webRoot = GetWebRootPath();
        var uploadFolderPath = Path.Combine(new[] { webRoot }.Concat(ArticleImageFolder.Split('/', StringSplitOptions.RemoveEmptyEntries)).ToArray());
        Directory.CreateDirectory(uploadFolderPath);

        var extension = Path.GetExtension(file.FileName);
        if (string.IsNullOrEmpty(extension))
        {
            extension = ".jpg";
        }

        var fileName = $"{Guid.NewGuid():N}{extension}";
        var destination = Path.Combine(uploadFolderPath, fileName);

        await using var stream = new FileStream(destination, FileMode.Create);
        await file.CopyToAsync(stream, cancellationToken);

        var location = $"{ArticleImageUrlPrefix}/{fileName}";
        return Ok(new { location });
    }

    private string GetWebRootPath()
    {
        if (!string.IsNullOrWhiteSpace(_webHostEnvironment.WebRootPath))
        {
            return _webHostEnvironment.WebRootPath;
        }

        var fallback = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot");
        Directory.CreateDirectory(fallback);
        return fallback;
    }
}
