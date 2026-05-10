using System.Data;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using PellekanApiNewProject.Contracts.Exam;
using PellekanApiNewProject.Interfaces;
using PellekanApiNewProject.Model;
using PellekanApiNewProject.ViewModel;

namespace PellekanApiNewProject.Repositories;

public class NorouzBoardRepository : INorouzBoardRepository
{
    private readonly PellekanDbContext _context;

    public NorouzBoardRepository(PellekanDbContext context)
    {
        _context = context;
    }

    public async Task<List<GetNorouzBoard405Item>> GetNorouzBoard405Async(
        string userId,
        int gradeId,
        CancellationToken cancellationToken = default)
    {
        var result = new List<GetNorouzBoard405Item>();

        await using var connection = _context.Database.GetDbConnection();
        if (connection.State != ConnectionState.Open)
        {
            await connection.OpenAsync(cancellationToken);
        }

        await using var command = connection.CreateCommand();
        command.CommandText = "EXEC [dbo].[GetNorouzBoard405] @USerid, @Gradeid";
        command.CommandType = CommandType.Text;
        command.Parameters.Add(new SqlParameter("@USerid", userId));
        command.Parameters.Add(new SqlParameter("@Gradeid", gradeId));

        await using var reader = await command.ExecuteReaderAsync(cancellationToken);
        while (await reader.ReadAsync(cancellationToken))
        {
            result.Add(new GetNorouzBoard405Item
            {
                BookInfoId = reader["BookInfoId"] is DBNull ? 0 : Convert.ToInt32(reader["BookInfoId"]),
                OrderId = reader["OrderId"] is DBNull ? 0 : Convert.ToInt32(reader["OrderId"]),
                LevelId = reader["LevelId"] is DBNull ? 0 : Convert.ToInt32(reader["LevelId"]),
                CourseId = reader["CourseId"] is DBNull ? 0 : Convert.ToInt32(reader["CourseId"]),
                CourseTitle = reader["CourseTitle"] is DBNull ? null : Convert.ToString(reader["CourseTitle"]),
                NorouzQCount = reader["NorouzQCount"] is DBNull ? 0 : Convert.ToInt32(reader["NorouzQCount"]),
                NorouzCorrectCountFirst = reader["NorouzCorrectCountFirst"] is DBNull ? 0 : Convert.ToInt32(reader["NorouzCorrectCountFirst"]),
                NorouzCorrectCountByEdit = reader["NorouzCorrectCountByEdit"] is DBNull ? 0 : Convert.ToInt32(reader["NorouzCorrectCountByEdit"]),
                Goal = reader["Goal"] is DBNull ? 0 : Convert.ToInt32(reader["Goal"]),
                StartDate = reader["StartDate"] is DBNull ? DateTime.MinValue : Convert.ToDateTime(reader["StartDate"]),
                EndDate = reader["EndDate"] is DBNull ? DateTime.MinValue : Convert.ToDateTime(reader["EndDate"]),
                ActiveToday = reader["ActiveToday"] is not DBNull && Convert.ToBoolean(reader["ActiveToday"]),
                AnswerDate = reader["AnswerDate"] is DBNull ? null : Convert.ToString(reader["AnswerDate"])
            });
        }

        return result;
    }

