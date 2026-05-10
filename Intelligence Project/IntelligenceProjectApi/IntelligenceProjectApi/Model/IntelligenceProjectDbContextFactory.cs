using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;

namespace IntelligenceProjectApi.Model;

public class IntelligenceProjectDbContextFactory : IDesignTimeDbContextFactory<IntelligenceProjectDbContext>
{
    public IntelligenceProjectDbContext CreateDbContext(string[] args)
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
            configuration.GetConnectionString("IntelligenceProjectDb")
            ?? throw new InvalidOperationException("رشته اتصال 'PellekanDb' یافت نشد.");

        var optionsBuilder = new DbContextOptionsBuilder<IntelligenceProjectDbContext>();
        optionsBuilder.UseSqlServer(connectionString);

        return new IntelligenceProjectDbContext(optionsBuilder.Options);
    }
}
