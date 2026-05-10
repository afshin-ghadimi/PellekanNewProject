using System.Data;
using IntelligenceProjectApi.Contracts.Board;
using IntelligenceProjectApi.Interfaces;
using IntelligenceProjectApi.Model;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;

namespace IntelligenceProjectApi.Repositories;

public class BoardRepository : IBoardRepository
{
    private readonly IntelligenceProjectDbContext _context;

    public BoardRepository(IntelligenceProjectDbContext context)
    {
        _context = context;
    }

    public async Task<List<BoardExamListItem>> GetBoardExamListAsync(
        string userId,
        int gradeId,
        CancellationToken cancellationToken = default)
    {
        var items = new List<BoardExamListItem>();
        var connectionString = _context.Database.GetDbConnection().ConnectionString;

        await using var connection = new SqlConnection(connectionString);
        await using var command = new SqlCommand("[dbo].[GetBoardExamList]", connection)
        {
            CommandType = CommandType.StoredProcedure
        };

        command.Parameters.Add(new SqlParameter("@USerid", SqlDbType.NVarChar, -1) { Value = userId });
        command.Parameters.Add(new SqlParameter("@Gradeid", SqlDbType.Int) { Value = gradeId });

        await connection.OpenAsync(cancellationToken);
        await using var reader = await command.ExecuteReaderAsync(CommandBehavior.CloseConnection, cancellationToken);

        while (await reader.ReadAsync(cancellationToken))
        {
            items.Add(new BoardExamListItem
            {
                JWeekDay = ReadString(reader, "JWeekDay"),
                JalaliDate = ReadString(reader, "JalaliDate"),
                ExamId = ReadInt(reader, "ExamId") ?? 0,
                ExamTitle = ReadString(reader, "ExamTitle"),
                QuestionCount = ReadInt(reader, "QuestionCount") ?? 0,
                Description = ReadString(reader, "Description"),
                CorrectCount = ReadInt(reader, "CorrectCount") ?? 0,
                WrongCount = ReadInt(reader, "WrongCount") ?? 0,
                NoAnswerCount = ReadInt(reader, "NoAnswerCount") ?? 0,
                Level = ReadInt(reader, "Level"),
                Rank = ReadInt(reader, "Rank"),
                IsParticipated = ReadBool(reader, "IsParticipated") ?? false,
                ExamType = ReadInt(reader, "ExamType") ?? 0,
                ExamTypeTitle = ReadString(reader, "ExamTypeTitle")
            });
        }

        return items;
    }

    public async Task<CorrectCountSummary> GetCorrectCountAsync(
        string userId,
        int gradeId,
        CancellationToken cancellationToken = default)
    {
        var connectionString = _context.Database.GetDbConnection().ConnectionString;

        await using var connection = new SqlConnection(connectionString);
        await using var command = new SqlCommand("[dbo].[GetCorrectCount]", connection)
        {
            CommandType = CommandType.StoredProcedure
        };

        command.Parameters.Add(new SqlParameter("@USerid", SqlDbType.NVarChar, -1) { Value = userId });
        command.Parameters.Add(new SqlParameter("@Gradeid", SqlDbType.Int) { Value = gradeId });

        await connection.OpenAsync(cancellationToken);
        await using var reader = await command.ExecuteReaderAsync(CommandBehavior.CloseConnection, cancellationToken);

        if (!await reader.ReadAsync(cancellationToken))
        {
            return new CorrectCountSummary();
        }

        return new CorrectCountSummary
        {
            LastWeekCorrectCount = ReadInt(reader, "LastWeekCorrectCount") ?? 0,
            TotalCorrectCount = ReadInt(reader, "TotalCorrectCount") ?? 0,
            CurrentWeekCorrectCount = ReadInt(reader, "CurrentWeekCorrectCount") ?? 0,
            ActiveDaysCount = ReadInt(reader, "ActiveDaysCount") ?? 0
        };
    }