    public async Task<List<GetNorouzBoard405V2Item>> GetNorouzBoard405V2Async(
        string userId,
        int gradeId,
        CancellationToken cancellationToken = default)
    {
        var result = new List<GetNorouzBoard405V2Item>();

        await using var connection = _context.Database.GetDbConnection();
        if (connection.State != ConnectionState.Open)
        {
            await connection.OpenAsync(cancellationToken);
        }

        await using var command = connection.CreateCommand();
        command.CommandText = "EXEC [dbo].[GetNorouzBoard405_V2] @USerid, @Gradeid";
        command.CommandType = CommandType.Text;
        command.Parameters.Add(new SqlParameter("@USerid", userId));
        command.Parameters.Add(new SqlParameter("@Gradeid", gradeId));

        await using var reader = await command.ExecuteReaderAsync(cancellationToken);
        while (await reader.ReadAsync(cancellationToken))
        {
            result.Add(new GetNorouzBoard405V2Item
            {
                BookInfoId = reader["BookInfoId"] is DBNull ? 0 : Convert.ToInt32(reader["BookInfoId"]),
                CourseId = reader["CourseId"] is DBNull ? 0 : Convert.ToInt32(reader["CourseId"]),
                CourseTitle = reader["CourseTitle"] is DBNull ? null : Convert.ToString(reader["CourseTitle"]),
                NorouzQCount = reader["NorouzQCount"] is DBNull ? 0 : Convert.ToInt32(reader["NorouzQCount"]),
                AnswerDate = reader["AnswerDate"] is DBNull ? null : Convert.ToString(reader["AnswerDate"]),
                NorouzCorrectCountFirst = reader["NorouzCorrectCountFirst"] is DBNull ? 0 : Convert.ToInt32(reader["NorouzCorrectCountFirst"]),
                NorouzCorrectCountByEdit = reader["NorouzCorrectCountByEdit"] is DBNull ? 0 : Convert.ToInt32(reader["NorouzCorrectCountByEdit"]),
                StartDate = reader["StartDate"] is DBNull ? DateTime.MinValue : Convert.ToDateTime(reader["StartDate"]),
                EndDate = reader["EndDate"] is DBNull ? DateTime.MinValue : Convert.ToDateTime(reader["EndDate"]),
                ActiveToday = reader["ActiveToday"] is not DBNull && Convert.ToBoolean(reader["ActiveToday"]),
            });
        }

        return result;
    }

    public async Task<List<GetNorouzBoard405HistoryItem>> GetNorouzBoard405HistoryAsync(
        string userId,
        int gradeId,
        int weekNumber,
        CancellationToken cancellationToken = default)
    {
        var result = new List<GetNorouzBoard405HistoryItem>();

        await using var connection = _context.Database.GetDbConnection();
        if (connection.State != ConnectionState.Open)
        {
            await connection.OpenAsync(cancellationToken);
        }

        await using var command = connection.CreateCommand();
        command.CommandText = "EXEC [dbo].[GetNorouzBoard405History] @USerid, @Gradeid, @WeekNumber";
        command.CommandType = CommandType.Text;
        command.Parameters.Add(new SqlParameter("@USerid", userId));
        command.Parameters.Add(new SqlParameter("@Gradeid", gradeId));
        command.Parameters.Add(new SqlParameter("@WeekNumber", weekNumber));

        await using var reader = await command.ExecuteReaderAsync(cancellationToken);
        while (await reader.ReadAsync(cancellationToken))
        {
            result.Add(new GetNorouzBoard405HistoryItem
            {
                BookInfoId = reader["BookInfoId"] is DBNull ? 0 : Convert.ToInt32(reader["BookInfoId"]),
                CourseId = reader["CourseId"] is DBNull ? 0 : Convert.ToInt32(reader["CourseId"]),
                CourseTitle = reader["CourseTitle"] is DBNull ? null : Convert.ToString(reader["CourseTitle"]),
                NorouzQCount = reader["NorouzQCount"] is DBNull ? 0 : Convert.ToInt32(reader["NorouzQCount"]),
                AnswerDate = reader["AnswerDate"] is DBNull ? null : Convert.ToString(reader["AnswerDate"]),
                NorouzCorrectCountFirst = reader["NorouzCorrectCountFirst"] is DBNull ? 0 : Convert.ToInt32(reader["NorouzCorrectCountFirst"]),
                NorouzCorrectCountByEdit = reader["NorouzCorrectCountByEdit"] is DBNull ? 0 : Convert.ToInt32(reader["NorouzCorrectCountByEdit"]),
                NorouzWrongCount = reader["NorouzWrongCount"] is DBNull ? 0 : Convert.ToInt32(reader["NorouzWrongCount"]),
                StartDate = reader["StartDate"] is DBNull ? DateTime.MinValue : Convert.ToDateTime(reader["StartDate"]),
                EndDate = reader["EndDate"] is DBNull ? DateTime.MinValue : Convert.ToDateTime(reader["EndDate"]),
                ActiveToday = reader["ActiveToday"] is not DBNull && Convert.ToBoolean(reader["ActiveToday"])
            });
        }

        return result;
    }

