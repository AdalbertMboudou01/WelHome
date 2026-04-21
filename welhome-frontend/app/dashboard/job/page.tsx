"use client"

import { useState } from "react"
import useSWR from "swr"
import { PageHeader } from "@/components/page-header"
import { GridSkeleton } from "@/components/loading-skeleton"
import { EmptyState } from "@/components/empty-state"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Briefcase,
  ArrowRight,
  MapPin,
  Clock,
  Building,
  RefreshCw,
} from "lucide-react"
import Link from "next/link"
import { fetchers } from "@/lib/api"
import type { StudentJob } from "@/lib/types"

// ─── Liens utiles ────────────────────────────────────────────────────────────

const USEFUL_LINKS = [
  {
    name: "Indeed",
    href: "https://fr.indeed.com/jobs?q=temps+partiel&jt=parttime",
    emoji: "🔍",
    description: "Le moteur de recherche d'emploi le plus utilisé en France",
  },
  {
    name: "HelloWork",
    href: "https://www.hellowork.com/fr-fr/emploi/recherche.html?k=temps+partiel",
    emoji: "👋",
    description: "Offres d'emploi et alternances, très actif sur le temps partiel",
  },
  {
    name: "StudentJob",
    href: "https://www.studentjob.fr",
    emoji: "🎓",
    description: "Plateforme 100 % dédiée aux jobs étudiants en France",
  },
  {
    name: "JobEtudiant",
    href: "https://www.jobetudiant.net",
    emoji: "📚",
    description: "Petits boulots, jobs d'été et missions ponctuelles",
  },
  {
    name: "JobTeaser",
    href: "https://www.jobteaser.com/fr/job-offers",
    emoji: "🚀",
    description: "Emplois et stages pour étudiants et jeunes diplômés",
  },
  {
    name: "LinkedIn Jobs",
    href: "https://www.linkedin.com/jobs/search/?f_WT=2&keywords=temps%20partiel",
    emoji: "💼",
    description: "Réseau professionnel avec des milliers d'offres locales",
  },
  {
    name: "Adzuna",
    href: "https://www.adzuna.fr/search?q=temps+partiel+etudiant",
    emoji: "📡",
    description: "Agrégateur d'offres d'emploi toutes sources confondues",
  },
  {
    name: "APEC",
    href: "https://www.apec.fr/candidat/recherche-emploi.html/emploi",
    emoji: "🏛️",
    description: "Emplois étudiants et premiers emplois cadres",
  },
]

// ─── Filtres contrat ──────────────────────────────────────────────────────────

const CONTRACT_FILTERS = [
  { id: "all",     label: "Toutes les offres" },
  { id: "partiel", label: "Temps partiel" },
  { id: "cdd",     label: "CDD" },
  { id: "interim", label: "Intérim" },
  { id: "saisonnier", label: "Saisonnier" },
]

