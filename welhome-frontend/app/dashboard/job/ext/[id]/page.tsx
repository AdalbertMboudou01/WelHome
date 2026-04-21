"use client"

import { use } from "react"
import useSWR from "swr"
import Link from "next/link"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { GridSkeleton } from "@/components/loading-skeleton"
import {
  ArrowLeft,
  Building,
  MapPin,
  Clock,
  Calendar,
  Euro,
  ExternalLink,
  Briefcase,
} from "lucide-react"
import { fetchers } from "@/lib/api"
import type { StudentJob } from "@/lib/types"

export default function ExternalJobDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = use(params)

  // Profil utilisateur → ville (même clé SWR que la liste)
  const { data: currentUser } = useSWR("current-user", fetchers.currentUser)
  const userCity      = currentUser?.ville?.nom
  const userCodeInsee = currentUser?.ville?.codeInsee

  // Récupère la liste depuis le cache SWR (déjà chargée sur la page précédente)
  const { data: externalData, isLoading } = useSWR(
    userCity ? `external-jobs-${userCity}` : null,
    () => fetchers.externalJobs(userCity!, userCodeInsee)
  )

  const job: StudentJob | undefined = externalData?.jobs.find(j => j.id === id)

  // ── Chargement ──────────────────────────────────────────────────────────────
  if (!userCity || isLoading) {
    return (
      <div className="min-h-screen p-4 lg:p-8">
        <GridSkeleton count={4} />
      </div>
    )
  }

  // ── Offre introuvable ───────────────────────────────────────────────────────
  if (!job) {
    return (
      <div className="min-h-screen p-4 lg:p-8">
        <Link
          href="/dashboard/job"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Retour aux offres
        </Link>
        <Card className="border border-border">
          <CardContent className="p-6 text-center text-muted-foreground text-sm">
            Offre introuvable ou expirée.{" "}
            <Link href="/dashboard/job" className="underline hover:text-foreground">
              Voir toutes les offres
            </Link>
          </CardContent>
        </Card>
      </div>
    )
  }

  // ── Détail ──────────────────────────────────────────────────────────────────
  const publishedDate = new Date(job.publishedAt).toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  })

  return (
    <div className="min-h-screen">
      <div className="p-4 lg:p-8 max-w-3xl mx-auto space-y-6">

        {/* Retour */}
        <Link
          href="/dashboard/job"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Retour aux offres
        </Link>

        {/* En-tête */}
        <div className="space-y-3">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-xl bg-emerald-50 dark:bg-muted flex items-center justify-center text-emerald-500 dark:text-muted-foreground shrink-0">
              <Briefcase className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <h1 className="text-xl font-semibold text-foreground leading-tight">
                {job.title}
              </h1>
              <div className="flex items-center gap-1.5 text-sm text-muted-foreground mt-1">
                <Building className="w-3.5 h-3.5 shrink-0" />
                <span>{job.company}</span>
              </div>
            </div>
          </div>

          {/* Badges infos clés */}
          <div className="flex flex-wrap gap-2">
            {job.city && (
              <Badge variant="outline" className="gap-1 font-normal">
                <MapPin className="w-3 h-3" />
                {job.city}{job.postalCode ? ` (${job.postalCode})` : ""}
              </Badge>
            )}
            {job.contractType && (
              <Badge variant="outline" className="font-normal">
                {job.contractType}
              </Badge>
            )}
            {job.workTime && (
              <Badge
                variant="outline"
                className="gap-1 font-normal text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800"
              >
                <Clock className="w-3 h-3" />
                {job.workTime}
              </Badge>
            )}
            {job.salary && (
              <Badge
                variant="outline"
                className="gap-1 font-normal text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800"
              >
                <Euro className="w-3 h-3" />
                {job.salary}
              </Badge>
            )}
            <Badge variant="outline" className="gap-1 font-normal text-muted-foreground">
              <Calendar className="w-3 h-3" />
              Publiée le {publishedDate}
            </Badge>
          </div>
        </div>

        {/* Description */}
        {job.description && (
          <Card className="border border-border">
            <CardContent className="p-5">
              <h2 className="text-sm font-medium text-foreground mb-3">
                Description du poste
              </h2>
              <div className="text-sm text-muted-foreground whitespace-pre-line leading-relaxed">
                {job.description}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Rappel légal */}
        <Card className="border border-emerald-100 dark:border-border bg-emerald-50/30 dark:bg-muted/50">
          <CardContent className="p-4 text-sm text-muted-foreground">
            <span className="font-medium text-foreground">Rappel : </span>
            En tant qu&apos;étudiant étranger, vous êtes limité à{" "}
            <span className="font-medium text-foreground">964 heures / an</span>{" "}
            (≈ 20 h/semaine). Vérifiez que votre titre de séjour autorise le travail.
          </CardContent>
        </Card>

        {/* Bouton postuler */}
        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <Button asChild className="flex-1 gap-2">
            <a href={job.sourceUrl} target="_blank" rel="noopener noreferrer">
              Postuler sur France Travail
              <ExternalLink className="w-4 h-4" />
            </a>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/dashboard/job">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Retour aux offres
            </Link>
          </Button>
        </div>

        {/* Source */}
        <p className="text-xs text-muted-foreground text-center pb-4">
          Source : France Travail · ID offre {job.id}
        </p>

      </div>
    </div>
  )
}
