namespace IntelligenceProjectApi.ViewModel
{
    public class APIResult<T>
    {
        public int Status { get; set; }
        public string Message { get; set; }
        public List<string> Errors { get; set; }
        public T Data { get; set; }
        public APIResult()
        {
            Errors = new List<string>();
            Message = "";
        }
    }
}
