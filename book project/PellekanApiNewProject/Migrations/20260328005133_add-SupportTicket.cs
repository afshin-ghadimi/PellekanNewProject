using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace PellekanApiNewProject.Migrations
{
    /// <inheritdoc />
    public partial class addSupportTicket : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql(@"
IF NOT EXISTS (SELECT 1 FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[SupportTickets]') AND type = 'U')
BEGIN
    CREATE TABLE [dbo].[SupportTickets](
        [Id] INT IDENTITY(1,1) NOT NULL PRIMARY KEY,
        [FullName] NVARCHAR(150) NOT NULL,
        [Mobile] NVARCHAR(20) NOT NULL,
        [Grade] NVARCHAR(50) NULL,
        [IssueType] NVARCHAR(80) NOT NULL,
        [Description] NVARCHAR(1500) NOT NULL,
        [Status] NVARCHAR(40) NOT NULL,
        [CreatedAt] DATETIME2 NOT NULL DEFAULT SYSUTCDATETIME()
    );
END
");

            migrationBuilder.Sql(@"
IF EXISTS (SELECT 1 FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[SupportTickets]') AND type = 'U')
BEGIN
    DECLARE @df nvarchar(128);
    SELECT @df = d.name
    FROM sys.default_constraints d
    JOIN sys.columns c ON d.parent_column_id = c.column_id AND d.parent_object_id = c.object_id
    WHERE d.parent_object_id = OBJECT_ID(N'[dbo].[SupportTickets]') AND c.name = N'Grade';
    IF @df IS NOT NULL EXEC(N'ALTER TABLE [dbo].[SupportTickets] DROP CONSTRAINT [' + @df + ']');
    UPDATE [dbo].[SupportTickets] SET [Grade] = N'' WHERE [Grade] IS NULL;
    ALTER TABLE [dbo].[SupportTickets] ALTER COLUMN [Grade] NVARCHAR(50) NOT NULL;
    ALTER TABLE [dbo].[SupportTickets] ADD DEFAULT N'' FOR [Grade];
END
");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql(@"
IF EXISTS (SELECT 1 FROM sys.objects WHERE object_id = OBJECT_ID(N'[dbo].[SupportTickets]') AND type = 'U')
BEGIN
    DECLARE @df nvarchar(128);
    SELECT @df = d.name
    FROM sys.default_constraints d
    JOIN sys.columns c ON d.parent_column_id = c.column_id AND d.parent_object_id = c.object_id
    WHERE d.parent_object_id = OBJECT_ID(N'[dbo].[SupportTickets]') AND c.name = N'Grade';
    IF @df IS NOT NULL EXEC(N'ALTER TABLE [dbo].[SupportTickets] DROP CONSTRAINT [' + @df + ']');
    ALTER TABLE [dbo].[SupportTickets] ALTER COLUMN [Grade] NVARCHAR(50) NULL;
END
");
        }
    }
}
