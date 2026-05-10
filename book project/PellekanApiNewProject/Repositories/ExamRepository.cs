using System.Data;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using PellekanApiNewProject.Interfaces;
using PellekanApiNewProject.Model;
using PellekanApiNewProject.ViewModel;

namespace PellekanApiNewProject.Repositories;

public class ExamRepository : IExamRepository
{
    private readonly PellekanDbContext _context;

    public ExamRepository(PellekanDbContext context)
    {
        _context = context;
    }

    public async Task<List<GetOnlinExamsTranscriptItem>> GetOnlinExamsTranscriptAsync(
        string userId,
        int testId,
        CancellationToken cancellationToken = default)
    {
        var result = new List<GetOnlinExamsTranscriptItem>();

        await using var connection = _context.Database.GetDbConnection();
        if (connection.State != ConnectionState.Open)
        {
            await connection.OpenAsync(cancellationToken);
        }

        await using var command = connection.CreateCommand();
        command.CommandText = "EXEC [dbo].[GetOnlinExamsTranscript] @userid, @TestId";
        command.CommandType = CommandType.Text;
        command.Parameters.Add(new SqlParameter("@userid", userId));
        command.Parameters.Add(new SqlParameter("@TestId", testId));

        await using var reader = await command.ExecuteReaderAsync(cancellationToken);
        while (await reader.ReadAsync(cancellationToken))
        {
            result.Add(new GetOnlinExamsTranscriptItem
            {
                CourseId = reader["CourseId"] is DBNull ? 0 : Convert.ToInt32(reader["CourseId"]),
                ExamTitle = reader["ExamTitle"] is DBNull ? null : Convert.ToString(reader["ExamTitle"]),
                TotalCount = reader["TotalCount"] is DBNull ? 0 : Convert.ToInt32(reader["TotalCount"]),
                CorrectCount = reader["CorrectCount"] is DBNull ? 0 : Convert.ToInt32(reader["CorrectCount"]),
                WrongCount = reader["WrongCount"] is DBNull ? 0 : Convert.ToInt32(reader["WrongCount"]),
                NoAnswerCount = reader["NoAnswerCount"] is DBNull ? 0 : Convert.ToInt32(reader["NoAnswerCount"]),
                Rank = reader["Rank"] is DBNull ? -1 : Convert.ToInt32(reader["Rank"]),
                TranscriptTime = reader["TranscriptTime"] is DBNull
                    ? DateTime.UtcNow
                    : Convert.ToDateTime(reader["TranscriptTime"]),
                StrategicPlans = reader["StrategicPlans"] is DBNull ? null : Convert.ToString(reader["StrategicPlans"]),
                Duration = reader["Duration"] is DBNull ? 0 : Convert.ToInt32(reader["Duration"]),
                Level = reader["Level"] is DBNull ? -1 : Convert.ToInt32(reader["Level"])
            });
        }

        return result;
    }

