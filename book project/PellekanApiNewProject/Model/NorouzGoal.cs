using PellekanApiNewProject.Model;

namespace PellekanApiNewProject.Model
{
    public class NorouzGoal
    {
        public int Id { get; set; }
        public int BookInfoId { get; set; }
        public int OrderId { get; set; }
        public int LevleId { get; set; }
        public string UserId { get; set; }
        public int Goal { get; set; }
        public DateTime EntryDate { get; set; }
        public virtual AspNetUser User { get; set; }
    }
}