"use client"

import { Suspense, useEffect, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { FieldGroup, Field, FieldLabel, FieldError } from "@/components/ui/field"
import { Home, Loader2, ArrowLeft } from "lucide-react"
import { setToken } from "@/lib/auth-storage"
import { registerWithPassword, verifySession } from "@/lib/api"
import {
  clearRegisterVille,
  loadRegisterVille,
  type RegisterVilleDraft,
} from "@/lib/register-draft"

const MIN_PASSWORD_REGISTER = 8

function RegisterAccountForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const nextPath = searchParams.get("next")?.trim() || "/dashboard"
  const nextQs = nextPath.startsWith("/") ? `?next=${encodeURIComponent(nextPath)}` : ""

  const [checkingSession, setCheckingSession] = useState(true)
  const [ville, setVille] = useState<RegisterVilleDraft | null>(null)
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [errors, setErrors] = useState<{
    email?: string
    password?: string
    confirmPassword?: string
  }>({})
  const [apiError, setApiError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      const ok = await verifySession()
      if (cancelled) return
      if (ok) {
        router.replace(nextPath.startsWith("/") ? nextPath : "/dashboard")
        return
      }
      const draft = loadRegisterVille()
      if (!draft) {
        router.replace(`/register${nextQs}`)
        return
      }
      if (!cancelled) {
        setVille(draft)
        setCheckingSession(false)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [router, nextPath, nextQs])

  const validateForm = () => {
    const newErrors: typeof errors = {}
    if (!email.trim()) {
      newErrors.email = "L'adresse e-mail est requise"
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = "Adresse e-mail invalide"
    }
    if (!password) {
      newErrors.password = "Le mot de passe est requis"
    } else if (password.length < MIN_PASSWORD_REGISTER) {
      newErrors.password = `Au moins ${MIN_PASSWORD_REGISTER} caractères`
    }
    if (!confirmPassword) {
      newErrors.confirmPassword = "Confirmez le mot de passe"
    } else if (password !== confirmPassword) {
      newErrors.confirmPassword = "Les mots de passe ne correspondent pas"
    }
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setApiError(null)
    if (!ville || !validateForm()) return

    setIsLoading(true)
    try {
      const auth = await registerWithPassword(email.trim(), password, ville.id)
      if (!auth.accessToken?.trim()) {
        setApiError("Réponse serveur invalide (pas de jeton).")
        return
      }
      clearRegisterVille()
      setToken(auth.accessToken)
      router.replace(nextPath.startsWith("/") ? nextPath : "/dashboard")
    } catch (err) {
      setApiError(err instanceof Error ? err.message : "Une erreur est survenue")
    } finally {
      setIsLoading(false)
    }
  }

  if (checkingSession || !ville) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background px-4">
        <Loader2 className="h-8 w-8 animate-spin text-primary" aria-hidden />
        <p className="mt-4 text-sm text-muted-foreground">Chargement…</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background px-4 py-10">
      <div className="w-full max-w-md">
        <div className="flex items-center justify-center gap-2 mb-8">
          <div className="flex items-center justify-center w-10 h-10 bg-primary rounded-lg">
            <Home className="w-5 h-5 text-primary-foreground" />
          </div>
          <span className="text-2xl font-semibold text-foreground">WelHome</span>
        </div>

        <Card className="border border-border shadow-sm">
          <CardHeader className="text-center pb-2">
            <CardTitle className="text-xl font-semibold">Tes identifiants</CardTitle>
            <CardDescription className="text-muted-foreground">
              Crée ton compte pour accéder au tableau de bord et aux ressources personnalisées.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="mb-4 rounded-lg border border-border bg-muted/30 px-3 py-2 text-sm">
              <span className="text-muted-foreground">Ville : </span>
              <span className="font-medium text-foreground">{ville.nom}</span>
              <span className="text-muted-foreground"> ({ville.codeInsee})</span>
              <div className="mt-2">
                <Link
                  href={`/register${nextQs}`}
                  className="text-primary text-sm hover:underline inline-flex items-center gap-1"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Changer de ville
                </Link>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {apiError && (
                <p
                  className="rounded-md border border-destructive/50 bg-destructive/10 px-3 py-2 text-sm text-destructive"
                  role="alert"
                >
                  {apiError}
                </p>
              )}
              <FieldGroup>
                <Field>
                  <FieldLabel htmlFor="email">E-mail</FieldLabel>
                  <Input
                    id="email"
                    type="email"
                    autoComplete="email"
                    placeholder="vous@exemple.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={errors.email ? "border-destructive" : ""}
                    disabled={isLoading}
                  />
                  {errors.email && <FieldError>{errors.email}</FieldError>}
                </Field>

                <Field>
                  <FieldLabel htmlFor="password">Mot de passe</FieldLabel>
                  <Input
                    id="password"
                    type="password"
                    autoComplete="new-password"
                    placeholder={`Au moins ${MIN_PASSWORD_REGISTER} caractères`}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={errors.password ? "border-destructive" : ""}
                    disabled={isLoading}
                  />
                  {errors.password && <FieldError>{errors.password}</FieldError>}
                </Field>

                <Field>
                  <FieldLabel htmlFor="confirmPassword">Confirmer le mot de passe</FieldLabel>
                  <Input
                    id="confirmPassword"
                    type="password"
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className={errors.confirmPassword ? "border-destructive" : ""}
                    disabled={isLoading}
                  />
                  {errors.confirmPassword && <FieldError>{errors.confirmPassword}</FieldError>}
                </Field>
              </FieldGroup>

              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Création du compte…
                  </>
                ) : (
                  "Créer mon compte"
                )}
              </Button>
            </form>

            <p className="mt-6 text-center text-sm text-muted-foreground">
              Déjà un compte ?{" "}
              <Link href={`/login${nextQs}`} className="text-primary hover:underline font-medium">
                Se connecter
              </Link>
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default function RegisterComptePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex flex-col items-center justify-center bg-background px-4">
          <Loader2 className="h-8 w-8 animate-spin text-primary" aria-hidden />
          <p className="mt-4 text-sm text-muted-foreground">Chargement…</p>
        </div>
      }
    >
      <RegisterAccountForm />
    </Suspense>
  )
}
