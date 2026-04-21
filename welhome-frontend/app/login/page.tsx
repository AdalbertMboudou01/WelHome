"use client"

import { Suspense, useEffect, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { FieldGroup, Field, FieldLabel, FieldError } from "@/components/ui/field"
import { Home, Loader2 } from "lucide-react"
import { setToken } from "@/lib/auth-storage"
import { loginWithPassword, verifySession } from "@/lib/api"

function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const nextPath = searchParams.get("next")?.trim() || "/dashboard"
  const nextQs = nextPath.startsWith("/") ? `?next=${encodeURIComponent(nextPath)}` : ""

  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({})
  const [apiError, setApiError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [checkingSession, setCheckingSession] = useState(true)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      const ok = await verifySession()
      if (cancelled) return
      if (ok) {
        router.replace(nextPath.startsWith("/") ? nextPath : "/dashboard")
        return
      }
      setCheckingSession(false)
    })()
    return () => {
      cancelled = true
    }
  }, [router, nextPath])

  const validateForm = () => {
    const newErrors: { email?: string; password?: string } = {}
    if (!email.trim()) {
      newErrors.email = "L'adresse e-mail est requise"
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = "Adresse e-mail invalide"
    }
    if (!password) {
      newErrors.password = "Le mot de passe est requis"
    }
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setApiError(null)
    if (!validateForm()) return

    setIsLoading(true)
    try {
      const auth = await loginWithPassword(email.trim(), password)
      if (!auth.accessToken?.trim()) {
        setApiError("Réponse serveur invalide (pas de jeton).")
        return
      }
      setToken(auth.accessToken)
      router.replace(nextPath.startsWith("/") ? nextPath : "/dashboard")
    } catch (err) {
      const message = err instanceof Error ? err.message : "Une erreur est survenue"
      setApiError(message)
    } finally {
      setIsLoading(false)
    }
  }

  if (checkingSession) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background px-4">
        <Loader2 className="h-8 w-8 animate-spin text-primary" aria-hidden />
        <p className="mt-4 text-sm text-muted-foreground">Chargement…</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background px-4">
      <div className="w-full max-w-md">
        <div className="flex items-center justify-center gap-2 mb-8">
          <div className="flex items-center justify-center w-10 h-10 bg-primary rounded-lg">
            <Home className="w-5 h-5 text-primary-foreground" />
          </div>
          <span className="text-2xl font-semibold text-foreground">WelHome</span>
        </div>

        <Card className="border border-border shadow-sm">
          <CardHeader className="text-center pb-2">
            <CardTitle className="text-xl font-semibold">Connexion</CardTitle>
            <CardDescription className="text-muted-foreground">
              Identifiants vérifiés auprès du service d’authentification WelHome.
            </CardDescription>
          </CardHeader>
          <CardContent>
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
                    autoComplete="current-password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={errors.password ? "border-destructive" : ""}
                    disabled={isLoading}
                  />
                  {errors.password && <FieldError>{errors.password}</FieldError>}
                </Field>
              </FieldGroup>

              <div className="flex justify-end">
                <button
                  type="button"
                  className="text-sm text-muted-foreground cursor-not-allowed"
                  disabled
                  title="Non disponible pour le moment"
                >
                  Mot de passe oublié ?
                </button>
              </div>

              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Connexion…
                  </>
                ) : (
                  "Se connecter"
                )}
              </Button>
            </form>

            <p className="mt-6 text-center text-sm text-muted-foreground">
              WelHome vous accompagne dans vos démarches pour vivre en France.
            </p>
          </CardContent>
        </Card>

        <p className="mt-4 text-center text-sm text-muted-foreground">
          Pas encore de compte ?{" "}
          <Link href={`/register${nextQs}`} className="text-primary hover:underline font-medium">
            Créer un compte
          </Link>
        </p>
      </div>
    </div>
  )
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex flex-col items-center justify-center bg-background px-4">
          <Loader2 className="h-8 w-8 animate-spin text-primary" aria-hidden />
          <p className="mt-4 text-sm text-muted-foreground">Chargement…</p>
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  )
}
