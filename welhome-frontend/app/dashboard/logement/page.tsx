"use client"

import useSWR from "swr"
import { PageHeader } from "@/components/page-header"
import { GridSkeleton } from "@/components/loading-skeleton"
import { EmptyState } from "@/components/empty-state"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import {
  Building2,
  MapPin,
  ArrowRight,
  RefreshCw,
  Euro,
  Wifi,
  ShieldCheck,
} from "lucide-react"
import Link from "next/link"
import { fetchers } from "@/lib/api"
import type { CrousHousing } from "@/lib/types"

// ─── Liens utiles ─────────────────────────────────────────────────────────────

const USEFUL_LINKS = [
  {
    name: "Mon Logement Crous",
    href: "https://trouverunlogement.lescrous.fr/",
    emoji: "🏠",
    description: "Candidature officielle aux résidences universitaires CROUS",
  },
  {
    name: "Leboncoin",
    href: "https://www.leboncoin.fr/recherche?category=10&owner_type=private",
    emoji: "📢",
    description: "Location entre particuliers, le plus grand parc locatif de France",
  },
  {
    name: "SeLoger",
    href: "https://www.seloger.com/achat/appartements/",
    emoji: "🔑",
    description: "Appartements à louer avec photos et visites virtuelles",
  },
  {
    name: "PAP",
    href: "https://www.pap.fr/annonce/location-appartements",
    emoji: "📄",
    description: "Particulier à particulier, sans frais d'agence",
  },
  {
    name: "Lokaviz",
    href: "https://www.lokaviz.fr",
    emoji: "🎓",
    description: "Logements chez l'habitant référencés par les CROUS",
  },
  {
    name: "Studapart",
    href: "https://www.studapart.com/fr",
    emoji: "🏙️",
    description: "Plateforme 100 % étudiants avec garanties intégrées",
  },
  {
    name: "Immojeune",
    href: "https://www.immojeune.com",
    emoji: "🌟",
    description: "Logements étudiants et jeunes actifs dans toute la France",
  },
  {
    name: "Visale",
    href: "https://www.visale.fr",
    emoji: "🛡️",
    description: "Garantie locative gratuite — indispensable avant de chercher",
  },
]

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function LogementPage() {
  const { data: currentUser } = useSWR("current-user", fetchers.currentUser)
  const userCity = currentUser?.ville?.nom

  const {
    data: externalData,
    isLoading,
    mutate,
  } = useSWR(
    userCity ? `external-housing-${userCity}` : null,
    () => fetchers.externalHousing(userCity!)
  )

  const crousHousing: CrousHousing[] = externalData?.housing ?? []
  const externalError = externalData?.meta?.error

  return (
    <div className="min-h-screen">
      <PageHeader
        title="Logement étudiant"
        description="Résidences CROUS et ressources pour trouver un logement en France"
      />

      <div className="p-4 lg:p-8 space-y-6">

        {/* ── Bandeau info ── */}
        <Card className="border border-amber-100 dark:border-border bg-amber-50/30 dark:bg-muted/50">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-lg bg-amber-50 dark:bg-muted flex items-center justify-center text-amber-400 dark:text-muted-foreground shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-medium text-foreground">
                  Commencez par la garantie Visale
                </h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Avant de chercher un logement, obtenez votre garantie{" "}
                  <a
                    href="https://www.visale.fr"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline hover:text-foreground"
                  >
                    Visale
                  </a>{" "}
                  (gratuite). Elle remplace le garant et rassure les propriétaires.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* ── En-tête section CROUS ── */}
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <div>
            <h2 className="text-base font-medium text-foreground">
              Résidences CROUS
              {userCity && (
                <span className="text-sm font-normal text-muted-foreground ml-2">
                  — {userCity}
                </span>
              )}
            </h2>
            {!isLoading && crousHousing.length > 0 && (
              <p className="text-xs text-muted-foreground mt-0.5">
                {crousHousing.length} résidence{crousHousing.length > 1 ? "s" : ""} trouvée{crousHousing.length > 1 ? "s" : ""}
              </p>
            )}
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">Source : Open Data CROUS</span>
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

        {/* ── Contenu CROUS ── */}
        {!userCity || isLoading ? (
          <GridSkeleton count={4} />
        ) : externalError ? (
          <Card className="border border-amber-100 dark:border-border bg-amber-50/30 dark:bg-muted/50">
            <CardContent className="p-4 text-sm text-muted-foreground">
              Les données CROUS sont temporairement indisponibles.
            </CardContent>
          </Card>
        ) : crousHousing.length === 0 ? (
          <EmptyState
            icon={<Building2 className="w-6 h-6" />}
            title="Aucune résidence CROUS trouvée"
            description={`Aucune résidence CROUS dans l'open data pour ${userCity}. Consultez directement Mon Logement Crous.`}
            action={{
              label: "Mon Logement Crous",
              onClick: () => window.open("https://trouverunlogement.lescrous.fr/", "_blank"),
            }}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {crousHousing.map((housing) => (
              <CrousHousingCard key={housing.id} housing={housing} />
            ))}
          </div>
        )}

        {/* ── Liens utiles ── */}
        <section className="pt-4 border-t border-border">
          <h2 className="text-base font-medium text-foreground mb-4">Autres plateformes de recherche</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {USEFUL_LINKS.map((link) => (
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
                <h3 className="text-sm font-medium text-foreground">Budget logement</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Prévoyez environ 30 % de vos revenus pour le loyer.
                  Les propriétaires demandent souvent 3× le loyer en revenus mensuels.
                </p>
              </CardContent>
            </Card>
            <Card className="border border-border">
              <CardContent className="p-4">
                <h3 className="text-sm font-medium text-foreground">Commencez tôt</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Démarrez vos recherches 2-3 mois avant votre arrivée.
                  Le marché est très concurrentiel dans les grandes villes universitaires.
                </p>
              </CardContent>
            </Card>
            <Card className="border border-border">
              <CardContent className="p-4">
                <h3 className="text-sm font-medium text-foreground">Documents obligatoires</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Passeport, titre de séjour, certificat de scolarité, RIB et
                  garantie Visale ou caution solidaire sont demandés à la signature.
                </p>
              </CardContent>
            </Card>
            <Card className="border border-border">
              <CardContent className="p-4">
                <h3 className="text-sm font-medium text-foreground">APL et CAF</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  En tant qu&apos;étudiant étranger vous pouvez bénéficier des APL dès
                  le premier mois. Faites la demande sur{" "}
                  <a
                    href="https://www.caf.fr"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline hover:text-foreground"
                  >
                    caf.fr
                  </a>{" "}
                  dès la signature du bail.
                </p>
              </CardContent>
            </Card>
          </div>
        </section>

      </div>
    </div>
  )
}

// ─── Carte résidence CROUS ─────────────────────────────────────────────────────

function CrousHousingCard({ housing }: { housing: CrousHousing }) {
  const rentLabel = housing.rentMin !== null
    ? `À partir de ${housing.rentMin} €/mois`
    : null

  return (
    <Link href={`/dashboard/logement/ext/${housing.id}`} className="block group">
      <Card className="border border-border hover:border-amber-300 dark:hover:border-amber-700 transition-all hover:shadow-sm h-full">
        <CardContent className="p-4 flex flex-col gap-2 h-full">

          {/* Image */}
          {housing.imageUrl && (
            <div className="w-full h-32 rounded-md overflow-hidden bg-muted mb-1">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={housing.imageUrl}
                alt={housing.title}
                className="w-full h-full object-cover"
                loading="lazy"
              />
            </div>
          )}

          <div className="flex items-start justify-between gap-2">
            <h3 className="text-sm font-medium text-foreground leading-tight line-clamp-2 flex-1">
              {housing.residenceName}
            </h3>
            <ArrowRight className="w-3.5 h-3.5 text-muted-foreground group-hover:text-amber-500 shrink-0 mt-0.5 transition-all group-hover:translate-x-0.5" />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {housing.city && (
              <Badge variant="outline" className="text-xs gap-1 font-normal">
                <MapPin className="w-2.5 h-2.5" />
                {housing.city}
              </Badge>
            )}
            {housing.accessibility && (
              <Badge variant="outline" className="text-xs font-normal text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-800">
                PMR
              </Badge>
            )}
            {housing.services?.toLowerCase().includes("wifi") && (
              <Badge variant="outline" className="text-xs gap-1 font-normal text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800">
                <Wifi className="w-2.5 h-2.5" />
                Wifi
              </Badge>
            )}
          </div>

          {rentLabel && (
            <p className="text-xs font-medium text-amber-600 dark:text-amber-400 flex items-center gap-1">
              <Euro className="w-3 h-3" />
              {rentLabel}
            </p>
          )}

          {housing.shortDesc && (
            <p className="text-xs text-muted-foreground line-clamp-2 mt-auto pt-1">
              {housing.shortDesc}
            </p>
          )}

          {!housing.shortDesc && housing.address && (
            <p className="text-xs text-muted-foreground line-clamp-1 mt-auto pt-1">
              {housing.address}
            </p>
          )}

        </CardContent>
      </Card>
    </Link>
  )
}
