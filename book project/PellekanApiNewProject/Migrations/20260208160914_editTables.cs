using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace PellekanApiNewProject.Migrations
{
    /// <inheritdoc />
    public partial class editTables : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "Duration",
                table: "BookInfos");

            migrationBuilder.DropColumn(
                name: "EndDate",
                table: "BookInfos");

            migrationBuilder.DropColumn(
                name: "StartDate",
                table: "BookInfos");

            migrationBuilder.AddColumn<int>(
                name: "BookInfoId",
                table: "PishraftVideos",
                type: "int",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "LevelId",
                table: "PishraftVideos",
                type: "int",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "OrderId",
                table: "PishraftVideos",
                type: "int",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "Duration",
                table: "KanoonBookExtraDates",
                type: "int",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<DateTime>(
                name: "EndDate",
                table: "KanoonBookExtraDates",
                type: "datetime2",
                nullable: false,
                defaultValue: new DateTime(1, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified));

            migrationBuilder.AddColumn<DateTime>(
                name: "StartDate",
                table: "KanoonBookExtraDates",
                type: "datetime2",
                nullable: false,
                defaultValue: new DateTime(1, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified));
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "BookInfoId",
                table: "PishraftVideos");

            migrationBuilder.DropColumn(
                name: "LevelId",
                table: "PishraftVideos");

            migrationBuilder.DropColumn(
                name: "OrderId",
                table: "PishraftVideos");

            migrationBuilder.DropColumn(
                name: "Duration",
                table: "KanoonBookExtraDates");

            migrationBuilder.DropColumn(
                name: "EndDate",
                table: "KanoonBookExtraDates");

            migrationBuilder.DropColumn(
                name: "StartDate",
                table: "KanoonBookExtraDates");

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
    }
}
