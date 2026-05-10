using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;

namespace PellekanApiNewProject.Model;

public class PellekanDbContextFactory : IDesignTimeDbContextFactory<PellekanDbContext>
{
    public PellekanDbContext CreateDbContext(string[] args)
    {
        var basePath = Directory.GetCurrentDirectory();
        var environment = Environment.GetEnvironmentVariable("ASPNETCORE_ENVIRONMENT");

        var configuration = new ConfigurationBuilder()
            .SetBasePath(basePath)
            .AddJsonFile("appsettings.json", optional: false)
            .AddJsonFile($"appsettings.{environment}.json", optional: true)
            .AddEnvironmentVariables()
            .Build();

        var connectionString =
            configuration.GetConnectionString("PellekanDb")
            ?? throw new InvalidOperationException("رشته اتصال 'PellekanDb' یافت نشد.");

        var optionsBuilder = new DbContextOptionsBuilder<PellekanDbContext>();
        optionsBuilder.UseSqlServer(connectionString);

        return new PellekanDbContext(optionsBuilder.Options);
    }
}
