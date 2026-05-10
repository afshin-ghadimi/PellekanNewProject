using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace PellekanApiNewProject.Migrations
{
    /// <inheritdoc />
    public partial class edittable260304 : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "Level",
                table: "TestTranscripts",
                type: "int",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "Rank",
                table: "TestTranscripts",
                type: "int",
                nullable: true);

            migrationBuilder.CreateTable(
                name: "KanoonSubjectsTranscripts",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Counter = table.Column<int>(type: "int", nullable: false),
                    KanoonCourseId = table.Column<int>(type: "int", nullable: false),
                    KanoonCourseTitle = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    KanoonSubjectId = table.Column<int>(type: "int", nullable: false),
                    KanoonSubjectTitle = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Dahak = table.Column<int>(type: "int", nullable: false),
                    TotalCount = table.Column<int>(type: "int", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_KanoonSubjectsTranscripts", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "TestAnswerSheetHistorys",
                columns: table => new
                {
                    Id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    TestId = table.Column<int>(type: "int", nullable: false),
                    UserId = table.Column<string>(type: "nvarchar(450)", nullable: true),
                    QuestionId = table.Column<int>(type: "int", nullable: false),
                    Answer = table.Column<short>(type: "smallint", nullable: false),
                    TashrihiAnswerImage = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    TashrihiScore = table.Column<int>(type: "int", nullable: true),
                    ScoringUser = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    QuestionStatus = table.Column<int>(type: "int", nullable: true),
                    SubmitDate = table.Column<DateTime>(type: "datetime2", nullable: false),
                    GradeId = table.Column<int>(type: "int", nullable: true),
                    Modify = table.Column<bool>(type: "bit", nullable: true),
                    ProfileId = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    StudentId = table.Column<int>(type: "int", nullable: true),
                    IsAuto = table.Column<bool>(type: "bit", nullable: true),
                    TestType = table.Column<int>(type: "int", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_TestAnswerSheetHistorys", x => x.Id);
                    table.ForeignKey(
                        name: "FK_TestAnswerSheetHistorys_AspNetUsers_UserId",
                        column: x => x.UserId,
                        principalTable: "AspNetUsers",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_TestAnswerSheetHistorys_Exams_TestId",
                        column: x => x.TestId,
                        principalTable: "Exams",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_TestAnswerSheetHistorys_Questions_QuestionId",
                        column: x => x.QuestionId,
                        principalTable: "Questions",
                        principalColumn: "QuestionId",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_TestAnswerSheetHistorys_QuestionId",
                table: "TestAnswerSheetHistorys",
                column: "QuestionId");

            migrationBuilder.CreateIndex(
                name: "IX_TestAnswerSheetHistorys_TestId",
                table: "TestAnswerSheetHistorys",
                column: "TestId");

            migrationBuilder.CreateIndex(
                name: "IX_TestAnswerSheetHistorys_UserId",
                table: "TestAnswerSheetHistorys",
                column: "UserId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "KanoonSubjectsTranscripts");

            migrationBuilder.DropTable(
                name: "TestAnswerSheetHistorys");

            migrationBuilder.DropColumn(
                name: "Level",
                table: "TestTranscripts");

            migrationBuilder.DropColumn(
                name: "Rank",
                table: "TestTranscripts");
        }
    }
}
