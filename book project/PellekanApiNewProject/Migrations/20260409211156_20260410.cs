using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace PellekanApiNewProject.Migrations
{
    /// <inheritdoc />
    public partial class _20260410 : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "CourseId",
                table: "Packages");

            migrationBuilder.DropColumn(
                name: "GradId",
                table: "Packages");

            migrationBuilder.DropColumn(
                name: "HasChild",
                table: "Packages");

            migrationBuilder.DropColumn(
                name: "ParentId",
                table: "Packages");

            migrationBuilder.DropColumn(
                name: "PlanTopicID",
                table: "Packages");

            migrationBuilder.AddColumn<int>(
                name: "PackageItemId",
                table: "OrderDetails",
                type: "int",
                nullable: true);

            migrationBuilder.CreateTable(
                name: "PackageItem",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Name = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    Description = table.Column<string>(type: "nvarchar(max)", nullable: false),
                    ProductId = table.Column<int>(type: "int", nullable: false),
                    GradeId = table.Column<int>(type: "int", nullable: false),
                    CourseID = table.Column<int>(type: "int", nullable: true),
                    ExamId = table.Column<int>(type: "int", nullable: true),
                    FinalPrice = table.Column<int>(type: "int", nullable: true),
                    IsActive = table.Column<bool>(type: "bit", nullable: false),
                    Discount = table.Column<int>(type: "int", nullable: true),
                    PackageId = table.Column<int>(type: "int", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_PackageItem", x => x.Id);
                    table.ForeignKey(
                        name: "FK_PackageItem_Packages_PackageId",
                        column: x => x.PackageId,
                        principalTable: "Packages",
                        principalColumn: "Id");
                });

            migrationBuilder.CreateIndex(
                name: "IX_PackageItem_PackageId",
                table: "PackageItem",
                column: "PackageId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "PackageItem");

            migrationBuilder.DropColumn(
                name: "PackageItemId",
                table: "OrderDetails");

            migrationBuilder.AddColumn<int>(
                name: "CourseId",
                table: "Packages",
                type: "int",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "GradId",
                table: "Packages",
                type: "int",
                nullable: true);

            migrationBuilder.AddColumn<bool>(
                name: "HasChild",
                table: "Packages",
                type: "bit",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "ParentId",
                table: "Packages",
                type: "int",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "PlanTopicID",
                table: "Packages",
                type: "int",
                nullable: true);
        }
    }
}
