using Microsoft.EntityFrameworkCore;
using WelHome.Sante.Models;

namespace WelHome.Sante.Data;

public static class DbSeeder
{
    /// <summary>Liens morts (404) ou inadaptés → page officielle qui les remplace, avec le nom de sa source.</summary>
    public static readonly IReadOnlyDictionary<string, (string Url, string SourceName)> ReplacedLinks = new Dictionary<string, (string, string)>
    {
        ["https://www.ameli.fr/etudiant"] =
            ("https://www.ameli.fr/assure/droits-demarches/europe-international/protection-sociale-france/vous-venez-etudier-en-france", "ameli.fr"),
        ["https://www.service-public.fr/particuliers/vosdroits/F20596"] =
            ("https://www.service-public.gouv.fr/particuliers/vosdroits/F20314", "service-public.fr"),
        // F20739 ne concerne que la mutuelle d’entreprise des salariés.
        ["https://www.service-public.gouv.fr/particuliers/vosdroits/F20739"] =
            ("https://www.service-public.gouv.fr/particuliers/vosdroits/F20314", "service-public.fr"),
        ["https://www.service-public.fr/particuliers/vosdroits/F24009"] =
            ("https://www.service-public.gouv.fr/particuliers/vosdroits/F33954", "service-public.fr"),
        ["https://www.ameli.fr/assure/remboursements/medecin-traitant"] =
            ("https://www.service-public.gouv.fr/particuliers/vosdroits/F163", "service-public.fr"),
    };

    /// <summary>
    /// Corrige les liens des bases déjà remplies, que <see cref="Seed"/> ignore.
    /// Seules les fiches portant encore l’ancien lien exact changent ; rien n’est supprimé.
    /// </summary>
    public static void RepairLinks(AppDbContext db)
    {
        foreach (var (deadUrl, official) in ReplacedLinks)
        {
            db.SanteGuides
                .Where(g => g.SourceUrl == deadUrl)
                .ExecuteUpdate(set => set
                    .SetProperty(g => g.SourceUrl, official.Url)
                    .SetProperty(g => g.SourceName, official.SourceName));
        }
    }

    public static void Seed(AppDbContext db)
    {
        if (db.SanteGuides.Any())
        {
            return;
        }

        db.SanteGuides.AddRange(
            new SanteGuide
            {
                Title = "Sécurité sociale étudiante (affiliation)",
                Summary =
                    "L’affiliation à la Sécurité sociale est obligatoire pour les étudiants concernés ; "
                    + "les modalités exactes dépendent de votre situation. Vérifiez sur les sources officielles.",
                SourceName = "ameli.fr",
                SourceUrl = "https://www.ameli.fr/assure/droits-demarches/europe-international/protection-sociale-france/vous-venez-etudier-en-france",
                Category = "SECURITE_SOCIALE",
                Slug = "securite-sociale-etudiante-affiliation",
                ContentJson = """{"version":1,"steps":[{"title":"Vérifier votre situation","body":"Consultez ameli.fr pour les conditions d’affiliation."},{"title":"Télécharger ou compléter le dossier","body":"Suivez les instructions du site de l’Assurance Maladie."}]}""",
            },
            new SanteGuide
            {
                Title = "Carte Vitale et remboursements",
                Summary =
                    "Après affiliation, vous pouvez demander la Carte Vitale pour faciliter les remboursements de soins.",
                SourceName = "ameli.fr",
                SourceUrl = "https://www.ameli.fr/assure/remboursements/rembourse",
                Category = "VITALE",
                Slug = "carte-vitale-remboursements",
                ContentJson = null,
            },
            new SanteGuide
            {
                Title = "Complémentaire santé (mutuelle)",
                Summary =
                    "La complémentaire santé reste facultative mais peut couvrir le ticket modérateur et certains frais.",
                SourceName = "service-public.fr",
                SourceUrl = "https://www.service-public.gouv.fr/particuliers/vosdroits/F20314",
                Category = "MUTUELLE",
                Slug = "complementaire-sante-mutuelle",
                ContentJson = null,
            },
            // Libellés alignés sur le filtre frontend (santeCategoryToFilter : SOIN / MED / URGENCE / SAMU, etc.)
            new SanteGuide
            {
                Title = "Numéros d’urgence (15, 18, 112…)",
                Summary =
                    "En cas d’urgence vitale ou de danger, les numéros courts (15, 18, 17, 112) sont gratuits 24h/24.",
                SourceName = "service-public.fr",
                SourceUrl = "https://www.service-public.gouv.fr/particuliers/vosdroits/F33954",
                Category = "URGENCE_SAMU",
                Slug = "numeros-urgence",
                ContentJson = null,
            },
            new SanteGuide
            {
                Title = "Trouver un médecin traitant",
                Summary =
                    "Déclarer un médecin généraliste comme médecin traitant améliore vos remboursements pour les soins suivis.",
                SourceName = "service-public.fr",
                SourceUrl = "https://www.service-public.gouv.fr/particuliers/vosdroits/F163",
                Category = "SOINS_MEDECIN_TRAITANT",
                Slug = "medecin-traitant",
                ContentJson = null,
            });

        db.SaveChanges();
    }
}
