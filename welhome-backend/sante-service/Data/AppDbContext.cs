using Microsoft.EntityFrameworkCore;
using WelHome.Sante.Models;

namespace WelHome.Sante.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
    {
    }

    public DbSet<SanteGuide> SanteGuides => Set<SanteGuide>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<SanteGuide>(e =>
        {
            e.ToTable("sante_guide");
            e.HasKey(x => x.Id);
            e.Property(x => x.Title).HasMaxLength(255).IsRequired();
            e.Property(x => x.Summary);
            e.Property(x => x.SourceName).HasMaxLength(120).IsRequired();
            e.Property(x => x.SourceUrl).HasMaxLength(512).IsRequired();
            e.Property(x => x.Category).HasMaxLength(64).IsRequired();
            e.Property(x => x.Slug).HasColumnName("slug").HasMaxLength(200);
            e.Property(x => x.ContentJson).HasColumnName("content_json");
            e.HasIndex(x => x.Slug).HasDatabaseName("idx_sante_guide_slug").IsUnique();
        });
    }
}
