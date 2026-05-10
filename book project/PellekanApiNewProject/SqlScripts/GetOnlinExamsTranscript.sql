USE [PellekanNewProject]
GO
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

ALTER PROCEDURE [dbo].[GetOnlinExamsTranscript] @userid VARCHAR(MAX), @TestId INT
AS
BEGIN

SELECT DISTINCT
    eq.CourseIds CourseId,
    e.Title ExamTitle,
    (aa.totalQuestion) TotalCount,
    ta.CorrectCount + ta.ModifyCount CorrectCount,
    ta.WrongCount WrongCount,
    aa.totalQuestion - (ta.CorrectCount + ta.ModifyCount + ta.WrongCount) NoAnswerCount,
    ISNULL(ta.Rank, -1) Rank,
    ISNULL(ta.EntryDate, GETDATE()) TranscriptTime,
    eq.Subjects StrategicPlans,
    e.duration Duration,
    ISNULL(ta.level, -1) Level
FROM dbo.KanoonBookExtraDates eq
INNER JOIN dbo.Exams e ON e.Id = eq.PellekanExamId
INNER JOIN (
    SELECT ExamId, COUNT(*) totalQuestion
    FROM dbo.ExamQuestions
    WHERE ExamId = @TestId
    GROUP BY ExamId
) aa ON aa.ExamId = eq.PellekanExamId
INNER JOIN dbo.TestTranscripts ta ON eq.PellekanExamId = ta.TestId AND ta.UserId = @userid
INNER JOIN dbo.AspNetUsers a ON a.Id = ta.UserId
WHERE eq.PellekanExamId = @TestId

END
GO
