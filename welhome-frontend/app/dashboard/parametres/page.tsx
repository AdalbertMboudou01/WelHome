"use client"

import { useCallback, useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import useSWR from "swr"
import { User } from "lucide-react"
import { ErrorState } from "@/components/error-state"
import { PageHeader } from "@/components/page-header"
import { ProfileForm } from "@/components/profile-form"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { fetchers, isSessionExpired } from "@/lib/api"
import { withNext } from "@/lib/safe-redirect"

const dateFormat = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric" })

async function loadAccount() {
  const [me, profile] = await Promise.all([fetchers.currentUser(), fetchers.profile()])
  return { me, profile }
}

let visits = 0

function ProfileSkeleton() {
  return (
    <div role="status" className="space-y-4">
      <span className="sr-only">Chargement du profil…</span>
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="space-y-2">
          <div className="h-4 w-24 rounded bg-muted animate-pulse" />
          <div className="h-12 rounded bg-muted animate-pulse" />
        </div>
      ))}
    </div>
  )
}

export default function ParametresPage() {
  const router = useRouter()
  // Une clé par visite : le formulaire ne part jamais d'un profil en cache, qui pourrait être
  // ancien ou celui d'un autre compte.
  const [visit] = useState(() => ++visits)
  // Pas de rechargement au retour sur l'onglet : la saisie en cours ne doit pas bouger.
  const { data, error, mutate } = useSWR(`account-settings-${visit}`, loadAccount, {
    revalidateOnFocus: false,
    revalidateOnReconnect: false,
  })

  const goToLogin = useCallback(() => {
    router.replace(withNext("/login", "/dashboard/parametres"))
  }, [router])

  useEffect(() => {
    if (isSessionExpired(error)) goToLogin()
  }, [error, goToLogin])

  return (
    <div className="min-h-screen">
      <PageHeader title="Paramètres" description="Votre compte WelHome" />

      <div className="p-4 lg:p-8 space-y-6 max-w-3xl">
        <Card className="border border-border">
          <CardHeader className="pb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                <User className="w-5 h-5" aria-hidden />
              </div>
              <div>
                <CardTitle className="text-base">Profil</CardTitle>
                <CardDescription>Informations liées à votre compte</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {error ? (
              <div role="alert">
                <ErrorState
                  title="Profil indisponible"
                  description="Vos informations n’ont pas pu être chargées. Elles ne sont pas modifiables pour le moment."
                  onRetry={() => void mutate()}
                />
              </div>
            ) : !data ? (
              <ProfileSkeleton />
            ) : (
              <div className="space-y-6">
                <dl className="space-y-4 text-sm">
                  <div>
                    <dt className="text-muted-foreground">E-mail</dt>
                    <dd className="font-medium text-foreground break-all">{data.me.email}</dd>
                  </div>
                  {data.me.ville && (
                    <div>
                      <dt className="text-muted-foreground">Ville</dt>
                      <dd className="font-medium text-foreground">
                        {data.me.ville.nom} ({data.me.ville.codeInsee})
                      </dd>
                      <dd className="text-muted-foreground">
                        Utilisée pour vous proposer des logements et des emplois proches.
                      </dd>
                    </div>
                  )}
                  <div>
                    <dt className="text-muted-foreground">Membre depuis</dt>
                    <dd className="font-medium text-foreground">
                      {dateFormat.format(new Date(data.me.createdAt))}
                    </dd>
                  </div>
                </dl>
                <ProfileForm profile={data.profile} onSessionExpired={goToLogin} />
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