    public async Task<List<BoardExamListItem>> GetMonthlyExamsHistoryAsync(
        string userId,
        int gradeId,
        CancellationToken cancellationToken = default)
    {
        var items = new List<BoardExamListItem>();
        var connectionString = _context.Database.GetDbConnection().ConnectionString;

        await using var connection = new SqlConnection(connectionString);
        await using var command = new SqlCommand("[dbo].[GetMonthlyExamsHistory]", connection)
        {
            CommandType = CommandType.StoredProcedure
        };

        command.Parameters.Add(new SqlParameter("@USerid", SqlDbType.NVarChar, -1) { Value = userId });
        command.Parameters.Add(new SqlParameter("@Gradeid", SqlDbType.Int) { Value = gradeId });

        await connection.OpenAsync(cancellationToken);
        await using var reader = await command.ExecuteReaderAsync(CommandBehavior.CloseConnection, cancellationToken);

        while (await reader.ReadAsync(cancellationToken))
        {
            items.Add(new BoardExamListItem
            {
                JWeekDay = ReadString(reader, "JWeekDay"),
                JalaliDate = ReadString(reader, "JalaliDate"),
                ExamId = ReadInt(reader, "ExamId") ?? 0,
                ExamTitle = ReadString(reader, "ExamTitle"),
                QuestionCount = ReadInt(reader, "QuestionCount") ?? 0,
                Description = ReadString(reader, "Description"),
                CorrectCount = ReadInt(reader, "CorrectCount") ?? 0,
                WrongCount = ReadInt(reader, "WrongCount") ?? 0,
                NoAnswerCount = ReadInt(reader, "NoAnswerCount") ?? 0,
                Level = ReadInt(reader, "Level"),
                Rank = ReadInt(reader, "Rank"),
                IsParticipated = ReadBool(reader, "IsParticipated") ?? false,
                ExamType = 3,
                ExamTypeTitle = "مرور ماهانه"
            });
        }

        return items;
    }

    public async Task<List<BoardExamListItem>> GetWeeklyExamsHistoryAsync(
        string userId,
        int gradeId,
        CancellationToken cancellationToken = default)
    {
        var items = new List<BoardExamListItem>();
        var connectionString = _context.Database.GetDbConnection().ConnectionString;

        await using var connection = new SqlConnection(connectionString);
        await using var command = new SqlCommand("[dbo].[GetWeeklyExamsHistory]", connection)
        {
            CommandType = CommandType.StoredProcedure
        };

        command.Parameters.Add(new SqlParameter("@USerid", SqlDbType.NVarChar, -1) { Value = userId });
        command.Parameters.Add(new SqlParameter("@Gradeid", SqlDbType.Int) { Value = gradeId });

        await connection.OpenAsync(cancellationToken);
        await using var reader = await command.ExecuteReaderAsync(CommandBehavior.CloseConnection, cancellationToken);

        while (await reader.ReadAsync(cancellationToken))
        {
            items.Add(new BoardExamListItem
            {
                JWeekDay = ReadString(reader, "JWeekDay"),
                JalaliDate = ReadString(reader, "JalaliDate"),
                ExamId = ReadInt(reader, "ExamId") ?? 0,
                ExamTitle = ReadString(reader, "ExamTitle"),
                QuestionCount = ReadInt(reader, "QuestionCount") ?? 0,
                Description = ReadString(reader, "Description"),
                CorrectCount = ReadInt(reader, "CorrectCount") ?? 0,
                WrongCount = ReadInt(reader, "WrongCount") ?? 0,
                NoAnswerCount = ReadInt(reader, "NoAnswerCount") ?? 0,
                Level = ReadInt(reader, "Level"),
                Rank = ReadInt(reader, "Rank"),
                IsParticipated = ReadBool(reader, "IsParticipated") ?? false,
                ExamType = 2,
                ExamTypeTitle = "هفتگی"
            });
        }

        return items;
    }

    public async Task<MonthlyExamsReport> GetMonthlyExamsReportAsync(
        string userId,
        int gradeId,
        CancellationToken cancellationToken = default)
    {
        var connectionString = _context.Database.GetDbConnection().ConnectionString;

        await using var connection = new SqlConnection(connectionString);
        await using var command = new SqlCommand("[dbo].[GetMonthlyExamsReport]", connection)
        {
            CommandType = CommandType.StoredProcedure
        };

        command.Parameters.Add(new SqlParameter("@USerid", SqlDbType.NVarChar, -1) { Value = userId });
        command.Parameters.Add(new SqlParameter("@Gradeid", SqlDbType.Int) { Value = gradeId });

        await connection.OpenAsync(cancellationToken);
        await using var reader = await command.ExecuteReaderAsync(CommandBehavior.CloseConnection, cancellationToken);

        if (!await reader.ReadAsync(cancellationToken))
        {
            return new MonthlyExamsReport();
        }

        return new MonthlyExamsReport
        {
            DateTitle = ReadString(reader, "DateTitle"),
            ExamId = ReadInt(reader, "ExamId") ?? 0,
            PassedExams = ReadInt(reader, "PassedExams") ?? 0
        };
    }

