using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace PellekanApiNewProject.Migrations
{
    /// <inheritdoc />
    public partial class addtable260307 : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "TestAnswerSheetHistorys");

            migrationBuilder.CreateTable(
                name: "KanoonBookAnswerSheetHistorys",
                columns: table => new
                {
                    KanoonBookAnswerSheetID = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    UserID = table.Column<string>(type: "nvarchar(450)", nullable: false),
                    BookInfoID = table.Column<int>(type: "int", nullable: false),
                    GradeID = table.Column<int>(type: "int", nullable: false),
                    QuestionNo = table.Column<int>(type: "int", nullable: false),
                    Answer = table.Column<int>(type: "int", nullable: false),
                    TashrihiAnswerImage = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Tashrihiscore = table.Column<int>(type: "int", nullable: true),
                    SubmitDate = table.Column<DateTime>(type: "datetime2", nullable: false),
                    Modify = table.Column<bool>(type: "bit", nullable: false),
                    NotebookNumber = table.Column<int>(type: "int", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_KanoonBookAnswerSheetHistorys", x => x.KanoonBookAnswerSheetID);
                    table.ForeignKey(
                        name: "FK_KanoonBookAnswerSheetHistorys_AspNetUsers_UserID",
                        column: x => x.UserID,
                        principalTable: "AspNetUsers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_KanoonBookAnswerSheetHistorys_BookInfos_BookInfoID",
                        column: x => x.BookInfoID,
                        principalTable: "BookInfos",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_KanoonBookAnswerSheetHistorys_Grades_GradeID",
                        column: x => x.GradeID,
                        principalTable: "Grades",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "KanoonBookLogs",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    BookInfoId = table.Column<int>(type: "int", nullable: false),
                    OrderId = table.Column<int>(type: "int", nullable: false),
                    LevelId = table.Column<int>(type: "int", nullable: false),
                    RepeatNumber = table.Column<int>(type: "int", nullable: false),
                    UserId = table.Column<string>(type: "nvarchar(max)", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_KanoonBookLogs", x => x.Id);
                });

            migrationBuilder.CreateIndex(
                name: "IX_KanoonBookAnswerSheetHistorys_BookInfoID",
                table: "KanoonBookAnswerSheetHistorys",
                column: "BookInfoID");

            migrationBuilder.CreateIndex(
                name: "IX_KanoonBookAnswerSheetHistorys_GradeID",
                table: "KanoonBookAnswerSheetHistorys",
                column: "GradeID");

            migrationBuilder.CreateIndex(
                name: "IX_KanoonBookAnswerSheetHistorys_UserID",
                table: "KanoonBookAnswerSheetHistorys",
                column: "UserID");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "KanoonBookAnswerSheetHistorys");

            migrationBuilder.DropTable(
                name: "KanoonBookLogs");

            migrationBuilder.CreateTable(
                name: "TestAnswerSheetHistorys",
                columns: table => new
                {
                    Id = table.Column<long>(type: "bigint", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    QuestionId = table.Column<int>(type: "int", nullable: false),
                    TestId = table.Column<int>(type: "int", nullable: false),
                    UserId = table.Column<string>(type: "nvarchar(450)", nullable: true),
                    Answer = table.Column<short>(type: "smallint", nullable: false),
                    GradeId = table.Column<int>(type: "int", nullable: true),
                    IsAuto = table.Column<bool>(type: "bit", nullable: true),
                    Modify = table.Column<bool>(type: "bit", nullable: true),
                    ProfileId = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    QuestionStatus = table.Column<int>(type: "int", nullable: true),
                    ScoringUser = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    StudentId = table.Column<int>(type: "int", nullable: true),
                    SubmitDate = table.Column<DateTime>(type: "datetime2", nullable: false),
                    TashrihiAnswerImage = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    TashrihiScore = table.Column<int>(type: "int", nullable: true),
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
    }
}