    public async Task<List<GetNorouzBoard405HistoryV2Item>> GetNorouzBoard405HistoryV2Async(
        string userId,
        int gradeId,
        int weekNumber,
        CancellationToken cancellationToken = default)
    {
        var result = new List<GetNorouzBoard405HistoryV2Item>();

        await using var connection = _context.Database.GetDbConnection();
        if (connection.State != ConnectionState.Open)
        {
            await connection.OpenAsync(cancellationToken);
        }

        await using var command = connection.CreateCommand();
        command.CommandText = "EXEC [dbo].[GetNorouzBoard405History_V2] @userid, @Gradeid, @WeekNumber";
        command.CommandType = CommandType.Text;
        command.Parameters.Add(new SqlParameter("@userid", userId));
        command.Parameters.Add(new SqlParameter("@Gradeid", gradeId));
        command.Parameters.Add(new SqlParameter("@WeekNumber", weekNumber));

        await using var reader = await command.ExecuteReaderAsync(cancellationToken);
        while (await reader.ReadAsync(cancellationToken))
        {
            result.Add(new GetNorouzBoard405HistoryV2Item
            {
                JalaliDate = reader["JalaliDate"] is DBNull ? 0 : Convert.ToInt32(reader["JalaliDate"]),
                BookInfoId = reader["BookInfoId"] is DBNull ? 0 : Convert.ToInt32(reader["BookInfoId"]),
                CourseId = reader["CourseId"] is DBNull ? 0 : Convert.ToInt32(reader["CourseId"]),
                CourseTitle = reader["CourseTitle"] is DBNull ? null : Convert.ToString(reader["CourseTitle"]),
                NorouzQCount = reader["NorouzQCount"] is DBNull ? 0 : Convert.ToInt32(reader["NorouzQCount"]),
                NorouzCorrectCountFirst = reader["NorouzCorrectCountFirst"] is DBNull ? 0 : Convert.ToInt32(reader["NorouzCorrectCountFirst"]),
                NorouzCorrectCountByEdit = reader["NorouzCorrectCountByEdit"] is DBNull ? 0 : Convert.ToInt32(reader["NorouzCorrectCountByEdit"]),
                NorouzWrongCount = reader["NorouzWrongCount"] is DBNull ? 0 : Convert.ToInt32(reader["NorouzWrongCount"]),
                StartDate = reader["StartDate"] is DBNull ? DateTime.MinValue : Convert.ToDateTime(reader["StartDate"]),
                EndDate = reader["EndDate"] is DBNull ? DateTime.MinValue : Convert.ToDateTime(reader["EndDate"]),
                ActiveToday = reader["ActiveToday"] is not DBNull && Convert.ToBoolean(reader["ActiveToday"])
            });
        }

        return result;
    }

    public async Task<List<GetNorouzBoard405HistoryTotalItem>> GetNorouzBoard405HistoryTotalAsync(
        string userId,
        int gradeId,
        CancellationToken cancellationToken = default)
    {
        var result = new List<GetNorouzBoard405HistoryTotalItem>();

        await using var connection = _context.Database.GetDbConnection();
        if (connection.State != ConnectionState.Open)
        {
            await connection.OpenAsync(cancellationToken);
        }

        await using var command = connection.CreateCommand();
        command.CommandText = "EXEC [dbo].[GetNorouzBoard405HistoryTotal] @userid, @Gradeid";
        command.CommandType = CommandType.Text;
        command.Parameters.Add(new SqlParameter("@userid", userId));
        command.Parameters.Add(new SqlParameter("@Gradeid", gradeId));

        await using var reader = await command.ExecuteReaderAsync(cancellationToken);
        while (await reader.ReadAsync(cancellationToken))
        {
            result.Add(new GetNorouzBoard405HistoryTotalItem
            {
                Id = reader["Id"] is DBNull ? 0 : Convert.ToInt32(reader["Id"]),
                Title = reader["Title"] is DBNull ? null : Convert.ToString(reader["Title"]),
                BookInfoId = reader["BookInfoId"] is DBNull ? 0 : Convert.ToInt32(reader["BookInfoId"]),
                CourseId = reader["CourseId"] is DBNull ? 0 : Convert.ToInt32(reader["CourseId"]),
                CourseTitle = reader["CourseTitle"] is DBNull ? null : Convert.ToString(reader["CourseTitle"]),
                NorouzQCount = reader["NorouzQCount"] is DBNull ? 0 : Convert.ToInt32(reader["NorouzQCount"]),
                NorouzCorrectCountFirst = reader["NorouzCorrectCountFirst"] is DBNull ? 0 : Convert.ToInt32(reader["NorouzCorrectCountFirst"]),
                NorouzCorrectCountByEdit = reader["NorouzCorrectCountByEdit"] is DBNull ? 0 : Convert.ToInt32(reader["NorouzCorrectCountByEdit"]),
                NorouzWrongCount = reader["NorouzWrongCount"] is DBNull ? 0 : Convert.ToInt32(reader["NorouzWrongCount"]),
                StartDate = reader["StartDate"] is DBNull ? DateTime.MinValue : Convert.ToDateTime(reader["StartDate"]),
                EndDate = reader["EndDate"] is DBNull ? DateTime.MinValue : Convert.ToDateTime(reader["EndDate"]),
                ActiveToday = reader["ActiveToday"] is not DBNull && Convert.ToBoolean(reader["ActiveToday"])
            });
        }

        return result;
    }

