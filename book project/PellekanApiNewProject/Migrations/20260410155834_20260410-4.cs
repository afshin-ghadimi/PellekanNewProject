using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace PellekanApiNewProject.Migrations
{
    /// <inheritdoc />
    public partial class _202604104 : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "QuestionQuant",
                table: "PackageItems",
                type: "int",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "QuestionQuant",
                table: "PackageItems");
        }
    }
}
