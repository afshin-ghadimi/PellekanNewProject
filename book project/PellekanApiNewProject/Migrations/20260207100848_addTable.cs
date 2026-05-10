using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace PellekanApiNewProject.Migrations
{
    /// <inheritdoc />
    public partial class addTable : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "BookInfos",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    BookID = table.Column<int>(type: "int", nullable: false),
                    PrintNo = table.Column<int>(type: "int", nullable: false),
                    GradeID = table.Column<int>(type: "int", nullable: true),
                    CourseID = table.Column<int>(type: "int", nullable: true),
                    BookTitle = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    BookType = table.Column<int>(type: "int", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_BookInfos", x => x.Id);
                    table.ForeignKey(
                        name: "FK_BookInfos_Courses_CourseID",
                        column: x => x.CourseID,
                        principalTable: "Courses",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_BookInfos_Grades_GradeID",
                        column: x => x.GradeID,
                        principalTable: "Grades",
                        principalColumn: "Id");
                });

            migrationBuilder.CreateTable(
                name: "KanoonBookExtraDates",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    BookInfoId = table.Column<int>(type: "int", nullable: false),
                    OrderId = table.Column<int>(type: "int", nullable: false),
                    LevelId = table.Column<int>(type: "int", nullable: false),
                    PeriodTitle = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Subjects = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    KonkourBudegets = table.Column<int>(type: "int", nullable: false),
                    NorouzQCount = table.Column<int>(type: "int", nullable: false),
                    KonkourSelected = table.Column<bool>(type: "bit", nullable: false),
                    VideoId = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    PellekanExamId = table.Column<int>(type: "int", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_KanoonBookExtraDates", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "PlanTestDates",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    PlanTopicID = table.Column<int>(type: "int", nullable: false),
                    TestDate = table.Column<int>(type: "int", nullable: false),
                    Title = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    IsDefault = table.Column<int>(type: "int", nullable: false),
                    ActiveFrom = table.Column<DateTime>(type: "datetime2", nullable: true),
                    ActiveTo = table.Column<DateTime>(type: "datetime2", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_PlanTestDates", x => x.Id);
                    table.ForeignKey(
                        name: "FK_PlanTestDates_PlanTopics_PlanTopicID",
                        column: x => x.PlanTopicID,
                        principalTable: "PlanTopics",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "QuestionKanonBooks",
                columns: table => new
                {
                    QuestionKanonBookID = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    BookID = table.Column<int>(type: "int", nullable: false),
                    PrintNo = table.Column<int>(type: "int", nullable: false),
                    GradeID = table.Column<int>(type: "int", nullable: false),
                    CourseID = table.Column<int>(type: "int", nullable: false),
                    SubjectID = table.Column<int>(type: "int", nullable: true),
                    ObjectID = table.Column<int>(type: "int", nullable: true),
                    OrderID = table.Column<int>(type: "int", nullable: true),
                    QuestionNo = table.Column<int>(type: "int", nullable: false),
                    Key = table.Column<int>(type: "int", nullable: false),
                    EntryDate = table.Column<DateTime>(type: "datetime2", nullable: false),
                    SubjectTitle = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    PeriodNumber = table.Column<int>(type: "int", nullable: true),
                    LevelID = table.Column<int>(type: "int", nullable: true),
                    Duration = table.Column<int>(type: "int", nullable: false),
                    Description = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    NotebookNumber = table.Column<int>(type: "int", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_QuestionKanonBooks", x => x.QuestionKanonBookID);
                    table.ForeignKey(
                        name: "FK_QuestionKanonBooks_Courses_CourseID",
                        column: x => x.CourseID,
                        principalTable: "Courses",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_QuestionKanonBooks_Grades_GradeID",
                        column: x => x.GradeID,
                        principalTable: "Grades",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "TestCourseGrades",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    GradeId = table.Column<int>(type: "int", nullable: false),
                    CrsId = table.Column<int>(type: "int", nullable: false),
                    CrsName = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    GeneralTitle = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    ParentId = table.Column<int>(type: "int", nullable: false),
                    ParentTitle = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    AuxiliaryGradeId = table.Column<int>(type: "int", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_TestCourseGrades", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "KanoonBookAnswerSheets",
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
                    table.PrimaryKey("PK_KanoonBookAnswerSheets", x => x.KanoonBookAnswerSheetID);
                    table.ForeignKey(
                        name: "FK_KanoonBookAnswerSheets_AspNetUsers_UserID",
                        column: x => x.UserID,
                        principalTable: "AspNetUsers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_KanoonBookAnswerSheets_BookInfos_BookInfoID",
                        column: x => x.BookInfoID,
                        principalTable: "BookInfos",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_KanoonBookAnswerSheets_Grades_GradeID",
                        column: x => x.GradeID,
                        principalTable: "Grades",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_BookInfos_CourseID",
                table: "BookInfos",
                column: "CourseID");

            migrationBuilder.CreateIndex(
                name: "IX_BookInfos_GradeID",
                table: "BookInfos",
                column: "GradeID");

            migrationBuilder.CreateIndex(
                name: "IX_KanoonBookAnswerSheets_BookInfoID",
                table: "KanoonBookAnswerSheets",
                column: "BookInfoID");

            migrationBuilder.CreateIndex(
                name: "IX_KanoonBookAnswerSheets_GradeID",
                table: "KanoonBookAnswerSheets",
                column: "GradeID");

            migrationBuilder.CreateIndex(
                name: "IX_KanoonBookAnswerSheets_UserID",
                table: "KanoonBookAnswerSheets",
                column: "UserID");

            migrationBuilder.CreateIndex(
                name: "IX_PlanTestDates_PlanTopicID",
                table: "PlanTestDates",
                column: "PlanTopicID");

            migrationBuilder.CreateIndex(
                name: "IX_QuestionKanonBooks_CourseID",
                table: "QuestionKanonBooks",
                column: "CourseID");

            migrationBuilder.CreateIndex(
                name: "IX_QuestionKanonBooks_GradeID",
                table: "QuestionKanonBooks",
                column: "GradeID");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "KanoonBookAnswerSheets");

            migrationBuilder.DropTable(
                name: "KanoonBookExtraDates");

            migrationBuilder.DropTable(
                name: "PlanTestDates");

            migrationBuilder.DropTable(
                name: "QuestionKanonBooks");

            migrationBuilder.DropTable(
                name: "TestCourseGrades");

            migrationBuilder.DropTable(
                name: "BookInfos");
        }
    }
}
