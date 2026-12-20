"use client"

import { useState, useEffect, useMemo } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import useSWR from "swr"
import { EmergencyNumbers } from "@/components/emergency-numbers"
import { PageHeader } from "@/components/page-header"
import { ResourceCard } from "@/components/resource-card"
import { GridSkeleton } from "@/components/loading-skeleton"
import { ErrorState } from "@/components/error-state"
import { EmptyState } from "@/components/empty-state"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Heart,
  CreditCard,
  Stethoscope,
  Pill,
  FileHeart,
  ShieldCheck,
  Hospital,
  Phone,
  Filter,
  BookOpen,
} from "lucide-react"
import { fetchers, isSessionExpired } from "@/lib/api"
import { withNext } from "@/lib/safe-redirect"
import { mergeGuidesWithStatic } from "@/lib/sante-guide-static"

type Category = "all" | "assurance" | "soins" | "urgence" | "demarches"

const categories = [
  { id: "all" as const, label: "Tout" },
  { id: "assurance" as const, label: "Assurance" },
  { id: "soins" as const, label: "Soins" },
  { id: "urgence" as const, label: "Urgence" },
  { id: "demarches" as const, label: "Démarches" },
]

function santeCategoryToFilter(cat: string): Category {
  const u = cat.toUpperCase()
  if (u.includes("MUTUELLE") || u.includes("ASSURANCE") || u.includes("COMPLEMENT")) return "assurance"
  if (u.includes("URGENCE") || u.includes("PHARM") || u.includes("SAMU") || u.includes("POMPIER")) {
    return "urgence"
  }
  if (u.includes("SOIN") || u.includes("MED") || u.includes("HOSP") || u.includes("CENTRE")) return "soins"
  if (
    u.includes("SECURITE") ||
    u.includes("VITALE") ||
    u.includes("INSCRIPTION") ||
    u.includes("CARTE")
  ) {
    return "demarches"
  }
  return "demarches"
}

function iconForSanteCategory(cat: string) {
  const u = cat.toUpperCase()
  if (u.includes("SECURITE") || u.includes("CARTE") || u.includes("VITALE")) return <CreditCard className="w-5 h-5" />
  if (u.includes("MUTUELLE") || u.includes("ASSURANCE")) return <ShieldCheck className="w-5 h-5" />
  if (u.includes("MED") || u.includes("SOIN") || u.includes("STETH")) return <Stethoscope className="w-5 h-5" />
  if (u.includes("PHARM") || u.includes("PILL")) return <Pill className="w-5 h-5" />
  if (u.includes("AME") || u.includes("FILE")) return <FileHeart className="w-5 h-5" />
  if (u.includes("HOSP")) return <Hospital className="w-5 h-5" />
  if (u.includes("URGENCE") || u.includes("PHONE") || u.includes("SAMU")) return <Phone className="w-5 h-5" />
  if (u.includes("HEART") || u.includes("SOLIDAIRE")) return <Heart className="w-5 h-5" />
  return <BookOpen className="w-5 h-5" />
}

export default function SantePage() {
  const router = useRouter()
  const [activeCategory, setActiveCategory] = useState<Category>("all")
  const { data: guides, error, isLoading, mutate } = useSWR("sante-guides", fetchers.santeGuides)

  useEffect(() => {
    if (isSessionExpired(error)) router.replace(withNext("/login", "/dashboard/sante"))
  }, [error, router])

  /** Les guides WelHome sont dans le code : ils restent consultables si le service santé est en panne. */
  const guidesMerged = useMemo(() => mergeGuidesWithStatic(guides ?? []), [guides])

  const filteredResources = useMemo(() => {
    if (activeCategory === "all") return guidesMerged
    return guidesMerged.filter((g) => santeCategoryToFilter(g.category) === activeCategory)
  }, [guidesMerged, activeCategory])

  return (
    <div className="min-h-screen">
      <PageHeader title="Santé" description="Tout ce qu'il faut savoir pour accéder aux soins en France" />

      <div className="p-4 lg:p-8 space-y-6">
        <EmergencyNumbers />

        <Card className="border border-blue-100 dark:border-border bg-blue-50/30 dark:bg-muted/50">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-lg bg-blue-50 dark:bg-muted flex items-center justify-center text-blue-500 dark:text-muted-foreground flex-shrink-0">
                <Heart className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-sm font-medium text-foreground">Priorité : la Sécurité sociale</h2>
                <p className="text-sm text-muted-foreground mt-1">
                  Étudiant international ? Inscrivez-vous sur etudiant-etranger.ameli.fr pour que vos frais de
                  santé soient pris en charge. Avec une carte européenne d&apos;assurance maladie (CEAM) valable
                  toute l&apos;année universitaire, cette inscription n&apos;est pas nécessaire.
                </p>
                <Link
                  href="/dashboard/sante/securite-sociale"
                  className="inline-flex min-h-12 items-center text-sm font-medium text-primary underline-offset-4 hover:underline"
                >
                  Voir les étapes
                </Link>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex items-center gap-2 overflow-x-auto pb-2">
          <Filter className="w-4 h-4 text-muted-foreground flex-shrink-0" aria-hidden />
          {categories.map((category) => (
            <Button
              key={category.id}
              variant={activeCategory === category.id ? "default" : "outline"}
              aria-pressed={activeCategory === category.id}
              onClick={() => setActiveCategory(category.id)}
              className="h-12 flex-shrink-0"
            >
              {category.label}
            </Button>
          ))}
        </div>

        {error && (
          <div role="alert" className="rounded-lg border border-border">
            <ErrorState
              title="Certaines fiches sont indisponibles"
              description="Les guides ci-dessous restent consultables. Réessayez pour afficher le reste."
              onRetry={() => void mutate()}
            />
          </div>
        )}

        {isLoading && !error ? (
          <GridSkeleton count={6} />
        ) : filteredResources.length === 0 ? (
          <EmptyState
            icon={<Heart className="w-6 h-6" />}
            title="Aucune ressource"
            description="Aucune ressource ne correspond à cette catégorie."
            action={{
              label: "Voir tout",
              onClick: () => setActiveCategory("all"),
            }}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filteredResources.map((resource) => {
              const detailSlug = resource.slug?.trim() ? resource.slug.trim() : String(resource.id)
              return (
                <ResourceCard
                  key={resource.id}
                  title={resource.title}
                  description={resource.summary ?? ""}
                  icon={iconForSanteCategory(resource.category)}
                  href={`/dashboard/sante/${encodeURIComponent(detailSlug)}`}
                  color="blue"
                />
              )
            })}
          </div>
        )}

        <section className="mt-8">
          <h2 className="text-lg font-medium text-foreground mb-4">À retenir</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card className="border border-border">
              <CardContent className="p-4">
                <h3 className="text-sm font-medium text-foreground">Délai de traitement</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Vous recevez un numéro provisoire dès votre inscription à la Sécurité sociale. Le numéro
                  définitif arrive après la validation de votre dossier : le délai varie. Suivez-le dans votre
                  espace personnel.
                </p>
              </CardContent>
            </Card>
            <Card className="border border-border">
              <CardContent className="p-4">
                <h3 className="text-sm font-medium text-foreground">Tiers payant</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Il évite d&apos;avancer la part remboursée par l&apos;Assurance Maladie. Il est automatique avec
                  la Complémentaire santé solidaire. Sinon, le médecin peut le proposer sans y être obligé :
                  posez-lui la question.
                </p>
              </CardContent>
            </Card>
          </div>
        </section>
      </div>
    </div>
  )
}
