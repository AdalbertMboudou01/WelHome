import Link from "next/link"
import { ArrowRight, Briefcase, Building2, ExternalLink, FileText, Heart, Lightbulb } from "lucide-react"
import { PageHeader } from "@/components/page-header"
import { ResourceCard } from "@/components/resource-card"
import { Card, CardContent } from "@/components/ui/card"

const quickAccessItems = [
  {
    title: "Santé",
    description: "Assurance maladie, médecins, pharmacies et démarches de santé",
    icon: <Heart className="w-5 h-5" />,
    href: "/dashboard/sante",
    color: "blue" as const,
  },
  {
    title: "Logement",
    description: "Trouver un logement, aides au loyer, contrats et garanties",
    icon: <Building2 className="w-5 h-5" />,
    href: "/dashboard/logement",
    color: "amber" as const,
  },
  {
    title: "Jobs étudiants",
    description: "Offres de jobs compatibles avec vos études",
    icon: <Briefcase className="w-5 h-5" />,
    href: "/dashboard/job",
    color: "emerald" as const,
  },
]

/* Affirmations vérifiées : suivi/docs/sources-sante.md */
const essentialSteps = [
  {
    title: "S'inscrire à la Sécurité sociale",
    description:
      "Étudiants internationaux : l'inscription se fait sur etudiant-etranger.ameli.fr, pour la prise en charge de vos frais de santé.",
    href: "/dashboard/sante/securite-sociale",
  },
  {
    title: "Valider son visa long séjour étudiant (VLS-TS)",
    description:
      "À faire en ligne dans les 3 mois suivant votre arrivée. Les citoyens de l'UE, de l'EEE et de Suisse ne sont pas concernés.",
    href: "https://www.service-public.gouv.fr/particuliers/vosdroits/F16162",
  },
  {
    title: "Ouvrir un compte bancaire",
    description:
      "Un RIB est demandé pour vos remboursements de santé. Si une banque refuse, la Banque de France peut en désigner une.",
    href: "https://www.service-public.gouv.fr/particuliers/vosdroits/F2417",
  },
  {
    title: "Assurer son logement",
    description:
      "Avec un bail d'habitation, le locataire doit être assuré au minimum contre l'incendie, l'explosion et le dégât des eaux.",
    href: "https://www.service-public.gouv.fr/particuliers/vosdroits/F31300",
  },
]

const linkClass =
  "inline-flex min-h-12 items-center gap-1.5 text-sm font-medium text-primary underline-offset-4 hover:underline"

function LearnMoreLink({ href, about }: { href: string; about: string }) {
  const external = href.startsWith("https:")
  const label = (
    <>
      En savoir plus
      <span className="sr-only">
        {" "}
        : {about}
        {external && " (site Service-Public, nouvel onglet)"}
      </span>
    </>
  )
  return external ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={linkClass}>
      {label}
      <ExternalLink className="h-4 w-4" aria-hidden />
    </a>
  ) : (
    <Link href={href} className={linkClass}>
      {label}
      <ArrowRight className="h-4 w-4" aria-hidden />
    </Link>
  )
}

export default function DashboardPage() {
  return (
    <div className="min-h-screen">
      <PageHeader
        title="Tableau de bord"
        description="Bienvenue sur WelHome, votre guide pour vivre en France"
      />

      <div className="p-4 lg:p-8 space-y-8">
        <Card className="border border-primary/20 bg-primary/5 dark:bg-primary/10">
          <CardContent className="p-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h2 className="text-lg font-medium text-foreground">Bonjour et bienvenue !</h2>
                <p className="text-sm text-muted-foreground mt-1">
                  Santé, logement, emploi : retrouvez ici vos premières démarches en France.
                </p>
              </div>
              <Link href="/dashboard/sante" className={linkClass}>
                Commencer par la santé
                <ArrowRight className="w-4 h-4" aria-hidden />
              </Link>
            </div>
          </CardContent>
        </Card>

        <section>
          <h2 className="text-lg font-medium text-foreground mb-4">Accès rapide</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {quickAccessItems.map((item) => (
              <ResourceCard key={item.title} {...item} />
            ))}
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <section className="lg:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <FileText className="w-5 h-5 text-primary" aria-hidden />
              <h2 className="text-lg font-medium text-foreground">Démarches essentielles</h2>
            </div>
            <ul className="space-y-3">
              {essentialSteps.map((step) => (
                <li key={step.title}>
                  <Card className="border border-border py-0">
                    <CardContent className="px-4 py-1 flex flex-col sm:flex-row sm:items-center gap-x-4">
                      <div className="flex-1 min-w-0 pt-2 sm:pb-2">
                        <h3 className="text-sm font-medium text-foreground">{step.title}</h3>
                        <p className="text-sm text-muted-foreground mt-0.5">{step.description}</p>
                      </div>
                      <div className="shrink-0">
                        <LearnMoreLink href={step.href} about={step.title} />
                      </div>
                    </CardContent>
                  </Card>
                </li>
              ))}
            </ul>
          </section>

          <section>
            <div className="flex items-center gap-2 mb-4">
              <Lightbulb className="w-5 h-5 text-primary" aria-hidden />
              <h2 className="text-lg font-medium text-foreground">Conseils utiles</h2>
            </div>
            <div className="space-y-3">
              <Card className="border border-border py-0">
                <CardContent className="px-4 pt-4 pb-1">
                  <h3 className="text-sm font-medium text-foreground">Aide au logement (APL)</h3>
                  <p className="text-sm text-muted-foreground mt-1 leading-relaxed">
                    Depuis le 1er juillet 2026, les étudiants hors UE, EEE et Suisse y ont droit seulement
                    s&apos;ils ont une bourse sur critères sociaux, exercent une activité professionnelle ou
                    sont en contrat d&apos;apprentissage ou de professionnalisation. Les réfugiés, les
                    apatrides et les conjoints d&apos;étudiants étrangers gardent ce droit.
                  </p>
                  <LearnMoreLink
                    href="https://www.service-public.gouv.fr/particuliers/vosdroits/F12006"
                    about="conditions de l'APL"
                  />
                </CardContent>
              </Card>
              <Card className="border border-border py-0">
                <CardContent className="p-4">
                  <h3 className="text-sm font-medium text-foreground">Conseil pratique</h3>
                  <p className="text-sm text-muted-foreground mt-1 leading-relaxed">
                    Gardez une copie de votre passeport, de votre titre de séjour et de vos attestations dans
                    un endroit sûr : elle vous aidera en cas de perte ou de vol.
                  </p>
                </CardContent>
              </Card>
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