    public async Task<List<GetNorouzPellekanExamListItem>> GetNorouzPellekanExamListAsync(
        string userId,
        int gradeId,
        CancellationToken cancellationToken = default)
    {
        var result = new List<GetNorouzPellekanExamListItem>();

        await using var connection = _context.Database.GetDbConnection();
        if (connection.State != ConnectionState.Open)
        {
            await connection.OpenAsync(cancellationToken);
        }

        await using var command = connection.CreateCommand();
        command.CommandText = "EXEC [dbo].[GetNorouzPellekanExamList] @USerid, @Gradeid";
        command.CommandType = CommandType.Text;
        command.Parameters.Add(new SqlParameter("@USerid", userId));
        command.Parameters.Add(new SqlParameter("@Gradeid", gradeId));

        await using var reader = await command.ExecuteReaderAsync(cancellationToken);
        while (await reader.ReadAsync(cancellationToken))
        {
            result.Add(new GetNorouzPellekanExamListItem
            {
                CourseId = reader["CourseId"] is DBNull ? 0 : Convert.ToInt32(reader["CourseId"]),
                CourseTitle = reader["CourseTitle"] is DBNull ? null : Convert.ToString(reader["CourseTitle"]),
                PellekanExamId = reader["PellekanExamId"] is DBNull ? 0 : Convert.ToInt32(reader["PellekanExamId"]),
                Subjects = reader["Subjects"] is DBNull ? null : Convert.ToString(reader["Subjects"]),
                ExamTitle = reader["ExamTitle"] is DBNull ? null : Convert.ToString(reader["ExamTitle"]),
                TotalCount = reader["TotalCount"] is DBNull ? 0 : Convert.ToInt32(reader["TotalCount"]),
                CorrectCount = reader["CorrectCount"] is DBNull ? 0 : Convert.ToInt32(reader["CorrectCount"]),
                WrongCount = reader["WrongCount"] is DBNull ? 0 : Convert.ToInt32(reader["WrongCount"]),
                NoAnswerCount = reader["NoAnswerCount"] is DBNull ? 0 : Convert.ToInt32(reader["NoAnswerCount"]),
                KonkourSelected = reader["KonkourSelected"] is DBNull ? 0 : Convert.ToInt32(reader["KonkourSelected"]),
                IsParticipated = reader["IsParticipated"] is not DBNull && Convert.ToBoolean(reader["IsParticipated"])
            });
        }

        return result;
    }

    public async Task<List<GetPackageItemsListItem>> GetPackageItemsListAsync(
        string userId,
        int gradeId,
        int courseId,
        int examId,
        CancellationToken cancellationToken = default)
    {
        var result = new List<GetPackageItemsListItem>();

        await using var connection = _context.Database.GetDbConnection();
        if (connection.State != ConnectionState.Open)
        {
            await connection.OpenAsync(cancellationToken);
        }

        await using var command = connection.CreateCommand();
        command.CommandText = "EXEC [dbo].[GetPackageItemsList] @Userid, @gradeid, @courseid, @Examid";
        command.CommandType = CommandType.Text;
        command.Parameters.Add(new SqlParameter("@Userid", userId));
        command.Parameters.Add(new SqlParameter("@gradeid", gradeId));
        command.Parameters.Add(new SqlParameter("@courseid", courseId));
        command.Parameters.Add(new SqlParameter("@Examid", examId));

        await using var reader = await command.ExecuteReaderAsync(cancellationToken);
        while (await reader.ReadAsync(cancellationToken))
        {
            result.Add(new GetPackageItemsListItem
            {
                Id = reader["PackageId"] is DBNull ? 0 : Convert.ToInt32(reader["PackageId"]),
                PackageItemId = reader["Id"] is DBNull ? 0 : Convert.ToInt32(reader["Id"]),
                Name = reader["Name"] is DBNull ? null : Convert.ToString(reader["Name"]),
                Description = reader["Description"] is DBNull ? null : Convert.ToString(reader["Description"]),
                ProductId = reader["ProductId"] is DBNull ? 0 : Convert.ToInt32(reader["ProductId"]),
                GradeId = reader["GradeId"] is DBNull ? 0 : Convert.ToInt32(reader["GradeId"]),
                CourseId = reader["CourseID"] is DBNull ? null : Convert.ToInt32(reader["CourseID"]),
                ExamId = reader["ExamId"] is DBNull ? null : Convert.ToInt32(reader["ExamId"]),
                FinalPrice = reader["FinalPrice"] is DBNull ? null : Convert.ToInt32(reader["FinalPrice"]),
                IsActive = reader["IsActive"] is not DBNull && Convert.ToBoolean(reader["IsActive"]),
                Discount = reader["Discount"] is DBNull ? null : Convert.ToInt32(reader["Discount"]),
                QuestionQuant = reader["QuestionQuant"] is DBNull ? null : Convert.ToInt32(reader["QuestionQuant"]),
                PackageId = reader["PackageId"] is DBNull ? null : Convert.ToInt32(reader["PackageId"]),
                Title = reader["Title"] is DBNull ? null : Convert.ToString(reader["Title"]),
                PackageDesc = reader["PackageDesc"] is DBNull ? null : Convert.ToString(reader["PackageDesc"]),
                IsBuy = reader["IsBuy"] is not DBNull && Convert.ToBoolean(reader["IsBuy"])
            });
        }

        return result;
    }

