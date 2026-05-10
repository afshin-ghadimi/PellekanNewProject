USE [PellekanNewProject]
GO
SET ANSI_NULLS ON
GO
SET QUOTED_IDENTIFIER ON
GO

ALTER PROCEDURE [dbo].[GetNorouzPellekanExamList] @USerid nvarchar(max), @Gradeid int
AS
BEGIN
    ;WITH PellekanTest AS (
        SELECT DISTINCT
            ta.userid,
            ta.TestId,
            COUNT(DISTINCT CASE WHEN answer = [key] THEN ta.id END) CorrectCount,
            COUNT(DISTINCT CASE WHEN answer <> [key] AND Answer <> 0 THEN ta.id END) WrongCount,
            COUNT(DISTINCT CASE WHEN answer = 0 THEN ta.id END) NoAnswerCount
        FROM PellekanNewProject.dbo.TestAnswerSheets ta
        INNER JOIN PellekanNewProject.dbo.questions q ON q.questionid = ta.QuestionId
        WHERE ta.userid = @Userid
        GROUP BY ta.userid, ta.TestId
    )

    SELECT DISTINCT
        bx.CourseIds AS CourseId,
        bx.CourseTitle,
        bx.PellekanExamId,
        bx.KonkourSelected AS TotalCount,
        ISNULL(pt.CorrectCount, 0) CorrectCount,
        ISNULL(pt.WrongCount, 0) WrongCount,
        ISNULL(pt.NoAnswerCount, 0) NoAnswerCount,
        bx.KonkourSelected,
        CONVERT(bit, CASE WHEN pt.testid IS NOT NULL THEN 1 ELSE 0 END) IsParticipated,
        bx.Subjects,
        e.Title ExamTitle
    FROM PellekanNewProject.dbo.KanoonBookExtraDates bx
    INNER JOIN exams e ON e.id = bx.PellekanExamId
    INNER JOIN PellekanNewProject.dbo.BookInfos b ON b.id = bx.bookinfoid
    LEFT JOIN PellekanNewProject.dbo.PishraftVideos pv ON pv.id = bx.VideoId
    LEFT JOIN PellekanTest pt ON pt.TestId = bx.PellekanExamId AND pt.UserId = @Userid
    WHERE b.GradeID = @gradeid
      AND bx.orderid <= 5
END
GO