    public async Task<List<GetNorouzBoard405HistoryTotalItem>> GetNorouzBoard405HistoryJamBandiAsync(
        string userId,
        int gradeId,
        CancellationToken cancellationToken = default)
    {
        var result = new List<GetNorouzBoard405HistoryTotalItem>();

        await using var connection = _context.Database.GetDbConnection();
        if (connection.State != ConnectionState.Open)
        {
            await connection.OpenAsync(cancellationToken);
        }

        await using var command = connection.CreateCommand();
        command.CommandText = "EXEC [dbo].[GetNorouzBoard405HistoryJamBandi] @userid, @Gradeid";
        command.CommandType = CommandType.Text;
        command.Parameters.Add(new SqlParameter("@userid", userId));
        command.Parameters.Add(new SqlParameter("@Gradeid", gradeId));

        await using var reader = await command.ExecuteReaderAsync(cancellationToken);
        while (await reader.ReadAsync(cancellationToken))
        {
            result.Add(new GetNorouzBoard405HistoryTotalItem
            {
                Id = reader["Id"] is DBNull ? 0 : Convert.ToInt32(reader["Id"]),
                Title = reader["Title"] is DBNull ? null : Convert.ToString(reader["Title"]),
                BookInfoId = reader["BookInfoId"] is DBNull ? 0 : Convert.ToInt32(reader["BookInfoId"]),
                CourseId = reader["CourseId"] is DBNull ? 0 : Convert.ToInt32(reader["CourseId"]),
                CourseTitle = reader["CourseTitle"] is DBNull ? null : Convert.ToString(reader["CourseTitle"]),
                NorouzQCount = reader["NorouzQCount"] is DBNull ? 0 : Convert.ToInt32(reader["NorouzQCount"]),
                NorouzCorrectCountFirst = reader["NorouzCorrectCountFirst"] is DBNull ? 0 : Convert.ToInt32(reader["NorouzCorrectCountFirst"]),
                NorouzCorrectCountByEdit = reader["NorouzCorrectCountByEdit"] is DBNull ? 0 : Convert.ToInt32(reader["NorouzCorrectCountByEdit"]),
                NorouzWrongCount = reader["NorouzWrongCount"] is DBNull ? 0 : Convert.ToInt32(reader["NorouzWrongCount"]),
                StartDate = reader["StartDate"] is DBNull ? DateTime.MinValue : Convert.ToDateTime(reader["StartDate"]),
                EndDate = reader["EndDate"] is DBNull ? DateTime.MinValue : Convert.ToDateTime(reader["EndDate"]),
                ActiveToday = reader["ActiveToday"] is not DBNull && Convert.ToBoolean(reader["ActiveToday"])
            });
        }

        return result;
    }