    public async Task<WeeklyExamsReport> GetWeeklyExamsReportAsync(
        string userId,
        int gradeId,
        CancellationToken cancellationToken = default)
    {
        var connectionString = _context.Database.GetDbConnection().ConnectionString;

        await using var connection = new SqlConnection(connectionString);
        await using var command = new SqlCommand("[dbo].[GetWeeklyExamsReport]", connection)
        {
            CommandType = CommandType.StoredProcedure
        };

        command.Parameters.Add(new SqlParameter("@USerid", SqlDbType.NVarChar, -1) { Value = userId });
        command.Parameters.Add(new SqlParameter("@Gradeid", SqlDbType.Int) { Value = gradeId });

        await connection.OpenAsync(cancellationToken);
        await using var reader = await command.ExecuteReaderAsync(CommandBehavior.CloseConnection, cancellationToken);

        if (!await reader.ReadAsync(cancellationToken))
        {
            return new WeeklyExamsReport();
        }

        return new WeeklyExamsReport
        {
            DateTitle = ReadString(reader, "DateTitle"),
            ExamId = ReadInt(reader, "ExamId") ?? 0,
            PassedExams = ReadInt(reader, "PassedExams") ?? 0
        };
    }

    public async Task<List<OnlineExamTranscriptItem>> GetOnlineExamsTranscriptAsync(
        string userId,
        int testId,
        CancellationToken cancellationToken = default)
    {
        var items = new List<OnlineExamTranscriptItem>();
        var connectionString = _context.Database.GetDbConnection().ConnectionString;

        await using var connection = new SqlConnection(connectionString);
        await using var command = new SqlCommand("[dbo].[GetOnlinExamsTranscript]", connection)
        {
            CommandType = CommandType.StoredProcedure
        };

        command.Parameters.Add(new SqlParameter("@userid", SqlDbType.VarChar, -1) { Value = userId });
        command.Parameters.Add(new SqlParameter("@TestId", SqlDbType.Int) { Value = testId });

        await connection.OpenAsync(cancellationToken);
        await using var reader = await command.ExecuteReaderAsync(CommandBehavior.CloseConnection, cancellationToken);

        while (await reader.ReadAsync(cancellationToken))
        {
            items.Add(new OnlineExamTranscriptItem
            {
                CourseId = ReadInt(reader, "CourseId") ?? 0,
                ExamTitle = ReadString(reader, "ExamTitle"),
                TotalCount = ReadInt(reader, "TotalCount") ?? 0,
                CorrectCount = ReadInt(reader, "CorrectCount") ?? 0,
                WrongCount = ReadInt(reader, "WrongCount") ?? 0,
                NoAnswerCount = ReadInt(reader, "NoAnswerCount") ?? 0,
                Rank = ReadInt(reader, "Rank") ?? -1,
                TranscriptTime = ReadDateTime(reader, "TranscriptTime") ?? DateTime.UtcNow,
                StrategicPlans = ReadString(reader, "StrategicPlans"),
                Duration = ReadInt(reader, "Duration"),
                Level = ReadInt(reader, "Level") ?? -1
            });
        }

        return items;
    }

    public async Task<List<ReviewedQuestionItem>> GetReviewedQuestionListAsync(
        string userId,
        int gradeId,
        int courseId,
        int subjectId,
        CancellationToken cancellationToken = default)
    {
        var items = new List<ReviewedQuestionItem>();
        var connectionString = _context.Database.GetDbConnection().ConnectionString;

        await using var connection = new SqlConnection(connectionString);
        await using var command = new SqlCommand("[dbo].[GetRevieddQuestionList]", connection)
        {
            CommandType = CommandType.StoredProcedure
        };

        command.Parameters.Add(new SqlParameter("@USerid", SqlDbType.NVarChar, -1) { Value = userId });
        command.Parameters.Add(new SqlParameter("@Gradeid", SqlDbType.Int) { Value = gradeId });
        command.Parameters.Add(new SqlParameter("@CourseId", SqlDbType.Int) { Value = courseId });
        command.Parameters.Add(new SqlParameter("@SubjectId", SqlDbType.Int) { Value = subjectId });

        await connection.OpenAsync(cancellationToken);
        await using var reader = await command.ExecuteReaderAsync(CommandBehavior.CloseConnection, cancellationToken);

        while (await reader.ReadAsync(cancellationToken))
        {
            items.Add(new ReviewedQuestionItem
            {
                CourseId = ReadInt(reader, "CourseId") ?? 0,
                CourseTitle = ReadString(reader, "CourseTitle"),
                SubjectId = ReadInt(reader, "SubjectId") ?? 0,
                SubjectTitle = ReadString(reader, "SubjectTitle"),
                Id = ReadInt(reader, "Id") ?? 0,
                QuestionId = ReadInt(reader, "QuestionId") ?? 0,
                CrsId = ReadInt(reader, "CrsId") ?? 0,
                Objid = ReadInt(reader, "Objid") ?? 0,
                QuestionBody = ReadString(reader, "QuestionBody"),
                Choice1 = ReadString(reader, "Choice1"),
                Choice2 = ReadString(reader, "Choice2"),
                Choice3 = ReadString(reader, "Choice3"),
                Choice4 = ReadString(reader, "Choice4"),
                AnswerBody = ReadString(reader, "AnswerBody"),
                IsHtml = ReadBool(reader, "IsHtml"),
                RenderType = ReadInt(reader, "RenderType"),
                Questionpic = ReadString(reader, "Questionpic"),
                AnswerPic = ReadString(reader, "AnswerPic"),
                IsRtl = ReadBool(reader, "IsRtl"),
                QuestionStatuse = ReadString(reader, "QuestionStatuse")
            });
        }

        return items;
    }

