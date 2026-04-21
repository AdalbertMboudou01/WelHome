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
  MapPin,
  Building2,
  ExternalLink,
  Wifi,
  ShieldCheck,
} from "lucide-react"
import { fetchers } from "@/lib/api"
import type { CrousHousing } from "@/lib/types"

export default function CrousHousingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = use(params)

  const { data: currentUser } = useSWR("current-user", fetchers.currentUser)
  const userCity = currentUser?.ville?.nom

  const { data: externalData, isLoading } = useSWR(
    userCity ? `external-housing-${userCity}` : null,
    () => fetchers.externalHousing(userCity!)
  )

  const housing: CrousHousing | undefined = externalData?.housing.find(
    (h: CrousHousing) => h.id === id
  )

  // ── Chargement ───────────────────────────────────────────────────────────────
  if (!userCity || isLoading) {
    return (
      <div className="min-h-screen p-4 lg:p-8">
        <GridSkeleton count={4} />
      </div>
    )
  }

  // ── Résidence introuvable ────────────────────────────────────────────────────
  if (!housing) {
    return (
      <div className="min-h-screen p-4 lg:p-8">
        <Link
          href="/dashboard/logement"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Retour aux logements
        </Link>
        <Card className="border border-border">
          <CardContent className="p-6 text-center text-muted-foreground text-sm">
            Résidence introuvable ou données expirées.{" "}
            <Link href="/dashboard/logement" className="underline hover:text-foreground">
              Voir toutes les résidences
            </Link>
          </CardContent>
        </Card>
      </div>
    )
  }

  // ── Détail ───────────────────────────────────────────────────────────────────
  const rentLabel = housing.rentMin !== null
    ? `À partir de ${housing.rentMin} €/mois`
    : null

  const hasWifi = housing.services?.toLowerCase().includes("wifi")

  return (
    <div className="min-h-screen">
      <div className="p-4 lg:p-8 max-w-3xl mx-auto space-y-6">

        {/* Retour */}
        <Link
          href="/dashboard/logement"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Retour aux logements
        </Link>

        {/* Photo */}
        {housing.imageUrl && (
          <div className="w-full h-52 rounded-xl overflow-hidden bg-muted">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={housing.imageUrl}
              alt={housing.title}
              className="w-full h-full object-cover"
            />
          </div>
        )}

        {/* En-tête */}
        <div className="space-y-3">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-xl bg-amber-50 dark:bg-muted flex items-center justify-center text-amber-500 dark:text-muted-foreground shrink-0">
              <Building2 className="w-5 h-5" />
            </div>
            <div className="flex-1 min-w-0">
              <h1 className="text-xl font-semibold text-foreground leading-tight">
                {housing.title}
              </h1>
              <p className="text-sm text-muted-foreground mt-1">Résidence CROUS</p>
            </div>
          </div>

          {/* Badges */}
          <div className="flex flex-wrap gap-2">
            {housing.city && (
              <Badge variant="outline" className="gap-1 font-normal">
                <MapPin className="w-3 h-3" />
                {housing.city}{housing.postalCode ? ` (${housing.postalCode})` : ""}
              </Badge>
            )}
            {housing.accessibility && (
              <Badge variant="outline" className="font-normal text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-800">
                Accessible PMR
              </Badge>
            )}
            {hasWifi && (
              <Badge variant="outline" className="gap-1 font-normal text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800">
                <Wifi className="w-3 h-3" />
                Wifi
              </Badge>
            )}
            {rentLabel && (
              <Badge variant="outline" className="font-normal text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-800">
                {rentLabel}
              </Badge>
            )}
          </div>
        </div>

        {/* Description courte */}
        {housing.shortDesc && (
          <Card className="border border-border">
            <CardContent className="p-5">
              <h2 className="text-sm font-medium text-foreground mb-3">
                La résidence
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                {housing.shortDesc}
              </p>
            </CardContent>
          </Card>
        )}

        {/* Services */}
        {housing.services && (
          <Card className="border border-border">
            <CardContent className="p-5">
              <h2 className="text-sm font-medium text-foreground mb-3">
                Services disponibles
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-line">
                {housing.services}
              </p>
            </CardContent>
          </Card>
        )}

        {/* Adresse */}
        {housing.address && (
          <Card className="border border-border">
            <CardContent className="p-5">
              <h2 className="text-sm font-medium text-foreground mb-2">Adresse</h2>
              <p className="text-sm text-muted-foreground">{housing.address}</p>
            </CardContent>
          </Card>
        )}

        {/* Rappel APL */}
        <Card className="border border-amber-100 dark:border-border bg-amber-50/30 dark:bg-muted/50">
          <CardContent className="p-4 text-sm text-muted-foreground">
            <span className="font-medium text-foreground flex items-center gap-1.5 mb-1">
              <ShieldCheck className="w-4 h-4 text-amber-500" />
              Aide au logement (APL)
            </span>
            Les résidences CROUS sont éligibles aux APL de la CAF. Faites votre
            demande sur{" "}
            <a
              href="https://www.caf.fr"
              target="_blank"
              rel="noopener noreferrer"
              className="underline hover:text-foreground"
            >
              caf.fr
            </a>{" "}
            dès la signature du contrat.
          </CardContent>
        </Card>

        {/* Boutons */}
        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <Button asChild className="flex-1 gap-2">
            <a href={housing.officialUrl} target="_blank" rel="noopener noreferrer">
              Candidater sur Mon Logement Crous
              <ExternalLink className="w-4 h-4" />
            </a>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/dashboard/logement">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Retour aux logements
            </Link>
          </Button>
        </div>

        {/* Source */}
        <p className="text-xs text-muted-foreground text-center pb-4">
          Source : Open Data CROUS · ID résidence {housing.id}
        </p>

      </div>
    </div>
  )
}
