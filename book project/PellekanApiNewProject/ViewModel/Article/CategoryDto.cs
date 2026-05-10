namespace PellekanApiNewProject.ViewModel.Article;

public class CategoryDto
{
    public int Id { get; set; }
    public string Name { get; set; }
    public string Icon { get; set; }
    public string Banner { get; set; }
    public bool IsActive { get; set; }
    public int? ParentId { get; set; }
}
