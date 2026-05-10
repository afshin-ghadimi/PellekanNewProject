namespace IntelligenceProjectApi.ViewModel
{
    public class SSOAPIResult<T, E>
    {
        public E Status { get; set; }
        public string Message { get; set; }
        public List<string> Errors { get; set; }
        public T Data { get; set; }
        public SSOAPIResult()
        {
            Errors = new List<string>();
            Message = "";
        }
    }
}
