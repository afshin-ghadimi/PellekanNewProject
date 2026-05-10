using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace PellekanApiNewProject.Migrations
{
    /// <inheritdoc />
    public partial class _202604102 : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_PackageItem_Packages_PackageId",
                table: "PackageItem");

            migrationBuilder.DropPrimaryKey(
                name: "PK_PackageItem",
                table: "PackageItem");

            migrationBuilder.RenameTable(
                name: "PackageItem",
                newName: "PackageItems");

            migrationBuilder.RenameIndex(
                name: "IX_PackageItem_PackageId",
                table: "PackageItems",
                newName: "IX_PackageItems_PackageId");

            migrationBuilder.AddPrimaryKey(
                name: "PK_PackageItems",
                table: "PackageItems",
                column: "Id");

            migrationBuilder.CreateTable(
                name: "Comments",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    EntryDate = table.Column<DateTime>(type: "datetime2", nullable: false),
                    Rate = table.Column<int>(type: "int", nullable: false),
                    Description = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    ExamId = table.Column<int>(type: "int", nullable: true),
                    Statuse = table.Column<int>(type: "int", nullable: true),
                    Answer = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    AnswerUserId = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    AnswerDate = table.Column<DateTime>(type: "datetime2", nullable: true),
                    UserID = table.Column<string>(type: "nvarchar(max)", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Comments", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Comments_Exams_ExamId",
                        column: x => x.ExamId,
                        principalTable: "Exams",
                        principalColumn: "Id");
                });

            migrationBuilder.CreateIndex(
                name: "IX_Comments_ExamId",
                table: "Comments",
                column: "ExamId");

            migrationBuilder.AddForeignKey(
                name: "FK_PackageItems_Packages_PackageId",
                table: "PackageItems",
                column: "PackageId",
                principalTable: "Packages",
                principalColumn: "Id");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_PackageItems_Packages_PackageId",
                table: "PackageItems");

            migrationBuilder.DropTable(
                name: "Comments");

            migrationBuilder.DropPrimaryKey(
                name: "PK_PackageItems",
                table: "PackageItems");

            migrationBuilder.RenameTable(
                name: "PackageItems",
                newName: "PackageItem");

            migrationBuilder.RenameIndex(
                name: "IX_PackageItems_PackageId",
                table: "PackageItem",
                newName: "IX_PackageItem_PackageId");

            migrationBuilder.AddPrimaryKey(
                name: "PK_PackageItem",
                table: "PackageItem",
                column: "Id");

            migrationBuilder.AddForeignKey(
                name: "FK_PackageItem_Packages_PackageId",
                table: "PackageItem",
                column: "PackageId",
                principalTable: "Packages",
                principalColumn: "Id");
        }
    }
}