    public async Task<List<GetStudentTestQuestionItem>> GetStudentTestQuestionsAsync(
        int examId,
        string userId,
        CancellationToken cancellationToken = default)
    {
        var result = new List<GetStudentTestQuestionItem>();

        await using var connection = _context.Database.GetDbConnection();
        if (connection.State != ConnectionState.Open)
        {
            await connection.OpenAsync(cancellationToken);
        }

        await using var command = connection.CreateCommand();
        command.CommandText = "EXEC [dbo].[GetStudentTestQuestions] @examId, @userid";
        command.CommandType = CommandType.Text;
        command.Parameters.Add(new SqlParameter("@examId", examId));
        command.Parameters.Add(new SqlParameter("@userid", userId));

        await using var reader = await command.ExecuteReaderAsync(cancellationToken);
        while (await reader.ReadAsync(cancellationToken))
        {
            result.Add(new GetStudentTestQuestionItem
            {
                QuestionId = reader["QuestionID"] is DBNull ? 0 : Convert.ToInt32(reader["QuestionID"]),
                EffectiveDate = reader["EffectiveDate"] is DBNull ? null : Convert.ToInt32(reader["EffectiveDate"]),
                ExtraCode = reader["ExtraCode"] is DBNull ? null : Convert.ToString(reader["ExtraCode"]),
                BookLetTypeId = reader["BookLetTypeID"] is DBNull ? 0 : Convert.ToInt32(reader["BookLetTypeID"]),
                TypeId = reader["TypeId"] is DBNull ? 0 : Convert.ToInt32(reader["TypeId"]),
                KindId = reader["KindID"] is DBNull ? 0 : Convert.ToInt32(reader["KindID"]),
                EducationPeriodId = reader["edudationperiodid"] is DBNull ? 0 : Convert.ToInt32(reader["edudationperiodid"]),
                GroupCode = reader["GroupCode"] is DBNull ? 0 : Convert.ToInt32(reader["GroupCode"]),
                HardLevel = reader["HardLevel"] is DBNull ? 0 : Convert.ToInt32(reader["HardLevel"]),
                Traps = reader["Traps"] is DBNull ? "" : Convert.ToString(reader["Traps"]),
                IsTrap = reader["IsTrap"] is not DBNull && Convert.ToBoolean(reader["IsTrap"]),
                QWidth = reader["qWidth"] is DBNull ? 0 : Convert.ToInt32(reader["qWidth"]),
                QHeight = reader["qHeight"] is DBNull ? 0 : Convert.ToInt32(reader["qHeight"]),
                Order = reader["Order"] is DBNull ? 0 : Convert.ToInt32(reader["Order"]),
                Key = reader["Key"] is DBNull ? 0 : Convert.ToInt32(reader["Key"]),
                P0 = reader["p0"] is DBNull ? 0 : Convert.ToInt32(reader["p0"]),
                P1 = reader["p1"] is DBNull ? 0 : Convert.ToInt32(reader["p1"]),
                P2 = reader["P2"] is DBNull ? 0 : Convert.ToInt32(reader["P2"]),
                P3 = reader["P3"] is DBNull ? 0 : Convert.ToInt32(reader["P3"]),
                P4 = reader["P4"] is DBNull ? 0 : Convert.ToInt32(reader["P4"]),
                AWidth = reader["aWidth"] is DBNull ? 0 : Convert.ToInt32(reader["aWidth"]),
                AHeight = reader["aHeight"] is DBNull ? 0 : Convert.ToInt32(reader["aHeight"]),
                IsActive = reader["IsActive"] is not DBNull && Convert.ToBoolean(reader["IsActive"]),
                ParentId = reader["ParentId"] is DBNull ? 0 : Convert.ToInt32(reader["ParentId"]),
                CourseTitle = reader["courseTitle"] is DBNull ? null : Convert.ToString(reader["courseTitle"]),
                SubjectTitle = reader["subjectTitle"] is DBNull ? null : Convert.ToString(reader["subjectTitle"]),
                ObjectTitle = reader["objectTitle"] is DBNull ? null : Convert.ToString(reader["objectTitle"]),
                GeneralSubject = reader["generalSubject"] is DBNull ? null : Convert.ToString(reader["generalSubject"]),
                TypeText = reader["typeText"] is DBNull ? null : Convert.ToString(reader["typeText"]),
                KindText = reader["kindText"] is DBNull ? null : Convert.ToString(reader["kindText"]),
                GroupCodeTitle = reader["groupCodeTitle"] is DBNull ? null : Convert.ToString(reader["groupCodeTitle"]),
                CourseId = reader["courseid"] is DBNull ? 0 : Convert.ToInt32(reader["courseid"]),
                SubjectId = reader["subjectid"] is DBNull ? 0 : Convert.ToInt32(reader["subjectid"]),
                ObjectId = reader["objectid"] is DBNull ? 0 : Convert.ToInt32(reader["objectid"]),
                QuestionImage = reader["QuestionImage"] is DBNull ? null : Convert.ToString(reader["QuestionImage"]),
                AnswerImage = reader["AnswerImage"] is DBNull ? null : Convert.ToString(reader["AnswerImage"]),
                OrderInExam = reader["OrderInExam"] is DBNull ? 0 : Convert.ToInt32(reader["OrderInExam"]),
                Source = reader["source"] is DBNull ? null : Convert.ToString(reader["source"]),
                Barom = reader["barom"] is DBNull ? null : Convert.ToString(reader["barom"]),
                HelpText = reader["HelpText"] is DBNull ? null : Convert.ToString(reader["HelpText"]),
                HelpImage = reader["HelpImage"] is DBNull ? null : Convert.ToString(reader["HelpImage"]),
                Answer = reader["Answer"] is DBNull ? 0 : Convert.ToInt32(reader["Answer"]),
                QuestionStatus = reader["QuestionStatus"] is DBNull ? 0 : Convert.ToInt32(reader["QuestionStatus"]),
                UserId = reader["UserId"] is DBNull ? null : Convert.ToString(reader["UserId"]),
                TashrihiAnswerImage = reader["TashrihiAnswerImage"] is DBNull ? null : Convert.ToString(reader["TashrihiAnswerImage"]),
                AnswerSheetId = reader["answerSheetId"] is DBNull ? null : Convert.ToInt32(reader["answerSheetId"]),
                TashrihiScore = reader["tashrihiScore"] is DBNull ? null : Convert.ToDecimal(reader["tashrihiScore"]),
                QuestionBody = reader["questionbody"] is DBNull ? null : Convert.ToString(reader["questionbody"]),
                Choice1 = reader["choice1"] is DBNull ? null : Convert.ToString(reader["choice1"]),
                Choice2 = reader["choice2"] is DBNull ? null : Convert.ToString(reader["choice2"]),
                Choice3 = reader["choice3"] is DBNull ? null : Convert.ToString(reader["choice3"]),
                Choice4 = reader["choice4"] is DBNull ? null : Convert.ToString(reader["choice4"]),
                AnswerBody = reader["answerbody"] is DBNull ? null : Convert.ToString(reader["answerbody"]),
                IsHtml = reader["ishtml"] is DBNull ? false : Convert.ToBoolean(reader["ishtml"]),
                RenderType = reader["RenderType"] is DBNull ? 0 : Convert.ToInt32(reader["RenderType"]),
                QuestionPic = reader["Questionpic"] is DBNull ? null : Convert.ToString(reader["Questionpic"]),
                AnswerPic = reader["answerPic"] is DBNull ? null : Convert.ToString(reader["answerPic"]),
                IsMultiPartTest = reader["IsMultiPartTest"] is not DBNull && Convert.ToBoolean(reader["IsMultiPartTest"]),
                IsRtl = reader["IsRtl"] is DBNull ? 0 : Convert.ToInt32(reader["IsRtl"]),
                Modify = reader["modify"] is DBNull ? 0 : Convert.ToInt32(reader["modify"]),
                IsBuy = reader["IsBuy"] is DBNull ? 0 : Convert.ToInt32(reader["IsBuy"]),
                LikeCount = reader["LIKECount"] is DBNull ? 0 : Convert.ToInt32(reader["LIKECount"]),
                DisLikeCount = reader["DisLikeCount"] is DBNull ? 0 : Convert.ToInt32(reader["DisLikeCount"]),
                OwnLike = reader["OwnLIKE"] is DBNull ? 0 : Convert.ToInt32(reader["OwnLIKE"]),
                ExamId = reader["ExamId"] is DBNull ? 0 : Convert.ToInt32(reader["ExamId"]),
                EasyLimit = reader["easylimit"] is DBNull ? 0 : Convert.ToInt32(reader["easylimit"]),
                EasiestLimit = reader["easiestlimit"] is DBNull ? 0 : Convert.ToInt32(reader["easiestlimit"]),
                HardestLimit = reader["hardestlimit"] is DBNull ? 0 : Convert.ToInt32(reader["hardestlimit"]),
                HardLimit = reader["hardlimit"] is DBNull ? 0 : Convert.ToInt32(reader["hardlimit"])
            });
        }

        return result;
    }