    public async Task<List<ReviewedReportItem>> GetReviewedReportAsync(
        string userId,
        int gradeId,
        CancellationToken cancellationToken = default)
    {
        var items = new List<ReviewedReportItem>();
        var connectionString = _context.Database.GetDbConnection().ConnectionString;

        await using var connection = new SqlConnection(connectionString);
        await using var command = new SqlCommand("[dbo].[GetReviewedReport]", connection)
        {
            CommandType = CommandType.StoredProcedure
        };

        command.Parameters.Add(new SqlParameter("@USerid", SqlDbType.NVarChar, -1) { Value = userId });
        command.Parameters.Add(new SqlParameter("@Gradeid", SqlDbType.Int) { Value = gradeId });

        await connection.OpenAsync(cancellationToken);
        await using var reader = await command.ExecuteReaderAsync(CommandBehavior.CloseConnection, cancellationToken);

        while (await reader.ReadAsync(cancellationToken))
        {
            items.Add(new ReviewedReportItem
            {
                CourseId = ReadInt(reader, "CourseId") ?? 0,
                CourseTitle = ReadString(reader, "CourseTitle"),
                SubjectId = ReadInt(reader, "SubjectId") ?? 0,
                SubjectTitle = ReadString(reader, "SubjectTitle"),
                CorrectCount = ReadInt(reader, "CorrectCount") ?? 0,
                WrongCount = ReadInt(reader, "WrongCount") ?? 0,
                NoAnswerCount = ReadInt(reader, "NoAnswerCount") ?? 0
            });
        }

        return items;
    }

    public async Task<List<SubjectQuestionItem>> GetSubjectQuestionListAsync(
        string userId,
        int gradeId,
        int courseId,
        int subjectId,
        int type,
        int isReviewed,
        CancellationToken cancellationToken = default)
    {
        var items = new List<SubjectQuestionItem>();
        var connectionString = _context.Database.GetDbConnection().ConnectionString;

        await using var connection = new SqlConnection(connectionString);
        await using var command = new SqlCommand("[dbo].[GetSubjectQuestionList]", connection)
        {
            CommandType = CommandType.StoredProcedure
        };

        command.Parameters.Add(new SqlParameter("@USerid", SqlDbType.NVarChar, -1) { Value = userId });
        command.Parameters.Add(new SqlParameter("@Gradeid", SqlDbType.Int) { Value = gradeId });
        command.Parameters.Add(new SqlParameter("@CourseId", SqlDbType.Int) { Value = courseId });
        command.Parameters.Add(new SqlParameter("@SubjectId", SqlDbType.Int) { Value = subjectId });
        command.Parameters.Add(new SqlParameter("@type", SqlDbType.Int) { Value = type });
        command.Parameters.Add(new SqlParameter("@IsReviewed", SqlDbType.Int) { Value = isReviewed });

        await connection.OpenAsync(cancellationToken);
        await using var reader = await command.ExecuteReaderAsync(CommandBehavior.CloseConnection, cancellationToken);

        while (await reader.ReadAsync(cancellationToken))
        {
            items.Add(new SubjectQuestionItem
            {
                CourseId = ReadInt(reader, "CourseId") ?? 0,
                CourseTitle = ReadString(reader, "CourseTitle"),
                SubjectId = ReadInt(reader, "SubjectId") ?? 0,
                SubjectTitle = ReadString(reader, "SubjectTitle"),
                Id = ReadInt(reader, "Id") ?? 0,
                QuestionId = ReadInt(reader, "QuestionId") ?? 0,
                CrsId = ReadInt(reader, "CrsId") ?? 0,
                Objid = ReadInt(reader, "Objid") ?? 0,
                QuestionBody = ReadString(reader, "QuestionBody"),
                Choice1 = ReadString(reader, "Choice1"),
                Choice2 = ReadString(reader, "Choice2"),
                Choice3 = ReadString(reader, "Choice3"),
                Choice4 = ReadString(reader, "Choice4"),
                AnswerBody = ReadString(reader, "AnswerBody"),
                IsHtml = ReadBool(reader, "IsHtml"),
                RenderType = ReadInt(reader, "RenderType"),
                Questionpic = ReadString(reader, "Questionpic"),
                AnswerPic = ReadString(reader, "AnswerPic"),
                IsRtl = ReadBool(reader, "IsRtl")
            });
        }

        return items;
    }

