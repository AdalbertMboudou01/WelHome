using System.Net;
using System.Net.Http.Headers;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Xunit;

namespace WelHome.Sante.Tests;

public class SanteApiIntegrationTests : IDisposable
{
    private readonly string _dbFile;
    private readonly WebApplicationFactory<Program> _factory;
    private readonly HttpClient _client;

    public SanteApiIntegrationTests()
    {
        _dbFile = Path.Combine(Path.GetTempPath(), $"sante_test_{Guid.NewGuid():N}.db");
        _factory = new WebApplicationFactory<Program>().WithWebHostBuilder(b =>
        {
            b.UseEnvironment("Testing");
            b.UseSetting("Jwt:Secret", JwtTestToken.SharedSecret);
            b.UseSetting("ConnectionStrings:DefaultConnection", $"Data Source={_dbFile}");
        });
        _client = _factory.CreateClient(new WebApplicationFactoryClientOptions
        {
            AllowAutoRedirect = false,
        });
    }

    public void Dispose()
    {
        _client.Dispose();
        _factory.Dispose();
        try
        {
            if (File.Exists(_dbFile))
            {
                File.Delete(_dbFile);
            }
        }
        catch
        {
            // ignore
        }
    }

    [Fact]
    public async Task Health_Ok_WithoutAuth()
    {
        var res = await _client.GetAsync("/api/health");
        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        var body = await res.Content.ReadAsStringAsync();
        Assert.Contains("sante-service", body, StringComparison.Ordinal);
    }

    [Fact]
    public async Task Ressources_Returns401_WithoutToken()
    {
        var res = await _client.GetAsync("/api/sante/ressources");
        Assert.Equal(HttpStatusCode.Unauthorized, res.StatusCode);
    }

    [Fact]
    public async Task Ressources_Returns3Items_WithValidJwt()
    {
        _client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue(
            "Bearer",
            JwtTestToken.CreateBearer("etudiant@welhome.test"));

        var res = await _client.GetAsync("/api/sante/ressources");
        Assert.Equal(HttpStatusCode.OK, res.StatusCode);
        var body = await res.Content.ReadAsStringAsync();
        Assert.Contains("SECURITE_SOCIALE", body, StringComparison.Ordinal);
        Assert.Contains("VITALE", body, StringComparison.Ordinal);
    }

    [Fact]
    public async Task RessourceById_Returns404_WhenMissing()
    {
        _client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue(
            "Bearer",
            JwtTestToken.CreateBearer("etudiant@welhome.test"));

        var res = await _client.GetAsync("/api/sante/ressources/999999");
        Assert.Equal(HttpStatusCode.NotFound, res.StatusCode);
    }
}