    public async Task<List<GetPersonalReportCourseListItem>> GetPersonalReportCourseListAsync(
        string userId,
        int gradeId,
        CancellationToken cancellationToken = default)
    {
        var result = new List<GetPersonalReportCourseListItem>();

        await using var connection = _context.Database.GetDbConnection();
        if (connection.State != ConnectionState.Open)
        {
            await connection.OpenAsync(cancellationToken);
        }

        await using var command = connection.CreateCommand();
        command.CommandText = "EXEC [dbo].[GetPersonalReportCourseList] @userid, @Gradeid";
        command.CommandType = CommandType.Text;
        command.Parameters.Add(new SqlParameter("@userid", userId));
        command.Parameters.Add(new SqlParameter("@Gradeid", gradeId));

        await using var reader = await command.ExecuteReaderAsync(cancellationToken);
        while (await reader.ReadAsync(cancellationToken))
        {
            result.Add(new GetPersonalReportCourseListItem
            {
                CourseId = reader["CourseID"] is DBNull ? 0 : Convert.ToInt32(reader["CourseID"]),
                CourseTitle = reader["CourseTitle"] is DBNull ? null : Convert.ToString(reader["CourseTitle"]),
                OneWrong = reader["OneWrong"] is DBNull ? 0 : Convert.ToInt32(reader["OneWrong"]),
                TwoWrong = reader["TwoWrong"] is DBNull ? 0 : Convert.ToInt32(reader["TwoWrong"]),
                NotAnswered = reader["NotAnswered"] is DBNull ? 0 : Convert.ToInt32(reader["NotAnswered"])
            });
        }

        return result;
    }

