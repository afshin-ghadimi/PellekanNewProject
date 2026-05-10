using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace PellekanApiNewProject.Migrations
{
    /// <inheritdoc />
    public partial class addnewTable20260226 : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_ComprehensiveTests_TestGroup_TestGroupId",
                table: "ComprehensiveTests");

            migrationBuilder.DropForeignKey(
                name: "FK_CourseGrade_Courses_CourseId",
                table: "CourseGrade");

            migrationBuilder.DropForeignKey(
                name: "FK_CourseGrade_Grades_GradeId",
                table: "CourseGrade");

            migrationBuilder.DropForeignKey(
                name: "FK_CoursePackage_Courses_CourseId",
                table: "CoursePackage");

            migrationBuilder.DropForeignKey(
                name: "FK_CoursePackage_Grades_GradeId",
                table: "CoursePackage");

            migrationBuilder.DropForeignKey(
                name: "FK_Courses_GeneralCourse_GeneralCourseId",
                table: "Courses");

            migrationBuilder.DropForeignKey(
                name: "FK_Grades_EducationPeriod_EducationPeriodId",
                table: "Grades");

            migrationBuilder.DropForeignKey(
                name: "FK_OrderDetails_Package_PackageId",
                table: "OrderDetails");

            migrationBuilder.DropForeignKey(
                name: "FK_Package_AspNetUsers_TeacherUserID",
                table: "Package");

            migrationBuilder.DropForeignKey(
                name: "FK_Package_TestPlanType_TestPlanTypeID",
                table: "Package");

            migrationBuilder.DropPrimaryKey(
                name: "PK_TestPlanType",
                table: "TestPlanType");

            migrationBuilder.DropPrimaryKey(
                name: "PK_TestGroup",
                table: "TestGroup");

            migrationBuilder.DropPrimaryKey(
                name: "PK_Package",
                table: "Package");

            migrationBuilder.DropPrimaryKey(
                name: "PK_GeneralCourse",
                table: "GeneralCourse");

            migrationBuilder.DropPrimaryKey(
                name: "PK_EducationPeriod",
                table: "EducationPeriod");

            migrationBuilder.DropPrimaryKey(
                name: "PK_CoursePackage",
                table: "CoursePackage");

            migrationBuilder.DropPrimaryKey(
                name: "PK_CourseGrade",
                table: "CourseGrade");

            migrationBuilder.RenameTable(
                name: "TestPlanType",
                newName: "TestPlanTypes");

            migrationBuilder.RenameTable(
                name: "TestGroup",
                newName: "TestGroups");

            migrationBuilder.RenameTable(
                name: "Package",
                newName: "Packages");

            migrationBuilder.RenameTable(
                name: "GeneralCourse",
                newName: "GeneralCourses");

            migrationBuilder.RenameTable(
                name: "EducationPeriod",
                newName: "EducationPeriods");

            migrationBuilder.RenameTable(
                name: "CoursePackage",
                newName: "CoursePackages");

            migrationBuilder.RenameTable(
                name: "CourseGrade",
                newName: "CourseGrades");

            migrationBuilder.RenameIndex(
                name: "IX_Package_TestPlanTypeID",
                table: "Packages",
                newName: "IX_Packages_TestPlanTypeID");

            migrationBuilder.RenameIndex(
                name: "IX_Package_TeacherUserID",
                table: "Packages",
                newName: "IX_Packages_TeacherUserID");

            migrationBuilder.RenameIndex(
                name: "IX_CoursePackage_GradeId",
                table: "CoursePackages",
                newName: "IX_CoursePackages_GradeId");

            migrationBuilder.RenameIndex(
                name: "IX_CoursePackage_CourseId",
                table: "CoursePackages",
                newName: "IX_CoursePackages_CourseId");

            migrationBuilder.RenameIndex(
                name: "IX_CourseGrade_GradeId",
                table: "CourseGrades",
                newName: "IX_CourseGrades_GradeId");

            migrationBuilder.AddColumn<DateTime>(
                name: "RegisterDate",
                table: "AspNetUsers",
                type: "datetime2",
                nullable: false,
                defaultValue: new DateTime(1, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified));

            migrationBuilder.AddPrimaryKey(
                name: "PK_TestPlanTypes",
                table: "TestPlanTypes",
                column: "TestPlanTypeID");

            migrationBuilder.AddPrimaryKey(
                name: "PK_TestGroups",
                table: "TestGroups",
                column: "Id");

            migrationBuilder.AddPrimaryKey(
                name: "PK_Packages",
                table: "Packages",
                column: "Id");

            migrationBuilder.AddPrimaryKey(
                name: "PK_GeneralCourses",
                table: "GeneralCourses",
                column: "Id");

            migrationBuilder.AddPrimaryKey(
                name: "PK_EducationPeriods",
                table: "EducationPeriods",
                column: "Id");

            migrationBuilder.AddPrimaryKey(
                name: "PK_CoursePackages",
                table: "CoursePackages",
                column: "Id");

            migrationBuilder.AddPrimaryKey(
                name: "PK_CourseGrades",
                table: "CourseGrades",
                columns: new[] { "CourseId", "GradeId" });

            migrationBuilder.CreateTable(
                name: "AspNetUserRoles",
                columns: table => new
                {
                    UserId = table.Column<string>(type: "nvarchar(450)", nullable: false),
                    RoleId = table.Column<string>(type: "nvarchar(450)", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_AspNetUserRoles", x => new { x.UserId, x.RoleId });
                    table.ForeignKey(
                        name: "FK_AspNetUserRoles_AspNetRoles_RoleId",
                        column: x => x.RoleId,
                        principalTable: "AspNetRoles",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                    table.ForeignKey(
                        name: "FK_AspNetUserRoles_AspNetUsers_UserId",
                        column: x => x.UserId,
                        principalTable: "AspNetUsers",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateTable(
                name: "CourseHardLevelLimits",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    CourseId = table.Column<int>(type: "int", nullable: false),
                    EasyLimit = table.Column<int>(type: "int", nullable: false),
                    EasiestLimit = table.Column<int>(type: "int", nullable: false),
                    HardestLimit = table.Column<int>(type: "int", nullable: false),
                    HardLimit = table.Column<int>(type: "int", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_CourseHardLevelLimits", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "DuelExamsDetails",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    DuelExamId = table.Column<int>(type: "int", nullable: false),
                    InvitedUserId = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    InvitedName = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Status = table.Column<int>(type: "int", nullable: false),
                    EntryDate = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_DuelExamsDetails", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "DuelExamss",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    FirstExamId = table.Column<int>(type: "int", nullable: false),
                    InviterUserId = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Duration = table.Column<int>(type: "int", nullable: true),
                    ExpireDate = table.Column<DateTime>(type: "datetime2", nullable: false),
                    EntryDate = table.Column<DateTime>(type: "datetime2", nullable: false),
                    SecondExamId = table.Column<int>(type: "int", nullable: true),
                    DuelType = table.Column<int>(type: "int", nullable: false),
                    CorrectCount = table.Column<int>(type: "int", nullable: true),
                    WrongCount = table.Column<int>(type: "int", nullable: true),
                    WinnerUserId = table.Column<string>(type: "nvarchar(max)", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_DuelExamss", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "EditedQuestions",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    QuestionId = table.Column<int>(type: "int", nullable: false),
                    CrsId = table.Column<int>(type: "int", nullable: false),
                    Objid = table.Column<int>(type: "int", nullable: false),
                    QuestionBody = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    Choice1 = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    Choice2 = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    Choice3 = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    Choice4 = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    AnswerBody = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    IsHtml = table.Column<bool>(type: "bit", nullable: true),
                    RenderType = table.Column<int>(type: "int", nullable: true),
                    Questionpic = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    AnswerPic = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    IsRtl = table.Column<bool>(type: "bit", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_EditedQuestions", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "KanoonBookDates",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    BookInfoId = table.Column<int>(type: "int", nullable: false),
                    OrderId = table.Column<int>(type: "int", nullable: false),
                    LevelId = table.Column<int>(type: "int", nullable: false),
                    NoteBookNumber = table.Column<int>(type: "int", nullable: false),
                    TestDate = table.Column<DateTime>(type: "datetime2", nullable: false),
                    Title = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Description = table.Column<string>(type: "nvarchar(max)", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_KanoonBookDates", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "OnlineExamDetailes",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    TypeId = table.Column<int>(type: "int", nullable: true),
                    Examid = table.Column<int>(type: "int", nullable: true),
                    CourseId = table.Column<int>(type: "int", nullable: true),
                    SubjectId = table.Column<int>(type: "int", nullable: true),
                    ObjectId = table.Column<int>(type: "int", nullable: true),
                    IsActive = table.Column<int>(type: "int", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_OnlineExamDetailes", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "OnlineLevels",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    ExamId = table.Column<int>(type: "int", nullable: true),
                    GradeId = table.Column<int>(type: "int", nullable: true),
                    CourseId = table.Column<int>(type: "int", nullable: true),
                    Percentage = table.Column<int>(type: "int", nullable: true),
                    Level = table.Column<int>(type: "int", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_OnlineLevels", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "PellekanLikeQuestions",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    UserId = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Like = table.Column<bool>(type: "bit", nullable: false),
                    EntryDate = table.Column<DateTime>(type: "datetime2", nullable: false),
                    QuestionId = table.Column<int>(type: "int", nullable: false),
                    TestId = table.Column<int>(type: "int", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_PellekanLikeQuestions", x => x.Id);
                });

            migrationBuilder.CreateIndex(
                name: "IX_AspNetUserRoles_RoleId",
                table: "AspNetUserRoles",
                column: "RoleId");

            migrationBuilder.AddForeignKey(
                name: "FK_ComprehensiveTests_TestGroups_TestGroupId",
                table: "ComprehensiveTests",
                column: "TestGroupId",
                principalTable: "TestGroups",
                principalColumn: "Id");

            migrationBuilder.AddForeignKey(
                name: "FK_CourseGrades_Courses_CourseId",
                table: "CourseGrades",
                column: "CourseId",
                principalTable: "Courses",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_CourseGrades_Grades_GradeId",
                table: "CourseGrades",
                column: "GradeId",
                principalTable: "Grades",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_CoursePackages_Courses_CourseId",
                table: "CoursePackages",
                column: "CourseId",
                principalTable: "Courses",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_CoursePackages_Grades_GradeId",
                table: "CoursePackages",
                column: "GradeId",
                principalTable: "Grades",
                principalColumn: "Id");

            migrationBuilder.AddForeignKey(
                name: "FK_Courses_GeneralCourses_GeneralCourseId",
                table: "Courses",
                column: "GeneralCourseId",
                principalTable: "GeneralCourses",
                principalColumn: "Id");

            migrationBuilder.AddForeignKey(
                name: "FK_Grades_EducationPeriods_EducationPeriodId",
                table: "Grades",
                column: "EducationPeriodId",
                principalTable: "EducationPeriods",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_OrderDetails_Packages_PackageId",
                table: "OrderDetails",
                column: "PackageId",
                principalTable: "Packages",
                principalColumn: "Id");

            migrationBuilder.AddForeignKey(
                name: "FK_Packages_AspNetUsers_TeacherUserID",
                table: "Packages",
                column: "TeacherUserID",
                principalTable: "AspNetUsers",
                principalColumn: "Id");

            migrationBuilder.AddForeignKey(
                name: "FK_Packages_TestPlanTypes_TestPlanTypeID",
                table: "Packages",
                column: "TestPlanTypeID",
                principalTable: "TestPlanTypes",
                principalColumn: "TestPlanTypeID");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_ComprehensiveTests_TestGroups_TestGroupId",
                table: "ComprehensiveTests");

            migrationBuilder.DropForeignKey(
                name: "FK_CourseGrades_Courses_CourseId",
                table: "CourseGrades");

            migrationBuilder.DropForeignKey(
                name: "FK_CourseGrades_Grades_GradeId",
                table: "CourseGrades");

            migrationBuilder.DropForeignKey(
                name: "FK_CoursePackages_Courses_CourseId",
                table: "CoursePackages");

            migrationBuilder.DropForeignKey(
                name: "FK_CoursePackages_Grades_GradeId",
                table: "CoursePackages");

            migrationBuilder.DropForeignKey(
                name: "FK_Courses_GeneralCourses_GeneralCourseId",
                table: "Courses");

            migrationBuilder.DropForeignKey(
                name: "FK_Grades_EducationPeriods_EducationPeriodId",
                table: "Grades");

            migrationBuilder.DropForeignKey(
                name: "FK_OrderDetails_Packages_PackageId",
                table: "OrderDetails");

            migrationBuilder.DropForeignKey(
                name: "FK_Packages_AspNetUsers_TeacherUserID",
                table: "Packages");

            migrationBuilder.DropForeignKey(
                name: "FK_Packages_TestPlanTypes_TestPlanTypeID",
                table: "Packages");

            migrationBuilder.DropTable(
                name: "AspNetUserRoles");

            migrationBuilder.DropTable(
                name: "CourseHardLevelLimits");

            migrationBuilder.DropTable(
                name: "DuelExamsDetails");

            migrationBuilder.DropTable(
                name: "DuelExamss");

            migrationBuilder.DropTable(
                name: "EditedQuestions");

            migrationBuilder.DropTable(
                name: "KanoonBookDates");

            migrationBuilder.DropTable(
                name: "OnlineExamDetailes");

            migrationBuilder.DropTable(
                name: "OnlineLevels");

            migrationBuilder.DropTable(
                name: "PellekanLikeQuestions");

            migrationBuilder.DropPrimaryKey(
                name: "PK_TestPlanTypes",
                table: "TestPlanTypes");

            migrationBuilder.DropPrimaryKey(
                name: "PK_TestGroups",
                table: "TestGroups");

            migrationBuilder.DropPrimaryKey(
                name: "PK_Packages",
                table: "Packages");

            migrationBuilder.DropPrimaryKey(
                name: "PK_GeneralCourses",
                table: "GeneralCourses");

            migrationBuilder.DropPrimaryKey(
                name: "PK_EducationPeriods",
                table: "EducationPeriods");

            migrationBuilder.DropPrimaryKey(
                name: "PK_CoursePackages",
                table: "CoursePackages");

            migrationBuilder.DropPrimaryKey(
                name: "PK_CourseGrades",
                table: "CourseGrades");

            migrationBuilder.DropColumn(
                name: "RegisterDate",
                table: "AspNetUsers");

            migrationBuilder.RenameTable(
                name: "TestPlanTypes",
                newName: "TestPlanType");

            migrationBuilder.RenameTable(
                name: "TestGroups",
                newName: "TestGroup");

            migrationBuilder.RenameTable(
                name: "Packages",
                newName: "Package");

            migrationBuilder.RenameTable(
                name: "GeneralCourses",
                newName: "GeneralCourse");

            migrationBuilder.RenameTable(
                name: "EducationPeriods",
                newName: "EducationPeriod");

            migrationBuilder.RenameTable(
                name: "CoursePackages",
                newName: "CoursePackage");

            migrationBuilder.RenameTable(
                name: "CourseGrades",
                newName: "CourseGrade");

            migrationBuilder.RenameIndex(
                name: "IX_Packages_TestPlanTypeID",
                table: "Package",
                newName: "IX_Package_TestPlanTypeID");

            migrationBuilder.RenameIndex(
                name: "IX_Packages_TeacherUserID",
                table: "Package",
                newName: "IX_Package_TeacherUserID");

            migrationBuilder.RenameIndex(
                name: "IX_CoursePackages_GradeId",
                table: "CoursePackage",
                newName: "IX_CoursePackage_GradeId");

            migrationBuilder.RenameIndex(
                name: "IX_CoursePackages_CourseId",
                table: "CoursePackage",
                newName: "IX_CoursePackage_CourseId");

            migrationBuilder.RenameIndex(
                name: "IX_CourseGrades_GradeId",
                table: "CourseGrade",
                newName: "IX_CourseGrade_GradeId");

            migrationBuilder.AddPrimaryKey(
                name: "PK_TestPlanType",
                table: "TestPlanType",
                column: "TestPlanTypeID");

            migrationBuilder.AddPrimaryKey(
                name: "PK_TestGroup",
                table: "TestGroup",
                column: "Id");

            migrationBuilder.AddPrimaryKey(
                name: "PK_Package",
                table: "Package",
                column: "Id");

            migrationBuilder.AddPrimaryKey(
                name: "PK_GeneralCourse",
                table: "GeneralCourse",
                column: "Id");

            migrationBuilder.AddPrimaryKey(
                name: "PK_EducationPeriod",
                table: "EducationPeriod",
                column: "Id");

            migrationBuilder.AddPrimaryKey(
                name: "PK_CoursePackage",
                table: "CoursePackage",
                column: "Id");

            migrationBuilder.AddPrimaryKey(
                name: "PK_CourseGrade",
                table: "CourseGrade",
                columns: new[] { "CourseId", "GradeId" });

            migrationBuilder.AddForeignKey(
                name: "FK_ComprehensiveTests_TestGroup_TestGroupId",
                table: "ComprehensiveTests",
                column: "TestGroupId",
                principalTable: "TestGroup",
                principalColumn: "Id");

            migrationBuilder.AddForeignKey(
                name: "FK_CourseGrade_Courses_CourseId",
                table: "CourseGrade",
                column: "CourseId",
                principalTable: "Courses",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_CourseGrade_Grades_GradeId",
                table: "CourseGrade",
                column: "GradeId",
                principalTable: "Grades",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_CoursePackage_Courses_CourseId",
                table: "CoursePackage",
                column: "CourseId",
                principalTable: "Courses",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_CoursePackage_Grades_GradeId",
                table: "CoursePackage",
                column: "GradeId",
                principalTable: "Grades",
                principalColumn: "Id");

            migrationBuilder.AddForeignKey(
                name: "FK_Courses_GeneralCourse_GeneralCourseId",
                table: "Courses",
                column: "GeneralCourseId",
                principalTable: "GeneralCourse",
                principalColumn: "Id");

            migrationBuilder.AddForeignKey(
                name: "FK_Grades_EducationPeriod_EducationPeriodId",
                table: "Grades",
                column: "EducationPeriodId",
                principalTable: "EducationPeriod",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);

            migrationBuilder.AddForeignKey(
                name: "FK_OrderDetails_Package_PackageId",
                table: "OrderDetails",
                column: "PackageId",
                principalTable: "Package",
                principalColumn: "Id");

            migrationBuilder.AddForeignKey(
                name: "FK_Package_AspNetUsers_TeacherUserID",
                table: "Package",
                column: "TeacherUserID",
                principalTable: "AspNetUsers",
                principalColumn: "Id");

            migrationBuilder.AddForeignKey(
                name: "FK_Package_TestPlanType_TestPlanTypeID",
                table: "Package",
                column: "TestPlanTypeID",
                principalTable: "TestPlanType",
                principalColumn: "TestPlanTypeID");
        }
    }
}