    public async Task<List<GetBookHistoryCountItem>> GetBookHistoryCountAsync(
        string userId,
        int gradeId,
        CancellationToken cancellationToken = default)
    {
        var result = new List<GetBookHistoryCountItem>();

        await using var connection = _context.Database.GetDbConnection();
        if (connection.State != ConnectionState.Open)
        {
            await connection.OpenAsync(cancellationToken);
        }

        await using var command = connection.CreateCommand();
        command.CommandText = "EXEC [dbo].[GetBookHistoryCount] @USerid, @Gradeid";
        command.CommandType = CommandType.Text;
        command.Parameters.Add(new SqlParameter("@USerid", userId));
        command.Parameters.Add(new SqlParameter("@Gradeid", gradeId));

        await using var reader = await command.ExecuteReaderAsync(cancellationToken);
        while (await reader.ReadAsync(cancellationToken))
        {
            result.Add(new GetBookHistoryCountItem
            {
                Id = reader["Id"] is DBNull ? 0 : Convert.ToInt32(reader["Id"]),
                Title = reader["Title"] is DBNull ? null : Convert.ToString(reader["Title"]),
                CorrectCount = reader["CorrectCount"] is DBNull ? 0 : Convert.ToInt32(reader["CorrectCount"]),
                ModifyCount = reader["ModifyCount"] is DBNull ? 0 : Convert.ToInt32(reader["ModifyCount"])
            });
        }

        return result;
    }

    public async Task<List<GetBookHistoryCountTotalItem>> GetBookHistoryCountTotalAsync(
        string userId,
        int gradeId,
        CancellationToken cancellationToken = default)
    {
        var result = new List<GetBookHistoryCountTotalItem>();

        await using var connection = _context.Database.GetDbConnection();
        if (connection.State != ConnectionState.Open)
        {
            await connection.OpenAsync(cancellationToken);
        }

        await using var command = connection.CreateCommand();
        command.CommandText = "EXEC [dbo].[GetBookHistoryCountTotal] @USerid, @Gradeid";
        command.CommandType = CommandType.Text;
        command.Parameters.Add(new SqlParameter("@USerid", userId));
        command.Parameters.Add(new SqlParameter("@Gradeid", gradeId));

        await using var reader = await command.ExecuteReaderAsync(cancellationToken);
        while (await reader.ReadAsync(cancellationToken))
        {
            result.Add(new GetBookHistoryCountTotalItem
            {
                Id = reader["Id"] is DBNull ? 0 : Convert.ToInt32(reader["Id"]),
                Title = reader["Title"] is DBNull ? null : Convert.ToString(reader["Title"]),
                CorrectCount = reader["CorrectCount"] is DBNull ? 0 : Convert.ToInt32(reader["CorrectCount"]),
                ModifyCount = reader["ModifyCount"] is DBNull ? 0 : Convert.ToInt32(reader["ModifyCount"])
            });
        }

        return result;
    }

    public async Task<List<GetCalendarBoard405Item>> GetCalendarBoard405Async(
        string userId,
        int gradeId,
        CancellationToken cancellationToken = default)
    {
        var result = new List<GetCalendarBoard405Item>();

        await using var connection = _context.Database.GetDbConnection();
        if (connection.State != ConnectionState.Open)
        {
            await connection.OpenAsync(cancellationToken);
        }

        await using var command = connection.CreateCommand();
        command.CommandText = "EXEC [dbo].[GetCalendarBoard405] @USerid, @Gradeid";
        command.CommandType = CommandType.Text;
        command.Parameters.Add(new SqlParameter("@USerid", userId));
        command.Parameters.Add(new SqlParameter("@Gradeid", gradeId));

        await using var reader = await command.ExecuteReaderAsync(cancellationToken);
        while (await reader.ReadAsync(cancellationToken))
        {
            result.Add(new GetCalendarBoard405Item
            {
                JDayNum = reader["JDayNum"] is DBNull ? 0 : Convert.ToInt32(reader["JDayNum"]),
                JWeekDay = reader["JWeekDay"] is DBNull ? null : Convert.ToString(reader["JWeekDay"]),
                ShamsiDate = reader["ShamsiDate"] is DBNull ? null : Convert.ToString(reader["ShamsiDate"]),
                Package = reader["Package"] is DBNull ? null : Convert.ToString(reader["Package"]),
                CorrectCountFirst = reader["CorrectCountFirst"] is DBNull ? 0 : Convert.ToInt32(reader["CorrectCountFirst"]),
                CorrectCountByEdit = reader["CorrectCountByEdit"] is DBNull ? 0 : Convert.ToInt32(reader["CorrectCountByEdit"]),
                IsToday = reader["IsToday"] is not DBNull && Convert.ToBoolean(reader["IsToday"])
            });
        }

        return result;
    }