    public async Task<List<GetPersonalReportItem>> GetPersonalReportAsync(
        string userId,
        int gradeId,
        int courseId,
        int type,
        CancellationToken cancellationToken = default)
    {
        var result = new List<GetPersonalReportItem>();

        await using var connection = _context.Database.GetDbConnection();
        if (connection.State != ConnectionState.Open)
        {
            await connection.OpenAsync(cancellationToken);
        }

        await using var command = connection.CreateCommand();
        command.CommandText = "EXEC [dbo].[GetPersonalReport] @userid, @Gradeid, @Courseid, @Type";
        command.CommandType = CommandType.Text;
        command.Parameters.Add(new SqlParameter("@userid", userId));
        command.Parameters.Add(new SqlParameter("@Gradeid", gradeId));
        command.Parameters.Add(new SqlParameter("@Courseid", courseId));
        command.Parameters.Add(new SqlParameter("@Type", type));

        await using var reader = await command.ExecuteReaderAsync(cancellationToken);
        while (await reader.ReadAsync(cancellationToken))
        {
            result.Add(new GetPersonalReportItem
            {
                CourseId = reader["CourseID"] is DBNull ? 0 : Convert.ToInt32(reader["CourseID"]),
                CourseTitle = reader["CourseTitle"] is DBNull ? null : Convert.ToString(reader["CourseTitle"]),
                QuestionNo = reader["QuestionNo"] is DBNull ? 0 : Convert.ToInt32(reader["QuestionNo"])
            });
        }

        return result;
    }