    public async Task<List<SubjectReportItem>> GetSubjectReportAsync(
        string userId,
        int gradeId,
        CancellationToken cancellationToken = default)
    {
        var items = new List<SubjectReportItem>();
        var connectionString = _context.Database.GetDbConnection().ConnectionString;

        await using var connection = new SqlConnection(connectionString);
        await using var command = new SqlCommand("[dbo].[GetSubjectReport]", connection)
        {
            CommandType = CommandType.StoredProcedure
        };

        command.Parameters.Add(new SqlParameter("@USerid", SqlDbType.NVarChar, -1) { Value = userId });
        command.Parameters.Add(new SqlParameter("@Gradeid", SqlDbType.Int) { Value = gradeId });

        await connection.OpenAsync(cancellationToken);
        await using var reader = await command.ExecuteReaderAsync(CommandBehavior.CloseConnection, cancellationToken);

        while (await reader.ReadAsync(cancellationToken))
        {
            items.Add(new SubjectReportItem
            {
                CourseId = ReadInt(reader, "CourseId") ?? 0,
                CourseTitle = ReadString(reader, "CourseTitle"),
                SubjectId = ReadInt(reader, "SubjectId") ?? 0,
                SubjectTitle = ReadString(reader, "SubjectTitle"),
                CorrectCount = ReadInt(reader, "CorrectCount") ?? 0,
                WrongCount = ReadInt(reader, "WrongCount") ?? 0,
                NoAnswerCount = ReadInt(reader, "NoAnswerCount") ?? 0
            });
        }

        return items;
    }

    public async Task<List<StudentTestQuestionItem>> GetStudentTestQuestionsAsync(
        int examId,
        string userId,
        CancellationToken cancellationToken = default)
    {
        var items = new List<StudentTestQuestionItem>();
        var connectionString = _context.Database.GetDbConnection().ConnectionString;

        await using var connection = new SqlConnection(connectionString);
        await using var command = new SqlCommand("[dbo].[GetStudentTestQuestions]", connection)
        {
            CommandType = CommandType.StoredProcedure
        };

        command.Parameters.Add(new SqlParameter("@examId", SqlDbType.Int) { Value = examId });
        command.Parameters.Add(new SqlParameter("@userid", SqlDbType.NVarChar, -1) { Value = userId });

        await connection.OpenAsync(cancellationToken);
        await using var reader = await command.ExecuteReaderAsync(CommandBehavior.CloseConnection, cancellationToken);

        while (await reader.ReadAsync(cancellationToken))
        {
            items.Add(new StudentTestQuestionItem
            {
                QuestionId = ReadInt(reader, "QuestionID") ?? 0,
                EffectiveDate = ReadInt(reader, "EffectiveDate"),
                ExtraCode = ReadString(reader, "ExtraCode"),
                BookLetTypeId = ReadInt(reader, "BookLetTypeID") ?? 0,
                TypeId = ReadInt(reader, "TypeId") ?? 0,
                KindId = ReadInt(reader, "KindID") ?? 0,
                EducationPeriodId = ReadInt(reader, "edudationperiodid") ?? 0,
                GroupCode = ReadInt(reader, "GroupCode") ?? 0,
                HardLevel = ReadInt(reader, "HardLevel") ?? 0,
                Traps = ReadString(reader, "Traps"),
                IsTrap = ReadBool(reader, "IsTrap") ?? false,
                QWidth = ReadInt(reader, "qWidth") ?? 0,
                QHeight = ReadInt(reader, "qHeight") ?? 0,
                Order = ReadInt(reader, "Order") ?? 0,
                Key = ReadInt(reader, "Key") ?? 0,
                P0 = ReadInt(reader, "p0") ?? 0,
                P1 = ReadInt(reader, "p1") ?? 0,
                P2 = ReadInt(reader, "P2") ?? 0,
                P3 = ReadInt(reader, "P3") ?? 0,
                P4 = ReadInt(reader, "P4") ?? 0,
                AWidth = ReadInt(reader, "aWidth") ?? 0,
                AHeight = ReadInt(reader, "aHeight") ?? 0,
                IsActive = ReadBool(reader, "IsActive") ?? false,
                ParentId = ReadInt(reader, "ParentId"),
                CourseTitle = ReadString(reader, "courseTitle"),
                SubjectTitle = ReadString(reader, "subjectTitle"),
                ObjectTitle = ReadString(reader, "objectTitle"),
                GeneralSubject = ReadString(reader, "generalSubject"),
                TypeText = ReadString(reader, "typeText"),
                KindText = ReadString(reader, "kindText"),
                GroupCodeTitle = ReadString(reader, "groupCodeTitle"),
                CourseId = ReadInt(reader, "courseid") ?? 0,
                SubjectId = ReadInt(reader, "subjectid") ?? 0,
                ObjectId = ReadInt(reader, "objectid") ?? 0,
                QuestionImage = ReadString(reader, "QuestionImage"),
                AnswerImage = ReadString(reader, "AnswerImage"),
                OrderInExam = ReadInt(reader, "OrderInExam") ?? 0,
                Source = ReadString(reader, "source"),
                Barom = ReadString(reader, "barom"),
                HelpText = ReadString(reader, "HelpText"),
                HelpImage = ReadString(reader, "HelpImage"),
                Answer = ReadInt(reader, "Answer") ?? 0,
                QuestionStatus = ReadInt(reader, "QuestionStatus") ?? 0,
                UserId = ReadString(reader, "UserId"),
                TashrihiAnswerImage = ReadString(reader, "TashrihiAnswerImage"),
                AnswerSheetId = ReadInt(reader, "answerSheetId"),
                TashrihiScore = ReadDecimal(reader, "tashrihiScore"),
                QuestionBody = ReadString(reader, "questionbody"),
                Choice1 = ReadString(reader, "choice1"),
                Choice2 = ReadString(reader, "choice2"),
                Choice3 = ReadString(reader, "choice3"),
                Choice4 = ReadString(reader, "choice4"),
                AnswerBody = ReadString(reader, "answerbody"),
                IsHtml = ReadBool(reader, "ishtml") ?? false,
                RenderType = ReadInt(reader, "RenderType") ?? 0,
                QuestionPic = ReadString(reader, "Questionpic"),
                AnswerPic = ReadString(reader, "answerPic"),
                IsMultiPartTest = ReadBool(reader, "IsMultiPartTest") ?? false,
                IsRtl = ReadInt(reader, "IsRtl") ?? 0,
                Modify = ReadInt(reader, "modify") ?? 0,
                IsBuy = ReadInt(reader, "IsBuy") ?? 0,
                LikeCount = ReadInt(reader, "LIKECount") ?? 0,
                DisLikeCount = ReadInt(reader, "DisLikeCount") ?? 0,
                OwnLike = ReadInt(reader, "OwnLIKE") ?? 0,
                ExamId = ReadInt(reader, "ExamId") ?? 0,
                EasyLimit = ReadInt(reader, "easylimit") ?? 0,
                EasiestLimit = ReadInt(reader, "easiestlimit") ?? 0,
                HardestLimit = ReadInt(reader, "hardestlimit") ?? 0,
                HardLimit = ReadInt(reader, "hardlimit") ?? 0
            });
        }

        return items;
    }