function matchesFilter(job: StudentJob, filter: string): boolean {
  if (filter === "all") return true
  const ct = job.contractType.toLowerCase()
  const wt = job.workTime.toLowerCase()
  if (filter === "partiel")    return wt.includes("partiel")
  if (filter === "cdd")        return ct.includes("déterminée") || ct.includes("cdd")
  if (filter === "interim")    return ct.includes("intérim") || ct.includes("interim") || ct.includes("mission")
  if (filter === "saisonnier") return ct.includes("saisonnier") || ct.includes("saison")
  return true
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function JobPage() {
  const [activeFilter, setActiveFilter] = useState("all")

  // Profil utilisateur → ville
  const { data: currentUser } = useSWR("current-user", fetchers.currentUser)
  const userCity     = currentUser?.ville?.nom
  const userCodeInsee = currentUser?.ville?.codeInsee

  // Offres France Travail
  const {
    data: externalData,
    isLoading,
    mutate,
  } = useSWR(
    userCity ? `external-jobs-${userCity}` : null,
    () => fetchers.externalJobs(userCity!, userCodeInsee)
  )

  const allJobs: StudentJob[] = externalData?.jobs ?? []
  const externalError         = externalData?.meta?.error
  const filtered              = allJobs.filter(j => matchesFilter(j, activeFilter))

  // Comptes par filtre (pour badges)
  const counts = Object.fromEntries(
    CONTRACT_FILTERS.map(f => [f.id, allJobs.filter(j => matchesFilter(j, f.id)).length])
  )

  return (
    <div className="min-h-screen">
      <PageHeader
        title="Jobs étudiants"
        description="Offres temps partiel compatibles avec vos études"
      />

      <div className="p-4 lg:p-8 space-y-6">

        {/* ── Bandeau info ── */}
        <Card className="border border-emerald-100 dark:border-border bg-emerald-50/30 dark:bg-muted/50">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-lg bg-emerald-50 dark:bg-muted flex items-center justify-center text-emerald-400 dark:text-muted-foreground shrink-0">
                <Briefcase className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-medium text-foreground">
                  Temps de travail autorisé
                </h3>
                <p className="text-sm text-muted-foreground mt-1">
                  En tant qu&apos;étudiant étranger, vous pouvez travailler jusqu&apos;à{" "}
                  <span className="font-medium text-foreground">964 heures / an</span>{" "}
                  (≈ 20 h/semaine). Vérifiez que votre titre de séjour vous y autorise.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* ── En-tête section + stats ── */}
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div>
            <h2 className="text-base font-medium text-foreground">
              Offres en direct
              {userCity && (
                <span className="text-sm font-normal text-muted-foreground ml-2">
                  — département {userCity}
                </span>
              )}
            </h2>
            {!isLoading && allJobs.length > 0 && (
              <p className="text-xs text-muted-foreground mt-0.5">
                {allJobs.length} offre{allJobs.length > 1 ? "s" : ""} étudiantes trouvées
              </p>
            )}
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">Source : France Travail</span>
            {!isLoading && (
              <button
                onClick={() => mutate()}
                className="text-muted-foreground hover:text-foreground transition-colors"
                title="Actualiser"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* ── Filtres contrat ── */}
        {!isLoading && allJobs.length > 0 && (
          <div className="flex items-center gap-2 overflow-x-auto pb-1 -mt-2">
            {CONTRACT_FILTERS.map(f => (
              <Button
                key={f.id}
                variant={activeFilter === f.id ? "default" : "outline"}
                size="sm"
                onClick={() => setActiveFilter(f.id)}
                className="shrink-0 gap-1.5"
              >
                {f.label}
                {counts[f.id] > 0 && counts[f.id] !== allJobs.length && (
                  <span className={`text-xs rounded-full px-1.5 py-0.5 ${
                    activeFilter === f.id
                      ? "bg-white/20 text-white"
                      : "bg-muted text-muted-foreground"
                  }`}>
                    {counts[f.id]}
                  </span>
                )}
              </Button>
            ))}
          </div>
        )}

        {/* ── Contenu principal ── */}
        {!userCity ? (
          <GridSkeleton count={6} />
        ) : isLoading ? (
          <GridSkeleton count={6} />
        ) : externalError ? (
          <Card className="border border-amber-100 dark:border-border bg-amber-50/30 dark:bg-muted/50">
            <CardContent className="p-4 text-sm text-muted-foreground">
              {externalError.includes("TODO") ? (
                <>
                  <span className="font-medium text-foreground">Clé API manquante.</span>{" "}
                  Configurez{" "}
                  <code className="text-xs bg-muted px-1 py-0.5 rounded">FRANCE_TRAVAIL_CLIENT_ID</code>{" "}
                  et{" "}
                  <code className="text-xs bg-muted px-1 py-0.5 rounded">FRANCE_TRAVAIL_CLIENT_SECRET</code>{" "}
                  dans <code className="text-xs bg-muted px-1 py-0.5 rounded">.env.local</code>.
                </>
              ) : (
                "Les offres France Travail sont temporairement indisponibles."
              )}
            </CardContent>
          </Card>
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={<Briefcase className="w-6 h-6" />}
            title={activeFilter !== "all" ? "Aucune offre dans ce filtre" : "Aucune offre trouvée"}
            description={
              activeFilter !== "all"
                ? "Essayez un autre filtre ou consultez toutes les offres."
                : `Aucune offre étudiant active sur France Travail pour ${userCity} en ce moment.`
            }
            action={
              activeFilter !== "all"
                ? { label: "Voir toutes les offres", onClick: () => setActiveFilter("all") }
                : undefined
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filtered.map(job => (
              <ExternalJobCard key={job.id} job={job} />
            ))}
          </div>
        )}

        {/* ── Liens utiles ── */}
        <section className="pt-4 border-t border-border">
          <h2 className="text-base font-medium text-foreground mb-4">Autres plateformes de recherche</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {USEFUL_LINKS.map(link => (
              <a
                key={link.href}
                href={link.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group"
              >
                <Card className="border border-border hover:border-primary/30 hover:shadow-sm transition-all h-full">
                  <CardContent className="p-3 flex items-start gap-2.5">
                    <div className="w-8 h-8 rounded-md bg-muted flex items-center justify-center shrink-0 text-base leading-none">
                      {link.emoji}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-foreground truncate group-hover:text-primary transition-colors">
                        {link.name}
                      </p>
                      <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5">
                        {link.description}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </a>
            ))}
          </div>
        </section>

        {/* ── Conseils ── */}
        <section className="pt-4 border-t border-border">
          <h2 className="text-base font-medium text-foreground mb-4">Conseils pratiques</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <Card className="border border-border">
              <CardContent className="p-4">
                <h3 className="text-sm font-medium text-foreground">CV en français</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Mettez en avant votre disponibilité, vos langues parlées et votre
                  motivation. L&apos;expérience est secondaire pour un job étudiant.
                </p>
              </CardContent>
            </Card>
            <Card className="border border-border">
              <CardContent className="p-4">
                <h3 className="text-sm font-medium text-foreground">Candidature spontanée</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Déposez votre CV directement dans les commerces et restaurants
                  proches de chez vous ou de votre école.
                </p>
              </CardContent>
            </Card>
            <Card className="border border-border">
              <CardContent className="p-4">
                <h3 className="text-sm font-medium text-foreground">Documents obligatoires</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Titre de séjour étudiant, passeport, RIB et numéro de sécurité
                  sociale sont demandés à l&apos;embauche.
                </p>
              </CardContent>
            </Card>
            <Card className="border border-border">
              <CardContent className="p-4">
                <h3 className="text-sm font-medium text-foreground">Limite annuelle</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Suivez vos heures : 964 h/an maximum. Au-delà, votre titre de
                  séjour étudiant peut être remis en question.
                </p>
              </CardContent>
            </Card>
          </div>
        </section>

      </div>
    </div>
  )
}

// ─── Carte offre ──────────────────────────────────────────────────────────────

function ExternalJobCard({ job }: { job: StudentJob }) {
  return (
    <Link href={`/dashboard/job/ext/${job.id}`} className="block group">
      <Card className="border border-border hover:border-emerald-300 dark:hover:border-emerald-700 transition-all hover:shadow-sm h-full">
        <CardContent className="p-4 flex flex-col gap-2 h-full">

          <div className="flex items-start justify-between gap-2">
            <h3 className="text-sm font-medium text-foreground leading-tight line-clamp-2 flex-1">
              {job.title}
            </h3>
            <ArrowRight className="w-3.5 h-3.5 text-muted-foreground group-hover:text-emerald-500 shrink-0 mt-0.5 transition-all group-hover:translate-x-0.5" />
          </div>

          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Building className="w-3 h-3 shrink-0" />
            <span className="truncate">{job.company}</span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {job.city && (
              <Badge variant="outline" className="text-xs gap-1 font-normal">
                <MapPin className="w-2.5 h-2.5" />
                {job.city}
              </Badge>
            )}
            {job.contractType && (
              <Badge variant="outline" className="text-xs font-normal">
                {job.contractType}
              </Badge>
            )}
            {job.workTime && (
              <Badge
                variant="outline"
                className="text-xs gap-1 font-normal text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800"
              >
                <Clock className="w-2.5 h-2.5" />
                {job.workTime}
              </Badge>
            )}
          </div>

          {job.salary && (
            <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
              {job.salary}
            </p>
          )}

          {job.descriptionSnippet && (
            <p className="text-xs text-muted-foreground line-clamp-2 mt-auto pt-1">
              {job.descriptionSnippet}
            </p>
          )}

        </CardContent>
      </Card>
    </Link>
  )
}
