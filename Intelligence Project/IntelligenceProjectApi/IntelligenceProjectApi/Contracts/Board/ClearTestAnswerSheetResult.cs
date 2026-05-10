namespace IntelligenceProjectApi.Contracts.Board;

public class ClearTestAnswerSheetResult
{
    public int TestId { get; set; }
    public int DeletedAnswerRows { get; set; }
    public int DeletedTranscriptRows { get; set; }
}
