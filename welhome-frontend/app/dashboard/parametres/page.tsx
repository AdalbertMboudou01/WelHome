"use client"

import { useCallback, useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { PageHeader } from "@/components/page-header"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { FieldGroup, Field, FieldLabel } from "@/components/ui/field"
import { Switch } from "@/components/ui/switch"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { User, Bell, Shield, Globe, Loader2, Info } from "lucide-react"
import { apiFetch, handleUnauthorized, readProblemDetail } from "@/lib/api"

const LS_NOTIFICATIONS = "welhome_prefs_notifications"
const LS_LOCALE = "welhome_prefs_locale"

type MeResponse = {
  id: number
  email: string
  createdAt: string
  ville?: { id: number; nom: string; codeInsee: string }
}

type ProfileResponse = {
  firstName: string | null
  lastName: string | null
  locale: string
}

type PreferencesResponse = {
  notifyEmail: boolean
  notifyUpdates: boolean
  notifyWeeklyTips: boolean
}

type NotificationsState = {
  email: boolean
  updates: boolean
  tips: boolean
}

function loadNotifications(): NotificationsState {
  if (typeof window === "undefined") {
    return { email: true, updates: true, tips: false }
  }
  try {
    const raw = window.localStorage.getItem(LS_NOTIFICATIONS)
    if (!raw) return { email: true, updates: true, tips: false }
    const p = JSON.parse(raw) as Partial<NotificationsState>
    return {
      email: p.email ?? true,
      updates: p.updates ?? true,
      tips: p.tips ?? false,
    }
  } catch {
    return { email: true, updates: true, tips: false }
  }
}

function loadLocale(): "fr" | "en" {
  if (typeof window === "undefined") return "fr"
  const v = window.localStorage.getItem(LS_LOCALE)
  return v === "en" ? "en" : "fr"
}

export default function ParametresPage() {
  const router = useRouter()
  const [me, setMe] = useState<MeResponse | null>(null)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [profileLoading, setProfileLoading] = useState(true)

  const [isSaving, setIsSaving] = useState(false)
  const [saveMessage, setSaveMessage] = useState<string | null>(null)

  const [firstName, setFirstName] = useState("")
  const [lastName, setLastName] = useState("")
  const [notifications, setNotifications] = useState<NotificationsState>({
    email: true,
    updates: true,
    tips: false,
  })

  const [locale, setLocale] = useState<"fr" | "en">("fr")

  const loadProfile = useCallback(async () => {
    setProfileLoading(true)
    setLoadError(null)
    try {
      const [meRes, profileRes, prefRes] = await Promise.all([
        apiFetch("/api/auth/me"),
        apiFetch("/api/auth/profile"),
        apiFetch("/api/auth/preferences"),
      ])
      if (handleUnauthorized(meRes)) {
        router.replace(`/login?next=${encodeURIComponent("/dashboard/parametres")}`)
        return
      }
      if (!meRes.ok) {
        setLoadError("Impossible de charger votre profil.")
        return
      }
      setMe((await meRes.json()) as MeResponse)

      if (profileRes.ok) {
        const p = (await profileRes.json()) as ProfileResponse
        setFirstName(p.firstName ?? "")
        setLastName(p.lastName ?? "")
        const loc = p.locale?.toLowerCase() === "en" ? "en" : "fr"
        setLocale(loc)
      } else {
        setFirstName("")
        setLastName("")
        setLocale(loadLocale())
      }

      if (prefRes.ok) {
        const prefs = (await prefRes.json()) as PreferencesResponse
        setNotifications({
          email: prefs.notifyEmail,
          updates: prefs.notifyUpdates,
          tips: prefs.notifyWeeklyTips,
        })
      } else {
        setNotifications(loadNotifications())
      }
    } catch {
      setLoadError("Erreur réseau.")
    } finally {
      setProfileLoading(false)
    }
  }, [router])

  useEffect(() => {
    loadProfile()
  }, [loadProfile])

  const handleSave = async () => {
    setSaveMessage(null)
    setIsSaving(true)
    try {
      const [profilePut, prefPut] = await Promise.all([
        apiFetch("/api/auth/profile", {
          method: "PUT",
          body: JSON.stringify({
            firstName: firstName.trim() || null,
            lastName: lastName.trim() || null,
            locale,
          }),
        }),
        apiFetch("/api/auth/preferences", {
          method: "PUT",
          body: JSON.stringify({
            notifyEmail: notifications.email,
            notifyUpdates: notifications.updates,
            notifyWeeklyTips: notifications.tips,
          }),
        }),
      ])
      if (handleUnauthorized(profilePut) || handleUnauthorized(prefPut)) {
        router.replace(`/login?next=${encodeURIComponent("/dashboard/parametres")}`)
        return
      }
      if (!profilePut.ok) {
        setSaveMessage(await readProblemDetail(profilePut))
        return
      }
      if (!prefPut.ok) {
        setSaveMessage(await readProblemDetail(prefPut))
        return
      }
      window.localStorage.setItem(LS_NOTIFICATIONS, JSON.stringify(notifications))
      window.localStorage.setItem(LS_LOCALE, locale)
      setSaveMessage("Préférences enregistrées.")
    } catch {
      setSaveMessage("Erreur réseau lors de l’enregistrement.")
    } finally {
      setIsSaving(false)
    }
  }

  const createdLabel =
    me?.createdAt &&
    new Date(me.createdAt).toLocaleDateString("fr-FR", {
      day: "numeric",
      month: "long",
      year: "numeric",
    })

  return (
    <div className="min-h-screen">
      <PageHeader
        title="Paramètres"
        description="Compte WelHome et préférences (profil, notifications, langue)"
      />

      <div className="p-4 lg:p-8 space-y-6 max-w-3xl">
        <Alert className="border-border bg-muted/40">
          <Info className="h-4 w-4" />
          <AlertDescription className="text-sm">
            Votre email et la date d&apos;inscription proviennent du compte. Prénom, nom, langue et
            notifications sont enregistrés côté serveur ; une copie locale (navigateur) est aussi mise à
            jour pour un accès hors ligne partiel.
          </AlertDescription>
        </Alert>

        {/* Profil — /api/auth/me + édition via /api/auth/profile */}
        <Card className="border border-border">
          <CardHeader className="pb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                <User className="w-5 h-5" />
              </div>
              <div>
                <CardTitle className="text-base">Profil</CardTitle>
                <CardDescription>Informations liées à votre compte WelHome</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            {profileLoading ? (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />
                Chargement du profil…
              </div>
            ) : loadError ? (
              <p className="text-sm text-destructive">{loadError}</p>
            ) : me ? (
              <FieldGroup>
                <Field>
                  <FieldLabel htmlFor="email">Email</FieldLabel>
                  <Input
                    id="email"
                    type="email"
                    readOnly
                    value={me.email}
                    className="bg-muted/50"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    La modification d&apos;email n&apos;est pas disponible pour l&apos;instant.
                  </p>
                </Field>
                {me.ville && (
                  <Field>
                    <FieldLabel htmlFor="ville-res">Ville de résidence</FieldLabel>
                    <Input
                      id="ville-res"
                      readOnly
                      value={`${me.ville.nom} (${me.ville.codeInsee})`}
                      className="bg-muted/50"
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      Utilisée pour personnaliser logement et offres d&apos;emploi par zone.
                    </p>
                  </Field>
                )}
                <Field>
                  <FieldLabel htmlFor="firstName">Prénom</FieldLabel>
                  <Input
                    id="firstName"
                    type="text"
                    autoComplete="given-name"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="Optionnel"
                  />
                </Field>
                <Field>
                  <FieldLabel htmlFor="lastName">Nom</FieldLabel>
                  <Input
                    id="lastName"
                    type="text"
                    autoComplete="family-name"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="Optionnel"
                  />
                </Field>
                {createdLabel && (
                  <Field>
                    <FieldLabel htmlFor="created">Membre depuis</FieldLabel>
                    <Input id="created" readOnly value={createdLabel} className="bg-muted/50" />
                  </Field>
                )}
              </FieldGroup>
            ) : null}
          </CardContent>
        </Card>

        {/* Notifications — API preferences */}
        <Card className="border border-border">
          <CardHeader className="pb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                <Bell className="w-5 h-5" />
              </div>
              <div>
                <CardTitle className="text-base">Notifications</CardTitle>
                <CardDescription>Préférences enregistrées sur votre compte</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-foreground">Notifications par email</p>
                <p className="text-xs text-muted-foreground">Actualités et rappels importants</p>
              </div>
              <Switch
                checked={notifications.email}
                onCheckedChange={(checked) => setNotifications((prev) => ({ ...prev, email: checked }))}
              />
            </div>
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-foreground">Mises à jour</p>
                <p className="text-xs text-muted-foreground">Nouvelles ressources WelHome</p>
              </div>
              <Switch
                checked={notifications.updates}
                onCheckedChange={(checked) => setNotifications((prev) => ({ ...prev, updates: checked }))}
              />
            </div>
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm font-medium text-foreground">Conseils hebdomadaires</p>
                <p className="text-xs text-muted-foreground">Conseils pratiques (ponctuels)</p>
              </div>
              <Switch
                checked={notifications.tips}
                onCheckedChange={(checked) => setNotifications((prev) => ({ ...prev, tips: checked }))}
              />
            </div>
          </CardContent>
        </Card>

        {/* Langue — profil + copie locale */}
        <Card className="border border-border">
          <CardHeader className="pb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                <Globe className="w-5 h-5" />
              </div>
              <div>
                <CardTitle className="text-base">Langue</CardTitle>
                <CardDescription>Interface (sauvegardée sur le compte et dans le navigateur)</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant={locale === "fr" ? "default" : "outline"}
                size="sm"
                onClick={() => setLocale("fr")}
              >
                Français
              </Button>
              <Button
                type="button"
                variant={locale === "en" ? "default" : "outline"}
                size="sm"
                onClick={() => setLocale("en")}
              >
                English
              </Button>
            </div>
            <p className="text-xs text-muted-foreground mt-3">
              L&apos;application WelHome est principalement en français ; le choix English est préparé pour une
              future traduction.
            </p>
          </CardContent>
        </Card>

        {/* Sécurité */}
        <Card className="border border-border">
          <CardHeader className="pb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                <Shield className="w-5 h-5" />
              </div>
              <div>
                <CardTitle className="text-base">Sécurité</CardTitle>
                <CardDescription>Mot de passe et session</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-muted-foreground">
              Le changement de mot de passe depuis l&apos;application n&apos;est pas encore exposé par
              l&apos;API auth. Utilisez la déconnexion dans la barre latérale pour terminer votre session.
            </p>
          </CardContent>
        </Card>

        {saveMessage && (
          <p className="text-sm text-emerald-600 dark:text-emerald-400" role="status">
            {saveMessage}
          </p>
        )}

        <div className="flex justify-end">
          <Button type="button" onClick={handleSave} disabled={isSaving}>
            {isSaving ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Enregistrement...
              </>
            ) : (
              "Enregistrer les préférences"
            )}
          </Button>
        </div>
      </div>
    </div>
  )
}