    public async Task<List<TestTranscriptResult>> UpdateTestTranscriptAsync(
        string userId,
        int testId,
        CancellationToken cancellationToken = default)
    {
        var items = new List<TestTranscriptResult>();
        var connectionString = _context.Database.GetDbConnection().ConnectionString;

        await using var connection = new SqlConnection(connectionString);
        await using var command = new SqlCommand("[dbo].[UpdateTestTranscript]", connection)
        {
            CommandType = CommandType.StoredProcedure
        };

        command.Parameters.Add(new SqlParameter("@userid", SqlDbType.VarChar, -1) { Value = userId });
        command.Parameters.Add(new SqlParameter("@TestId", SqlDbType.Int) { Value = testId });

        await connection.OpenAsync(cancellationToken);
        await using var reader = await command.ExecuteReaderAsync(CommandBehavior.CloseConnection, cancellationToken);

        while (await reader.ReadAsync(cancellationToken))
        {
            items.Add(new TestTranscriptResult
            {
                Id = ReadLong(reader, "Id") ?? 0,
                TestId = ReadInt(reader, "TestId") ?? 0,
                UserId = ReadString(reader, "UserId"),
                EntryDate = ReadDateTime(reader, "EntryDate") ?? DateTime.UtcNow,
                QuestionCount = ReadInt(reader, "QuestionCount") ?? 0,
                CorrectCount = ReadInt(reader, "CorrectCount") ?? 0,
                WrongCount = ReadInt(reader, "WrongCount") ?? 0,
                NoAnswerCount = ReadInt(reader, "NoAnswerCount") ?? 0,
                ModifyCount = ReadInt(reader, "ModifyCount"),
                Score = ReadDecimal(reader, "Score") ?? 0,
                TashrihiScore = ReadInt(reader, "TashrihiScore") ?? 0,
                TashrihiBarom = ReadInt(reader, "TashrihiBarom") ?? 0,
                Keys = ReadString(reader, "Keys"),
                Answers = ReadString(reader, "Answers"),
                GradeId = ReadInt(reader, "GradeId"),
                Duration = ReadInt(reader, "Duration"),
                Level = ReadInt(reader, "Level"),
                Rank = ReadInt(reader, "Rank"),
                ProfileId = ReadString(reader, "ProfileId"),
                ModifyDate = ReadDateTime(reader, "ModifyDate"),
                TestType = ReadInt(reader, "TestType"),
                ModifyAnswers = ReadBytes(reader, "ModifyAnswers"),
                StudentAnswer = ReadBytes(reader, "StudentAnswer"),
                StudentId = ReadDouble(reader, "StudentId") ?? 0
            });
        }

        return items;
    }

