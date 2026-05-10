namespace IntelligenceProjectApi.Model
{
    public class KanoonBookLog
    {
        public int Id { get; set; }
        public int BookInfoId { get; set; }
        public int OrderId { get; set; }
        public int LevelId { get; set; }
        public int RepeatNumber { get; set; }
        public string UserId { get; set; }

    }
}
