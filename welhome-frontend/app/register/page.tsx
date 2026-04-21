"use client"

import { Suspense, useEffect, useState } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { FieldGroup, Field, FieldLabel, FieldError } from "@/components/ui/field"
import { Home, Loader2, ArrowRight } from "lucide-react"
import { searchVilleOptions, verifySession, type VilleOption } from "@/lib/api"
import { saveRegisterVille } from "@/lib/register-draft"

function RegisterVilleForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const nextPath = searchParams.get("next")?.trim() || "/dashboard"
  const nextQs = nextPath.startsWith("/") ? `?next=${encodeURIComponent(nextPath)}` : ""

  const [checkingSession, setCheckingSession] = useState(true)
  const [villeQuery, setVilleQuery] = useState("")
  const [villeSuggestions, setVilleSuggestions] = useState<VilleOption[]>([])
  const [selectedVille, setSelectedVille] = useState<VilleOption | null>(null)
  const [villeLoading, setVilleLoading] = useState(false)
  const [villeError, setVilleError] = useState<string | null>(null)
  const [searchError, setSearchError] = useState<string | null>(null)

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

  useEffect(() => {
    const q = villeQuery.trim()
    if (q.length < 2) {
      setVilleSuggestions([])
      setSearchError(null)
      return
    }
    const t = window.setTimeout(() => {
      setVilleLoading(true)
      setSearchError(null)
      searchVilleOptions(q)
        .then((rows) => {
          setVilleSuggestions(rows)
          setSearchError(null)
        })
        .catch((err: unknown) => {
          setVilleSuggestions([])
          const msg = err instanceof Error ? err.message : "Erreur réseau"
          setSearchError(
            `${msg} — Vérifiez que l’auth-service est démarré (souvent port 8085) et, avec le front Next.js, la passerelle WelHome (ex. port 8888) ou la variable WELHOME_GATEWAY_URL.`
          )
        })
        .finally(() => setVilleLoading(false))
    }, 320)
    return () => window.clearTimeout(t)
  }, [villeQuery])

  const handleContinue = () => {
    setVilleError(null)
    if (!selectedVille) {
      setVilleError("Sélectionnez une commune dans la liste.")
      return
    }
    saveRegisterVille({
      id: selectedVille.id,
      nom: selectedVille.nom,
      codeInsee: selectedVille.codeInsee,
    })
    router.push(`/register/compte${nextQs}`)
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
            <CardTitle className="text-xl font-semibold leading-snug">
              Bienvenu(e) en France
            </CardTitle>
            <CardDescription className="text-muted-foreground text-base pt-1">
              Quelle est ta ville d&apos;installation ?
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <FieldGroup>
              <Field>
                <FieldLabel htmlFor="ville">Commune</FieldLabel>
                <Input
                  id="ville"
                  type="text"
                  autoComplete="off"
                  placeholder="2 lettres ou plus — les noms commencent par ta saisie (ex. Ly → Lyon)"
                  value={villeQuery}
                  onChange={(e) => {
                    setVilleQuery(e.target.value)
                    setSelectedVille(null)
                  }}
                  className={villeError ? "border-destructive" : ""}
                />
                {searchError && (
                  <p className="text-xs text-destructive mt-2 rounded-md border border-destructive/40 bg-destructive/10 px-2 py-1.5">
                    {searchError}
                  </p>
                )}
                {villeLoading && (
                  <p className="text-xs text-muted-foreground mt-1">Recherche des communes…</p>
                )}
                {selectedVille && (
                  <p className="text-xs text-muted-foreground mt-1">
                    Sélection : <span className="font-medium text-foreground">{selectedVille.nom}</span>{" "}
                    ({selectedVille.codeInsee})
                  </p>
                )}
                {!villeLoading && villeSuggestions.length > 0 && (
                  <ul
                    className="mt-1 max-h-44 overflow-auto rounded-md border border-border bg-card text-sm"
                    role="listbox"
                  >
                    {villeSuggestions.map((v) => (
                      <li key={v.id}>
                        <button
                          type="button"
                          className="w-full text-left px-3 py-2 hover:bg-muted/80"
                          onClick={() => {
                            setSelectedVille(v)
                            setVilleQuery(v.nom)
                            setVilleSuggestions([])
                            setVilleError(null)
                          }}
                        >
                          {v.nom} <span className="text-muted-foreground">({v.codeInsee})</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
                {villeError && <FieldError>{villeError}</FieldError>}
              </Field>
            </FieldGroup>

            <Button type="button" className="w-full" onClick={handleContinue}>
              Continuer
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>

            <p className="text-center text-sm text-muted-foreground">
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

export default function RegisterVillePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex flex-col items-center justify-center bg-background px-4">
          <Loader2 className="h-8 w-8 animate-spin text-primary" aria-hidden />
          <p className="mt-4 text-sm text-muted-foreground">Chargement…</p>
        </div>
      }
    >
      <RegisterVilleForm />
    </Suspense>
  )
}
