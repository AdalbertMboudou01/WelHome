"use client"

import { useState, useEffect, useMemo, useCallback } from "react"
import { useRouter } from "next/navigation"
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
import { apiFetch, handleUnauthorized } from "@/lib/api"
import { mergeGuidesWithStatic } from "@/lib/sante-guide-static"

type Category = "all" | "assurance" | "soins" | "urgence" | "demarches"

const categories = [
  { id: "all" as const, label: "Tout" },
  { id: "assurance" as const, label: "Assurance" },
  { id: "soins" as const, label: "Soins" },
  { id: "urgence" as const, label: "Urgence" },
  { id: "demarches" as const, label: "Démarches" },
]

type SanteGuide = {
  id: number
  title: string
  summary: string | null
  sourceName: string
  sourceUrl: string
  category: string
  slug?: string | null
}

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
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(false)
  const [guides, setGuides] = useState<SanteGuide[]>([])
  const [activeCategory, setActiveCategory] = useState<Category>("all")

  const load = useCallback(async () => {
    setIsLoading(true)
    setError(false)
    try {
      const res = await apiFetch("/api/sante/ressources")
      if (handleUnauthorized(res)) {
        router.replace(`/login?next=${encodeURIComponent("/dashboard/sante")}`)
        return
      }
      if (!res.ok) {
        setError(true)
        return
      }
      const data = (await res.json()) as SanteGuide[]
      setGuides(Array.isArray(data) ? data : [])
    } catch {
      setError(true)
    } finally {
      setIsLoading(false)
    }
  }, [router])

  useEffect(() => {
    load()
  }, [load])

  /** API seule n’a souvent pas de lignes « soins » / « urgence » ; on complète avec les guides statiques WelHome. */
  const guidesMerged = useMemo(() => mergeGuidesWithStatic(guides), [guides])

  const filteredResources = useMemo(() => {
    if (activeCategory === "all") return guidesMerged
    return guidesMerged.filter((g) => santeCategoryToFilter(g.category) === activeCategory)
  }, [guidesMerged, activeCategory])

  if (error) {
    return (
      <div className="min-h-screen">
        <PageHeader title="Santé" description="Ressources et démarches santé" />
        <div className="p-4 lg:p-8">
          <ErrorState onRetry={load} />
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen">
      <PageHeader title="Santé" description="Tout ce qu'il faut savoir pour accéder aux soins en France" />

      <div className="p-4 lg:p-8 space-y-6">
        <Card className="border border-blue-100 dark:border-border bg-blue-50/30 dark:bg-muted/50">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-lg bg-blue-50 dark:bg-muted flex items-center justify-center text-blue-500 dark:text-muted-foreground flex-shrink-0">
                <Heart className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-medium text-foreground">Priorité : la Sécurité sociale</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Votre première démarche santé en France est de vous inscrire à la Sécurité sociale. Sans elle,
                  vos frais médicaux ne seront pas remboursés.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex items-center gap-2 overflow-x-auto pb-2">
          <Filter className="w-4 h-4 text-muted-foreground flex-shrink-0" />
          {categories.map((category) => (
            <Button
              key={category.id}
              variant={activeCategory === category.id ? "default" : "outline"}
              size="sm"
              onClick={() => setActiveCategory(category.id)}
              className="flex-shrink-0"
            >
              {category.label}
            </Button>
          ))}
        </div>

        {isLoading ? (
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
                <h3 className="text-sm font-medium text-foreground">Délai de carence</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Après votre inscription à la Sécurité sociale, comptez 2 à 4 semaines pour recevoir votre
                  numéro et votre attestation.
                </p>
              </CardContent>
            </Card>
            <Card className="border border-border">
              <CardContent className="p-4">
                <h3 className="text-sm font-medium text-foreground">Tiers payant</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Avec la carte vitale et une mutuelle, vous n&apos;avancez souvent rien chez le médecin.
                  Demandez le &quot;tiers payant&quot;.
                </p>
              </CardContent>
            </Card>
          </div>
        </section>
      </div>
    </div>
  )
}