    public async Task<SubmitTestAnswerSheetResult> SubmitTestAnswerSheetAsync(
        string userId,
        SubmitTestAnswerSheetRequest request,
        CancellationToken cancellationToken = default)
    {
        if (request.TestId <= 0)
        {
            throw new ArgumentException("شناسه آزمون نامعتبر است.");
        }

        var normalizedAnswers = request.Answers
            .Where(x => x.QuestionId > 0 && x.Answer >= 0 && x.Answer <= 4)
            .GroupBy(x => x.QuestionId)
            .Select(x => x.Last())
            .ToList();

        if (normalizedAnswers.Count == 0)
        {
            throw new ArgumentException("حداقل یک پاسخ معتبر باید ارسال شود.");
        }

        var testId = await ResolveValidTestIdAsync(
            request.TestId,
            normalizedAnswers.Select(x => x.QuestionId).ToList(),
            cancellationToken);
        if (!testId.HasValue || testId.Value <= 0)
        {
            throw new InvalidOperationException("شناسه آزمون معتبر نیست یا به آزمون قابل ثبت نگاشت نشد.");
        }

        var resolvedTestId = testId.Value;
        var orderedQuestionIdsFromExam = await _context.ExamQuestions
            .Where(x => x.ExamId == resolvedTestId && x.QuestionId.HasValue)
            .OrderBy(x => x.Order)
            .ThenBy(x => x.Id)
            .Select(x => x.QuestionId!.Value)
            .ToListAsync(cancellationToken);

        if (orderedQuestionIdsFromExam.Count > 0)
        {
            var validQuestionIdSet = orderedQuestionIdsFromExam.ToHashSet();
            var invalidQuestionIds = normalizedAnswers
                .Where(x => !validQuestionIdSet.Contains(x.QuestionId))
                .Select(x => x.QuestionId)
                .Distinct()
                .ToList();

            if (invalidQuestionIds.Count > 0)
            {
                throw new InvalidOperationException("بعضی سوالات ارسالی برای این آزمون معتبر نیستند.");
            }
        }

        await using var transaction = await _context.Database.BeginTransactionAsync(cancellationToken);

        var existingAnswers = await _context.TestAnswerSheets
            .Where(x => x.UserId == userId && x.TestId == resolvedTestId)
            .ToListAsync(cancellationToken);
        var existingByQuestionId = existingAnswers.ToDictionary(x => x.QuestionId);
        var submitDate = DateTime.Now;

        foreach (var answer in normalizedAnswers)
        {
            if (existingByQuestionId.TryGetValue(answer.QuestionId, out var existingAnswer))
            {
                existingAnswer.Answer = answer.Answer;
                existingAnswer.SubmitDate = submitDate;
                existingAnswer.Modify = true;
                existingAnswer.GradeId = request.GradeId ?? existingAnswer.GradeId;
                existingAnswer.TestType = request.TestType ?? existingAnswer.TestType;
                continue;
            }

            var created = new TestAnswerSheet
            {
                TestId = resolvedTestId,
                UserId = userId,
                QuestionId = answer.QuestionId,
                Answer = answer.Answer,
                TashrihiAnswerImage = string.Empty,
                TashrihiScore = null,
                ScoringUser = string.Empty,
                QuestionStatus = null,
                SubmitDate = submitDate,
                GradeId = request.GradeId,
                Modify = false,
                ProfileId = string.Empty,
                StudentId = null,
                IsAuto = true,
                TestType = request.TestType
            };

            await _context.TestAnswerSheets.AddAsync(created, cancellationToken);
            existingByQuestionId[answer.QuestionId] = created;
        }

        await _context.SaveChangesAsync(cancellationToken);
        await ExecuteUpdateTestTranscriptAsync(userId, resolvedTestId, cancellationToken);
        await transaction.CommitAsync(cancellationToken);

        return new SubmitTestAnswerSheetResult
        {
            TestId = resolvedTestId,
            Count = normalizedAnswers.Count
        };
    }

