using System.Text;
using System.Text.Json;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Npgsql;
using WelHome.Sante;
using WelHome.Sante.Data;
using WelHome.Sante.Security;

// Avant CreateBuilder : `dotnet run` injecte souvent http://localhost:8083 (launchSettings), inaccessible depuis Docker.
// On remplace seulement si l’URL est absente ou en localhost/127.0.0.1 (ne pas écraser un port explicite type 0.0.0.0:19999).
if (!string.Equals(Environment.GetEnvironmentVariable("ASPNETCORE_ENVIRONMENT"), "Testing", StringComparison.Ordinal))
{
    var urls = Environment.GetEnvironmentVariable("ASPNETCORE_URLS");
    if (string.IsNullOrWhiteSpace(urls)
        || urls.Contains("localhost", StringComparison.OrdinalIgnoreCase)
        || urls.Contains("127.0.0.1", StringComparison.OrdinalIgnoreCase))
    {
        Environment.SetEnvironmentVariable("ASPNETCORE_URLS", "http://0.0.0.0:8083");
    }
}

WelHomeRootEnv.LoadJwtSecretFromMonorepoEnv();

var builder = WebApplication.CreateBuilder(args);

var jwtSecret = builder.Configuration["Jwt:Secret"] ?? builder.Configuration["JWT_SECRET"]
    ?? throw new InvalidOperationException("Configurez Jwt:Secret (ou JWT_SECRET).");
var keyBytes = JwtSigningKeyResolver.ResolveToBytes(jwtSecret);

builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.RequireHttpsMetadata = false;
        options.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = new SymmetricSecurityKey(keyBytes),
            ValidateIssuer = false,
            ValidateAudience = false,
            ValidateLifetime = true,
            ClockSkew = TimeSpan.FromMinutes(2),
        };
        options.Events = new JwtBearerEvents
        {
            OnAuthenticationFailed = ctx =>
            {
                var logger = ctx.HttpContext.RequestServices.GetRequiredService<ILoggerFactory>()
                    .CreateLogger("WelHome.Sante.JwtBearer");
                logger.LogWarning(ctx.Exception, "Échec de validation du JWT sur {Path}", ctx.Request.Path);
                return Task.CompletedTask;
            },
        };
    });
builder.Services.AddAuthorization();

var connectionString = builder.Configuration.GetConnectionString("DefaultConnection")
    ?? throw new InvalidOperationException(
        "ConnectionStrings__DefaultConnection manquant : définissez cette variable (voir .env.example).");
if (IsPostgreSqlConnectionString(connectionString)
    && string.IsNullOrWhiteSpace(new NpgsqlConnectionStringBuilder(connectionString).Password))
{
    throw new InvalidOperationException(
        "Mot de passe PostgreSQL manquant dans ConnectionStrings__DefaultConnection (voir .env.example).");
}
builder.Services.AddDbContext<AppDbContext>(o =>
{
    if (IsPostgreSqlConnectionString(connectionString))
    {
        o.UseNpgsql(connectionString);
    }
    else
    {
        o.UseSqlite(connectionString);
    }
});

static bool IsPostgreSqlConnectionString(string cs)
{
    if (cs.Contains("Host=", StringComparison.OrdinalIgnoreCase)) return true;
    if (cs.Contains("Server=", StringComparison.OrdinalIgnoreCase) && cs.Contains("Port=", StringComparison.OrdinalIgnoreCase)) return true;
    return cs.StartsWith("postgresql://", StringComparison.OrdinalIgnoreCase);
}

builder.Services.AddControllers()
    .AddJsonOptions(o =>
    {
        o.JsonSerializerOptions.PropertyNamingPolicy = JsonNamingPolicy.CamelCase;
    });
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

builder.Services.AddCors(o => o.AddDefaultPolicy(p => p
    .SetIsOriginAllowed(origin =>
        origin.StartsWith("http://localhost:", StringComparison.OrdinalIgnoreCase)
        || origin.StartsWith("http://127.0.0.1:", StringComparison.OrdinalIgnoreCase))
    .AllowAnyHeader()
    .AllowAnyMethod()
    .AllowCredentials()));

var app = builder.Build();

Directory.CreateDirectory("var");

using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    db.Database.EnsureCreated();
    if (db.Database.ProviderName?.Contains("Npgsql", StringComparison.OrdinalIgnoreCase) == true)
    {
        db.Database.ExecuteSqlRaw("""
            ALTER TABLE sante_guide ADD COLUMN IF NOT EXISTS slug VARCHAR(200);
            ALTER TABLE sante_guide ADD COLUMN IF NOT EXISTS content_json JSONB;
            """);
    }

    DbSeeder.Seed(db);
    DbSeeder.RepairLinks(db);
}

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

// Pas de redirection HTTPS en dev : souvent HTTP seulement sur 8083 ; évite des comportements inattendus derrière Nginx.
if (app.Environment.IsProduction())
{
    app.UseHttpsRedirection();
}
app.UseCors();
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();

app.Run();

public partial class Program { }
