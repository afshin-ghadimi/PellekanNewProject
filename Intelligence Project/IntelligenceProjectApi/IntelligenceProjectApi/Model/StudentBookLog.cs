namespace IntelligenceProjectApi.Model
{
    public class StudentBookLog
    {
        public int Id { get; set; }
        public string UserId { get; set; }
        public BookInfo BookInfo { get; set; }
        public int BookInfoId { get; set; }
        public int OrderId { get; set; }
        public int LevelId { get; set; }
        public int RepeatNumber { get; set; }
        public DateTime EntryDate { get; set; }
    }
}