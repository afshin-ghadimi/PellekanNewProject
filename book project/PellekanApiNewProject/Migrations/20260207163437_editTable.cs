using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace PellekanApiNewProject.Migrations
{
    /// <inheritdoc />
    public partial class editTable : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "CourseTitle",
                table: "QuestionKanonBooks",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "ObjectTitle",
                table: "QuestionKanonBooks",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "CourseIds",
                table: "KanoonBookExtraDates",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "CourseTitle",
                table: "KanoonBookExtraDates",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "ObjectIds",
                table: "KanoonBookExtraDates",
                type: "nvarchar(max)",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<int>(
                name: "Duration",
                table: "BookInfos",
                type: "int",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<DateTime>(
                name: "EndDate",
                table: "BookInfos",
                type: "datetime2",
                nullable: false,
                defaultValue: new DateTime(1, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified));

            migrationBuilder.AddColumn<DateTime>(
                name: "StartDate",
                table: "BookInfos",
                type: "datetime2",
                nullable: false,
                defaultValue: new DateTime(1, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified));
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "CourseTitle",
                table: "QuestionKanonBooks");

            migrationBuilder.DropColumn(
                name: "ObjectTitle",
                table: "QuestionKanonBooks");

            migrationBuilder.DropColumn(
                name: "CourseIds",
                table: "KanoonBookExtraDates");

            migrationBuilder.DropColumn(
                name: "CourseTitle",
                table: "KanoonBookExtraDates");

            migrationBuilder.DropColumn(
                name: "ObjectIds",
                table: "KanoonBookExtraDates");

            migrationBuilder.DropColumn(
                name: "Duration",
                table: "BookInfos");

            migrationBuilder.DropColumn(
                name: "EndDate",
                table: "BookInfos");

            migrationBuilder.DropColumn(
                name: "StartDate",
                table: "BookInfos");
        }
    }
}