    public async Task<ClearTestAnswerSheetResult> ClearTestAnswerSheetAsync(
        string userId,
        ClearTestAnswerSheetRequest request,
        CancellationToken cancellationToken = default)
    {
        if (request.TestId <= 0)
        {
            throw new ArgumentException("شناسه آزمون نامعتبر است.");
        }

        var testId = await ResolveValidTestIdAsync(
            request.TestId,
            Array.Empty<int>(),
            cancellationToken);
        if (!testId.HasValue || testId.Value <= 0)
        {
            throw new InvalidOperationException("شناسه آزمون معتبر نیست.");
        }

        var resolvedTestId = testId.Value;
        await using var transaction = await _context.Database.BeginTransactionAsync(cancellationToken);

        var answerRows = await _context.TestAnswerSheets
            .Where(x => x.UserId == userId && x.TestId == resolvedTestId)
            .ToListAsync(cancellationToken);
        if (answerRows.Count > 0)
        {
            _context.TestAnswerSheets.RemoveRange(answerRows);
        }

        var transcriptRows = await _context.TestTranscripts
            .Where(x => x.UserId == userId && x.TestId == resolvedTestId)
            .ToListAsync(cancellationToken);
        if (transcriptRows.Count > 0)
        {
            _context.TestTranscripts.RemoveRange(transcriptRows);
        }

        await _context.SaveChangesAsync(cancellationToken);
        await transaction.CommitAsync(cancellationToken);

        return new ClearTestAnswerSheetResult
        {
            TestId = resolvedTestId,
            DeletedAnswerRows = answerRows.Count,
            DeletedTranscriptRows = transcriptRows.Count
        };
    }

    private async Task<int?> ResolveValidTestIdAsync(
        int requestedTestId,
        IReadOnlyCollection<int> questionIds,
        CancellationToken cancellationToken)
    {
        var existsDirect = await _context.Exams
            .AnyAsync(x => x.Id == requestedTestId, cancellationToken);
        if (existsDirect)
        {
            return requestedTestId;
        }

        var mappedFromComprehensive = await _context.ComprehensiveTests
            .Where(x => x.Id == requestedTestId)
            .Select(x => x.ExamId)
            .FirstOrDefaultAsync(cancellationToken);
        if (mappedFromComprehensive > 0)
        {
            var existsMapped = await _context.Exams
                .AnyAsync(x => x.Id == mappedFromComprehensive, cancellationToken);
            if (existsMapped)
            {
                return mappedFromComprehensive;
            }
        }

        if (questionIds.Count > 0)
        {
            var questionIdSet = questionIds.ToHashSet();
            var guessedFromQuestions = await _context.ExamQuestions
                .Where(x => x.QuestionId.HasValue && questionIdSet.Contains(x.QuestionId.Value))
                .GroupBy(x => x.ExamId)
                .OrderByDescending(x => x.Count())
                .Select(x => x.Key)
                .FirstOrDefaultAsync(cancellationToken);

            if (guessedFromQuestions > 0)
            {
                var existsGuessed = await _context.Exams
                    .AnyAsync(x => x.Id == guessedFromQuestions, cancellationToken);
                if (existsGuessed)
                {
                    return guessedFromQuestions;
                }
            }
        }

        return null;
    }

    private async Task ExecuteUpdateTestTranscriptAsync(
        string userId,
        int testId,
        CancellationToken cancellationToken)
    {
        var userIdParameter = new SqlParameter("@userid", SqlDbType.VarChar, -1)
        {
            Value = userId
        };
        var testIdParameter = new SqlParameter("@TestId", SqlDbType.Int)
        {
            Value = testId
        };

        await _context.Database.ExecuteSqlRawAsync(
            "EXEC [dbo].[UpdateTestTranscript] @userid, @TestId",
            new[] { userIdParameter, testIdParameter },
            cancellationToken);
    }

    private static string? ReadString(SqlDataReader reader, string columnName)
    {
        var value = reader[columnName];
        return value == DBNull.Value ? null : value.ToString();
    }

    private static int? ReadInt(SqlDataReader reader, string columnName)
    {
        var value = reader[columnName];
        return value == DBNull.Value ? null : Convert.ToInt32(value);
    }

    private static long? ReadLong(SqlDataReader reader, string columnName)
    {
        var value = reader[columnName];
        return value == DBNull.Value ? null : Convert.ToInt64(value);
    }

    private static bool? ReadBool(SqlDataReader reader, string columnName)
    {
        var value = reader[columnName];
        return value == DBNull.Value ? null : Convert.ToBoolean(value);
    }

    private static DateTime? ReadDateTime(SqlDataReader reader, string columnName)
    {
        var value = reader[columnName];
        return value == DBNull.Value ? null : Convert.ToDateTime(value);
    }

    private static decimal? ReadDecimal(SqlDataReader reader, string columnName)
    {
        var value = reader[columnName];
        return value == DBNull.Value ? null : Convert.ToDecimal(value);
    }

    private static double? ReadDouble(SqlDataReader reader, string columnName)
    {
        var value = reader[columnName];
        return value == DBNull.Value ? null : Convert.ToDouble(value);
    }

    private static byte[]? ReadBytes(SqlDataReader reader, string columnName)
    {
        var value = reader[columnName];
        return value == DBNull.Value ? null : (byte[])value;
    }
}
