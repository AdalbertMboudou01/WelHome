using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using WelHome.Sante.Data;

namespace WelHome.Sante.Controllers;

[ApiController]
[Authorize]
[Route("api/sante/ressources")]
public class SanteRessourcesController : ControllerBase
{
    private readonly AppDbContext _db;

    public SanteRessourcesController(AppDbContext db)
    {
        _db = db;
    }

    [HttpGet]
    public async Task<IActionResult> List(CancellationToken ct)
    {
        var items = await _db.SanteGuides
            .OrderBy(x => x.Id)
            .Select(x => new SanteGuideResponse(
                x.Id,
                x.Title,
                x.Summary,
                x.SourceName,
                x.SourceUrl,
                x.Category,
                x.Slug,
                x.ContentJson))
            .ToListAsync(ct);

        return Ok(items);
    }

    [HttpGet("by-slug/{slug}")]
    public async Task<IActionResult> GetBySlug(string slug, CancellationToken ct)
    {
        var row = await _db.SanteGuides.AsNoTracking().FirstOrDefaultAsync(x => x.Slug == slug, ct);
        if (row is null)
        {
            return NotFound();
        }

        return Ok(new SanteGuideResponse(
            row.Id,
            row.Title,
            row.Summary,
            row.SourceName,
            row.SourceUrl,
            row.Category,
            row.Slug,
            row.ContentJson));
    }

    [HttpGet("{id:long}")]
    public async Task<IActionResult> Get(long id, CancellationToken ct)
    {
        var row = await _db.SanteGuides.AsNoTracking().FirstOrDefaultAsync(x => x.Id == id, ct);
        if (row is null)
        {
            return NotFound();
        }

        return Ok(new SanteGuideResponse(
            row.Id,
            row.Title,
            row.Summary,
            row.SourceName,
            row.SourceUrl,
            row.Category,
            row.Slug,
            row.ContentJson));
    }

    private sealed record SanteGuideResponse(
        long Id,
        string Title,
        string? Summary,
        string SourceName,
        string SourceUrl,
        string Category,
        string? Slug,
        string? ContentJson);
}
