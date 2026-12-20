"use client"

import { useEffect, useState } from "react"
import { usePathname, useRouter } from "next/navigation"
import { Loader2 } from "lucide-react"
import { EmergencyNumbers } from "@/components/emergency-numbers"
import { ErrorState } from "@/components/error-state"
import { checkSession } from "@/lib/api"
import { withNext } from "@/lib/safe-redirect"

type Props = { children: React.ReactNode }

/**
 * Protège le dashboard : pas de JWT, ou JWT refusé → login.
 * Service en panne ou réseau coupé → écran d'erreur avec « Réessayer », sans déconnecter.
 * (localStorage n’est pas lisible côté serveur ; garde obligatoirement côté client.)
 */
export function DashboardAuthGuard({ children }: Props) {
  const router = useRouter()
  const pathname = usePathname()
  const [state, setState] = useState<"checking" | "ok" | "unavailable">("checking")
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      const status = await checkSession()
      if (cancelled) return
      if (status === "invalid") {
        router.replace(withNext("/login", pathname))
        return
      }
      // Session déjà ouverte : une panne passagère pendant la navigation ne masque pas la page.
      setState((prev) => (status === "valid" || prev === "ok" ? "ok" : "unavailable"))
    })()
    return () => {
      cancelled = true
    }
  }, [router, pathname, attempt])

  if (state === "ok") return <>{children}</>

  if (state === "unavailable") {
    return (
      <main className="mx-auto min-h-screen max-w-3xl space-y-6 bg-background p-4 lg:p-8">
        <div role="alert">
          <ErrorState
            title="WelHome est momentanément indisponible"
            description="Vous êtes toujours connecté. Vérifiez votre accès à Internet, puis réessayez."
            onRetry={() => {
              setState("checking")
              setAttempt((n) => n + 1)
            }}
          />
        </div>
        <EmergencyNumbers />
      </main>
    )
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <div className="flex flex-col items-center gap-3 text-muted-foreground" role="status">
        <Loader2 className="h-8 w-8 animate-spin text-primary" aria-hidden />
        <p className="text-sm">Vérification de la session…</p>
      </div>
    </div>
  )
}
