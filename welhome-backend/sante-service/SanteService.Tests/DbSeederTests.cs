using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.EntityFrameworkCore;
using WelHome.Sante.Data;
using WelHome.Sante.Models;
using Xunit;

namespace WelHome.Sante.Tests;

public class DbSeederTests : IDisposable
{
    private readonly string _dbFile = Path.Combine(Path.GetTempPath(), $"sante_seed_{Guid.NewGuid():N}.db");

    public void Dispose()
    {
        Microsoft.Data.Sqlite.SqliteConnection.ClearAllPools();
        File.Delete(_dbFile);
    }

    private AppDbContext OpenDb()
    {
        var db = new AppDbContext(new DbContextOptionsBuilder<AppDbContext>().UseSqlite($"Data Source={_dbFile}").Options);
        db.Database.EnsureCreated();
        return db;
    }

    private static SanteGuide Guide(string slug, string url) => new()
    {
        Title = $"Titre {slug}",
        Summary = $"Résumé {slug}",
        SourceName = "source",
        SourceUrl = url,
        Category = "TEST",
        Slug = slug,
        ContentJson = """{"version":1}""",
    };

    /// <summary>Démarre le vrai service sur la base du test.</summary>
    private void StartService()
    {
        using var factory = new WebApplicationFactory<Program>().WithWebHostBuilder(b =>
        {
            b.UseEnvironment("Testing");
            b.UseSetting("Jwt:Secret", JwtTestToken.SharedSecret);
            b.UseSetting("ConnectionStrings:DefaultConnection", $"Data Source={_dbFile}");
        });
        using var client = factory.CreateClient();
    }

    [Fact]
    public void EmptyDatabase_IsSeeded_WithoutDeadLinks()
    {
        StartService();

        using var db = OpenDb();
        var urls = db.SanteGuides.Select(g => g.SourceUrl).ToList();
        Assert.Equal(5, urls.Count);
        Assert.Empty(urls.Intersect(DbSeeder.ReplacedLinks.Keys));
    }

    [Fact]
    public void ExistingDatabase_GetsNewLinks_WithoutLosingData()
    {
        var deadUrls = DbSeeder.ReplacedLinks.Keys.ToList();
        using (var db = OpenDb())
        {
            db.SanteGuides.AddRange(deadUrls.Select((url, i) => Guide($"fiche-{i}", url)));
            db.SaveChanges();
        }

        StartService();
        StartService(); // un redémarrage ne doit rien changer de plus

        using var after = OpenDb();
        var guides = after.SanteGuides.OrderBy(g => g.Id).ToList();
        Assert.Equal(deadUrls.Count, guides.Count);
        for (var i = 0; i < guides.Count; i++)
        {
            Assert.Equal(DbSeeder.ReplacedLinks[deadUrls[i]], (guides[i].SourceUrl, guides[i].SourceName));
            Assert.Equal($"fiche-{i}", guides[i].Slug);
            Assert.Equal($"Titre fiche-{i}", guides[i].Title);
            Assert.Equal($"Résumé fiche-{i}", guides[i].Summary);
            Assert.Equal("""{"version":1}""", guides[i].ContentJson);
        }
    }

    [Fact]
    public void ExistingDatabase_KeepsLinksEditedByHand()
    {
        const string editedUrl = "https://www.ameli.fr/etudiant/page-choisie-a-la-main";
        using (var db = OpenDb())
        {
            db.SanteGuides.Add(Guide("securite-sociale-etudiante-affiliation", editedUrl));
            db.SaveChanges();
        }

        StartService();

        using var after = OpenDb();
        Assert.Equal(editedUrl, Assert.Single(after.SanteGuides).SourceUrl);
    }

    [Theory]
    [InlineData("Host=127.0.0.1;Database=welhome_sante;Username=welhome")]
    [InlineData("Host=127.0.0.1;Database=welhome_sante;Username=welhome;Password=")]
    public void PostgreSqlWithoutPassword_RefusesToStart(string connectionString)
    {
        using var factory = new WebApplicationFactory<Program>().WithWebHostBuilder(b =>
        {
            b.UseEnvironment("Testing");
            b.UseSetting("Jwt:Secret", JwtTestToken.SharedSecret);
            b.UseSetting("ConnectionStrings:DefaultConnection", connectionString);
        });

        var error = Assert.Throws<InvalidOperationException>(() => factory.CreateClient());
        Assert.Contains("Mot de passe PostgreSQL manquant", error.Message, StringComparison.Ordinal);
    }
}
