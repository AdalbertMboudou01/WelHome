"use client"

import { useEffect, useState } from "react"
import { usePathname, useRouter } from "next/navigation"
import { Loader2 } from "lucide-react"
import { getToken } from "@/lib/auth-storage"
import { verifySession } from "@/lib/api"

type Props = { children: React.ReactNode }

/**
 * Protège le dashboard : pas de JWT → login ; JWT invalide/expiré → déconnexion + login.
 * (localStorage n’est pas lisible côté serveur ; garde obligatoirement côté client.)
 */
export function DashboardAuthGuard({ children }: Props) {
  const router = useRouter()
  const pathname = usePathname()
  const [state, setState] = useState<"checking" | "ok">("checking")

  useEffect(() => {
    let cancelled = false

    ;(async () => {
      if (!getToken()) {
        router.replace(`/login?next=${encodeURIComponent(pathname || "/dashboard")}`)
        return
      }
      const ok = await verifySession()
      if (cancelled) return
      if (!ok) {
        router.replace(`/login?next=${encodeURIComponent(pathname || "/dashboard")}`)
        return
      }
      setState("ok")
    })()

    return () => {
      cancelled = true
    }
  }, [router, pathname])

  if (state !== "ok") {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-3 text-muted-foreground">
          <Loader2 className="h-8 w-8 animate-spin text-primary" aria-hidden />
          <p className="text-sm">Vérification de la session…</p>
        </div>
      </div>
    )
  }

  return <>{children}</>
}