    public async Task<List<GetCalendarBoard405HistoryItem>> GetCalendarBoard405HistoryAsync(
        string userId,
        int gradeId,
        int weekNumber,
        CancellationToken cancellationToken = default)
    {
        var result = new List<GetCalendarBoard405HistoryItem>();

        await using var connection = _context.Database.GetDbConnection();
        if (connection.State != ConnectionState.Open)
        {
            await connection.OpenAsync(cancellationToken);
        }

        await using var command = connection.CreateCommand();
        command.CommandText = "EXEC [dbo].[GetCalendarBoard405History] @userid, @Gradeid, @WeekNumber";
        command.CommandType = CommandType.Text;
        command.Parameters.Add(new SqlParameter("@userid", userId));
        command.Parameters.Add(new SqlParameter("@Gradeid", gradeId));
        command.Parameters.Add(new SqlParameter("@WeekNumber", weekNumber));

        await using var reader = await command.ExecuteReaderAsync(cancellationToken);
        while (await reader.ReadAsync(cancellationToken))
        {
            result.Add(new GetCalendarBoard405HistoryItem
            {
                JDayNum = reader["JDayNum"] is DBNull ? 0 : Convert.ToInt32(reader["JDayNum"]),
                JWeekDay = reader["JWeekDay"] is DBNull ? null : Convert.ToString(reader["JWeekDay"]),
                ShamsiDate = reader["ShamsiDate"] is DBNull ? null : Convert.ToString(reader["ShamsiDate"]),
                Package = reader["Package"] is DBNull ? null : Convert.ToString(reader["Package"]),
                CorrectCountFirst = reader["CorrectCountFirst"] is DBNull ? 0 : Convert.ToInt32(reader["CorrectCountFirst"]),
                CorrectCountByEdit = reader["CorrectCountByEdit"] is DBNull ? 0 : Convert.ToInt32(reader["CorrectCountByEdit"]),
                IsToday = reader["IsToday"] is not DBNull && Convert.ToBoolean(reader["IsToday"]),
                JalaliDate = reader["JalaliDate"] is DBNull ? 0 : Convert.ToInt32(reader["JalaliDate"])
            });
        }

        return result;
    }

    public async Task<List<GetNorouzCourseExamList405Item>> GetNorouzCourseExamList405Async(
        string userId,
        int gradeId,
        int courseId,
        CancellationToken cancellationToken = default)
    {
        var result = new List<GetNorouzCourseExamList405Item>();

        await using var connection = _context.Database.GetDbConnection();
        if (connection.State != ConnectionState.Open)
        {
            await connection.OpenAsync(cancellationToken);
        }

        await using var command = connection.CreateCommand();
        command.CommandText = "EXEC [dbo].[GetNorouzCourseExamList405] @USerid, @Gradeid, @CourseId";
        command.CommandType = CommandType.Text;
        command.Parameters.Add(new SqlParameter("@USerid", userId));
        command.Parameters.Add(new SqlParameter("@Gradeid", gradeId));
        command.Parameters.Add(new SqlParameter("@CourseId", courseId));

        await using var reader = await command.ExecuteReaderAsync(cancellationToken);
        while (await reader.ReadAsync(cancellationToken))
        {
            result.Add(new GetNorouzCourseExamList405Item
            {
                BookInfoId = reader["BookInfoId"] is DBNull ? 0 : Convert.ToInt32(reader["BookInfoId"]),
                OrderId = reader["OrderId"] is DBNull ? 0 : Convert.ToInt32(reader["OrderId"]),
                LevelId = reader["LevelId"] is DBNull ? 0 : Convert.ToInt32(reader["LevelId"]),
                CourseTitle = reader["CourseTitle"] is DBNull ? null : Convert.ToString(reader["CourseTitle"]),
                NorouzQCount = reader["NorouzQCount"] is DBNull ? 0 : Convert.ToInt32(reader["NorouzQCount"]),
                NorouzCorrectCount = reader["NorouzCorrectCount"] is DBNull ? 0 : Convert.ToInt32(reader["NorouzCorrectCount"]),
                DahakNorouz = reader["DahakNorouz"] is DBNull ? 0 : Convert.ToDecimal(reader["DahakNorouz"]),
                DahakKanoon = reader["DahakKanoon"] is DBNull ? 0 : Convert.ToInt32(reader["DahakKanoon"]),
                WrongCount = reader["WrongCount"] is DBNull ? 0 : Convert.ToInt32(reader["WrongCount"]),
                NoAnswerCount = reader["NoAnswerCount"] is DBNull ? 0 : Convert.ToInt32(reader["NoAnswerCount"]),
                Subjects = reader["Subjects"] is DBNull ? null : Convert.ToString(reader["Subjects"]),
                KonkourBudegets = reader["KonkourBudegets"] is DBNull ? 0 : Convert.ToInt32(reader["KonkourBudegets"]),
                OrangeBullet = reader["OrangeBullet"] is DBNull ? 0 : Convert.ToDecimal(reader["OrangeBullet"]),
                StartDate = reader["StartDate"] is DBNull ? DateTime.MinValue : Convert.ToDateTime(reader["StartDate"]),
                EndDate = reader["EndDate"] is DBNull ? DateTime.MinValue : Convert.ToDateTime(reader["EndDate"]),
                ActiveToday = reader["ActiveToday"] is not DBNull && Convert.ToBoolean(reader["ActiveToday"]),
                IsParticipated = reader["IsParticipated"] is not DBNull && Convert.ToBoolean(reader["IsParticipated"])
            });
        }

        return result;
    }