    public async Task<List<GetPersonalReportHtmlItem>> GetPersonalReportHtmlAsync(
        string userId,
        int gradeId,
        int courseId,
        int type,
        CancellationToken cancellationToken = default)
    {
        var result = new List<GetPersonalReportHtmlItem>();

        await using var connection = _context.Database.GetDbConnection();
        if (connection.State != ConnectionState.Open)
        {
            await connection.OpenAsync(cancellationToken);
        }

        await using var command = connection.CreateCommand();
        command.CommandText = "EXEC [dbo].[GetPersonalReportHtml] @userid, @Gradeid, @Courseid, @Type";
        command.CommandType = CommandType.Text;
        command.Parameters.Add(new SqlParameter("@userid", userId));
        command.Parameters.Add(new SqlParameter("@Gradeid", gradeId));
        command.Parameters.Add(new SqlParameter("@Courseid", courseId));
        command.Parameters.Add(new SqlParameter("@Type", type));

        await using var reader = await command.ExecuteReaderAsync(cancellationToken);
        while (await reader.ReadAsync(cancellationToken))
        {
            result.Add(new GetPersonalReportHtmlItem
            {
                Id = reader["Id"] is DBNull ? 0 : Convert.ToInt32(reader["Id"]),
                QuestionId = reader["QuestionId"] is DBNull ? 0 : Convert.ToInt32(reader["QuestionId"]),
                CrsId = reader["CrsId"] is DBNull ? 0 : Convert.ToInt32(reader["CrsId"]),
                Objid = reader["Objid"] is DBNull ? 0 : Convert.ToInt32(reader["Objid"]),
                QuestionBody = reader["QuestionBody"] is DBNull ? null : Convert.ToString(reader["QuestionBody"]),
                Choice1 = reader["Choice1"] is DBNull ? null : Convert.ToString(reader["Choice1"]),
                Choice2 = reader["Choice2"] is DBNull ? null : Convert.ToString(reader["Choice2"]),
                Choice3 = reader["Choice3"] is DBNull ? null : Convert.ToString(reader["Choice3"]),
                Choice4 = reader["Choice4"] is DBNull ? null : Convert.ToString(reader["Choice4"]),
                AnswerBody = reader["AnswerBody"] is DBNull ? null : Convert.ToString(reader["AnswerBody"]),
                IsHtml = reader["IsHtml"] is DBNull ? null : Convert.ToBoolean(reader["IsHtml"]),
                RenderType = reader["RenderType"] is DBNull ? null : Convert.ToInt32(reader["RenderType"]),
                Questionpic = reader["Questionpic"] is DBNull ? null : Convert.ToString(reader["Questionpic"]),
                AnswerPic = reader["AnswerPic"] is DBNull ? null : Convert.ToString(reader["AnswerPic"]),
                IsRtl = reader["IsRtl"] is DBNull ? null : Convert.ToBoolean(reader["IsRtl"]),
                QuestionNo = reader["QuestionNo"] is DBNull ? 0 : Convert.ToInt32(reader["QuestionNo"])
            });
        }

        return result;
    }
}
