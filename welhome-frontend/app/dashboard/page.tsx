"use client"

import { useState, useEffect } from "react"
import { PageHeader } from "@/components/page-header"
import { ResourceCard } from "@/components/resource-card"
import { GridSkeleton, ListSkeleton } from "@/components/loading-skeleton"
import { ErrorState } from "@/components/error-state"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Heart, Building2, Briefcase, FileText, Clock, Lightbulb, CheckCircle2, ArrowRight } from "lucide-react"
import Link from "next/link"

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

const essentialSteps = [
  {
    title: "Ouvrir un compte bancaire",
    description: "Nécessaire pour recevoir votre salaire et payer vos factures",
    status: "todo",
  },
  {
    title: "S'inscrire à la Sécurité sociale",
    description: "Obtenez votre numéro de sécurité sociale et carte vitale",
    status: "todo",
  },
  {
    title: "Obtenir un titre de séjour",
    description: "Validez votre visa et obtenez votre carte de séjour",
    status: "todo",
  },
  {
    title: "Souscrire une assurance habitation",
    description: "Obligatoire pour tout locataire en France",
    status: "todo",
  },
]

const tips = [
  {
    title: "Le saviez-vous ?",
    content: "Vous pouvez bénéficier d'aides au logement (APL) même en tant qu'étudiant étranger. Faites votre demande sur le site de la CAF.",
  },
  {
    title: "Conseil pratique",
    content: "Gardez toujours sur vous une copie de votre passeport et titre de séjour. Ces documents sont souvent demandés.",
  },
]

const recentActivity = [
  {
    title: "Guide: Premiers pas en France",
    type: "Article",
    date: "Nouveau",
  },
  {
    title: "Liste des médecins francophones",
    type: "Ressource",
    date: "Mis à jour",
  },
  {
    title: "Simulateur d'aides au logement",
    type: "Outil",
    date: "Populaire",
  },
]

export default function DashboardPage() {
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState(false)

  useEffect(() => {
    // Simulate loading
    const timer = setTimeout(() => {
      setIsLoading(false)
    }, 800)
    return () => clearTimeout(timer)
  }, [])

  if (error) {
    return (
      <div className="min-h-screen">
        <PageHeader
          title="Tableau de bord"
          description="Bienvenue sur WelHome"
        />
        <div className="p-4 lg:p-8">
          <ErrorState onRetry={() => setError(false)} />
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen">
      <PageHeader
        title="Tableau de bord"
        description="Bienvenue sur WelHome, votre guide pour vivre en France"
      />

      <div className="p-4 lg:p-8 space-y-8">
        {/* Welcome message */}
        <Card className="border border-primary/20 bg-primary/5 dark:bg-primary/10">
          <CardContent className="p-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h2 className="text-lg font-medium text-foreground">
                  Bonjour et bienvenue !
                </h2>
                <p className="text-sm text-muted-foreground mt-1">
                  Nous sommes là pour vous accompagner dans toutes vos démarches administratives en France.
                </p>
              </div>
              <Link
                href="/dashboard/sante"
                className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
              >
                Commencer
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </CardContent>
        </Card>

        {/* Quick access */}
        <section>
          <h2 className="text-lg font-medium text-foreground mb-4">Accès rapide</h2>
          {isLoading ? (
            <GridSkeleton count={3} />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {quickAccessItems.map((item) => (
                <ResourceCard
                  key={item.title}
                  title={item.title}
                  description={item.description}
                  icon={item.icon}
                  href={item.href}
                  color={item.color}
                />
              ))}
            </div>
          )}
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Essential steps */}
          <div className="lg:col-span-2">
            <section>
              <div className="flex items-center gap-2 mb-4">
                <FileText className="w-5 h-5 text-primary" />
                <h2 className="text-lg font-medium text-foreground">Démarches essentielles</h2>
              </div>
              {isLoading ? (
                <ListSkeleton count={4} />
              ) : (
                <div className="space-y-3">
                  {essentialSteps.map((step, index) => (
                    <Card key={index} className="border border-border hover:border-primary/30 transition-colors">
                      <CardContent className="p-4">
                        <div className="flex items-start gap-3">
                          <div className="w-6 h-6 rounded-full border-2 border-muted flex items-center justify-center flex-shrink-0 mt-0.5">
                            <span className="text-xs text-muted-foreground">{index + 1}</span>
                          </div>
                          <div className="flex-1 min-w-0">
                            <h3 className="text-sm font-medium text-foreground">{step.title}</h3>
                            <p className="text-xs text-muted-foreground mt-0.5">{step.description}</p>
                          </div>
                          <button className="text-xs text-primary hover:underline flex-shrink-0">
                            En savoir plus
                          </button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* Tips and recent activity */}
          <div className="space-y-6">
            {/* Tips */}
            <section>
              <div className="flex items-center gap-2 mb-4">
                <Lightbulb className="w-5 h-5 text-primary" />
                <h2 className="text-lg font-medium text-foreground">Conseils utiles</h2>
              </div>
              {isLoading ? (
                <ListSkeleton count={2} />
              ) : (
                <div className="space-y-3">
                  {tips.map((tip, index) => (
                    <Card key={index} className="border border-border">
                      <CardContent className="p-4">
                        <h3 className="text-sm font-medium text-foreground">{tip.title}</h3>
                        <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{tip.content}</p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </section>

            {/* Recent activity */}
            <section>
              <div className="flex items-center gap-2 mb-4">
                <Clock className="w-5 h-5 text-primary" />
                <h2 className="text-lg font-medium text-foreground">Ressources récentes</h2>
              </div>
              {isLoading ? (
                <ListSkeleton count={3} />
              ) : (
                <Card className="border border-border">
                  <CardContent className="p-0 divide-y divide-border">
                    {recentActivity.map((item, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between p-3 hover:bg-muted/50 transition-colors cursor-pointer"
                      >
                        <div>
                          <h3 className="text-sm font-medium text-foreground">{item.title}</h3>
                          <p className="text-xs text-muted-foreground">{item.type}</p>
                        </div>
                        <span className="text-xs text-primary bg-primary/10 px-2 py-1 rounded">
                          {item.date}
                        </span>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              )}
            </section>
          </div>
        </div>
      </div>
    </div>
  )
}