    public async Task<List<GetNorouzAnswerSheet405Item>> GetNorouzAnswerSheet405Async(
        string userId,
        int gradeId,
        int courseId,
        int orderId,
        int levelId,
        CancellationToken cancellationToken = default)
    {
        var result = new List<GetNorouzAnswerSheet405Item>();

        await using var connection = _context.Database.GetDbConnection();
        if (connection.State != ConnectionState.Open)
        {
            await connection.OpenAsync(cancellationToken);
        }

        await using var command = connection.CreateCommand();
        command.CommandText = "EXEC [dbo].[GetNorouzAnswerSheet405] @USerid, @Gradeid, @CourseId, @orderid, @LevelID";
        command.CommandType = CommandType.Text;
        command.Parameters.Add(new SqlParameter("@USerid", userId));
        command.Parameters.Add(new SqlParameter("@Gradeid", gradeId));
        command.Parameters.Add(new SqlParameter("@CourseId", courseId));
        command.Parameters.Add(new SqlParameter("@orderid", orderId));
        command.Parameters.Add(new SqlParameter("@LevelID", levelId));

        await using var reader = await command.ExecuteReaderAsync(cancellationToken);
        while (await reader.ReadAsync(cancellationToken))
        {
            result.Add(new GetNorouzAnswerSheet405Item
            {
                BookID = reader["BookID"] is DBNull ? 0 : Convert.ToInt32(reader["BookID"]),
                OrderID = reader["OrderID"] is DBNull ? 0 : Convert.ToInt32(reader["OrderID"]),
                LevelID = reader["LevelID"] is DBNull ? 0 : Convert.ToInt32(reader["LevelID"]),
                QuestionNo = reader["QuestionNo"] is DBNull ? 0 : Convert.ToInt32(reader["QuestionNo"]),
                Key = reader["Key"] is DBNull ? 0 : Convert.ToInt32(reader["Key"]),
                Answer = reader["Answer"] is DBNull ? 0 : Convert.ToInt32(reader["Answer"]),
                CorrectFirstTime = reader["CorrectFirstTime"] is DBNull ? 0 : Convert.ToInt32(reader["CorrectFirstTime"]),
                CorrectSecondTime = reader["CorrectSecondTime"] is DBNull ? 0 : Convert.ToInt32(reader["CorrectSecondTime"]),
                CorrectThirdTime = reader["CorrectThirdTime"] is DBNull ? 0 : Convert.ToInt32(reader["CorrectThirdTime"]),
                Wrong = reader["Wrong"] is DBNull ? 0 : Convert.ToInt32(reader["Wrong"]),
                NoAnswer = reader["NoAnswer"] is DBNull ? 0 : Convert.ToInt32(reader["NoAnswer"])
            });
        }

        return result;
    }
    public async Task<List<GetNorouzAnswerSheet405V2Item>> GetNorouzAnswerSheet405V2Async(
        string userId,
        int gradeId,
        int courseId,
        int orderId,
        int levelId,
        int year,
        CancellationToken cancellationToken = default)
    {
        var result = new List<GetNorouzAnswerSheet405V2Item>();

        await using var connection = _context.Database.GetDbConnection();
        if (connection.State != ConnectionState.Open)
        {
            await connection.OpenAsync(cancellationToken);
        }

        await using var command = connection.CreateCommand();
        command.CommandText = "EXEC [dbo].[GetNorouzAnswerSheet405_V2] @USerid, @Gradeid, @CourseId, @orderid, @LevelID, @year";
        command.CommandType = CommandType.Text;
        command.Parameters.Add(new SqlParameter("@USerid", userId));
        command.Parameters.Add(new SqlParameter("@Gradeid", gradeId));
        command.Parameters.Add(new SqlParameter("@CourseId", courseId));
        command.Parameters.Add(new SqlParameter("@orderid", orderId));
        command.Parameters.Add(new SqlParameter("@LevelID", levelId));
        command.Parameters.Add(new SqlParameter("@year", year));

        await using var reader = await command.ExecuteReaderAsync(cancellationToken);
        while (await reader.ReadAsync(cancellationToken))
        {
            result.Add(new GetNorouzAnswerSheet405V2Item
            {
                BookID = reader["BookID"] is DBNull ? 0 : Convert.ToInt32(reader["BookID"]),
                OrderID = reader["OrderID"] is DBNull ? 0 : Convert.ToInt32(reader["OrderID"]),
                LevelID = reader["LevelID"] is DBNull ? 0 : Convert.ToInt32(reader["LevelID"]),
                QuestionNo = reader["QuestionNo"] is DBNull ? 0 : Convert.ToInt32(reader["QuestionNo"]),
                Key = reader["Key"] is DBNull ? 0 : Convert.ToInt32(reader["Key"]),
                Answer = reader["Answer"] is DBNull ? 0 : Convert.ToInt32(reader["Answer"]),
                CorrectFirstTime = reader["CorrectFirstTime"] is DBNull ? 0 : Convert.ToInt32(reader["CorrectFirstTime"]),
                CorrectSecondTime = reader["CorrectSecondTime"] is DBNull ? 0 : Convert.ToInt32(reader["CorrectSecondTime"]),
                CorrectThirdTime = reader["CorrectThirdTime"] is DBNull ? 0 : Convert.ToInt32(reader["CorrectThirdTime"]),
                Wrong = reader["Wrong"] is DBNull ? 0 : Convert.ToInt32(reader["Wrong"]),
                NoAnswer = reader["NoAnswer"] is DBNull ? 0 : Convert.ToInt32(reader["NoAnswer"]),
                RepeatNumber = reader["RepaeatNumber"] is DBNull ? 0 : Convert.ToInt32(reader["RepaeatNumber"]),
                Goal = reader["Goal"] is DBNull ? 0 : Convert.ToInt32(reader["Goal"])
            });
        }

        return result;
    }

    public async Task UpsertNorouzGoalAsync(
        string userId,
        SubmitNorouzGoalRequest request,
        CancellationToken cancellationToken = default)
    {
        var existingGoal = await _context.NorouzGoals
            .FirstOrDefaultAsync(
                x => x.UserId == userId
                     && x.BookInfoId == request.BookInfoId
                     && x.OrderId == request.OrderId
                     && x.LevleId == request.LevelId,
                cancellationToken);

        if (existingGoal is null)
        {
            var goalEntity = new NorouzGoal
            {
                BookInfoId = request.BookInfoId,
                OrderId = request.OrderId,
                LevleId = request.LevelId,
                Goal = request.Goal,
                UserId = userId,
                EntryDate = DateTime.UtcNow
            };

            await _context.NorouzGoals.AddAsync(goalEntity, cancellationToken);
        }
        else
        {
            existingGoal.Goal = request.Goal;
            existingGoal.EntryDate = DateTime.UtcNow;
        }

        await _context.SaveChangesAsync(cancellationToken);
    }
}
