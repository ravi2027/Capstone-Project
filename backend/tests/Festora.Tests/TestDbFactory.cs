using Festora.Api.Data;
using Microsoft.Data.Sqlite;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;

namespace Festora.Tests;

public sealed class TestContextScope : IDisposable
{
    private readonly SqliteConnection _connection;
    public AppDbContext Db { get; }

    public TestContextScope()
    {
        _connection = new SqliteConnection("DataSource=:memory:");
        _connection.Open();

        var options = new DbContextOptionsBuilder<AppDbContext>()
            .UseSqlite(_connection)
            .Options;

        Db = new AppDbContext(options);
        Db.Database.EnsureCreated();
    }

    public static IConfiguration CreateJwtConfiguration()
    {
        var settings = new Dictionary<string, string?>
        {
            ["Jwt:Key"] = "TestSuperSecretJwtKeyForFestoraCapstone2026!",
            ["Jwt:Issuer"] = "Festora.Api",
            ["Jwt:Audience"] = "Festora.Client",
            ["Jwt:ExpiryMinutes"] = "60"
        };

        return new ConfigurationBuilder()
            .AddInMemoryCollection(settings)
            .Build();
    }

    public void Dispose()
    {
        Db.Dispose();
        _connection.Dispose();
    }
}
