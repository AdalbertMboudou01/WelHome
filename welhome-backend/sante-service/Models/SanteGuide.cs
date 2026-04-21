namespace WelHome.Sante.Models;

public class SanteGuide
{
    public long Id { get; set; }
    public required string Title { get; set; }
    public string? Summary { get; set; }
    public required string SourceName { get; set; }
    public required string SourceUrl { get; set; }
    public required string Category { get; set; }
    public string? Slug { get; set; }
    public string? ContentJson { get; set; }
}
