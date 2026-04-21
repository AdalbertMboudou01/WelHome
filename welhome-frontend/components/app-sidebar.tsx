"use client"

import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { Home, Heart, Building2, Briefcase, Settings, LogOut, Menu, X } from "lucide-react"
import { cn } from "@/lib/utils"
import { clearToken } from "@/lib/auth-storage"
import { Button } from "@/components/ui/button"
import { useEffect, useState } from "react"
import { apiFetch, handleUnauthorized } from "@/lib/api"

function initialsFromEmail(email: string): string {
  const local = email.split("@")[0] ?? ""
  const cleaned = local.replace(/[^a-zA-Z0-9]/g, "")
  if (cleaned.length >= 2) return cleaned.slice(0, 2).toUpperCase()
  if (cleaned.length === 1) return `${cleaned}`.toUpperCase()
  return "?"
}

const navigation = [
  { name: "Dashboard", href: "/dashboard", icon: Home, color: "text-slate-500 dark:text-foreground" },
  { name: "Santé", href: "/dashboard/sante", icon: Heart, color: "text-blue-500 dark:text-foreground" },
  { name: "Logement", href: "/dashboard/logement", icon: Building2, color: "text-amber-400 dark:text-foreground" },
  { name: "Emploi", href: "/dashboard/job", icon: Briefcase, color: "text-emerald-400 dark:text-foreground" },
  { name: "Paramètres", href: "/dashboard/parametres", icon: Settings, color: "text-slate-400 dark:text-foreground" },
]

type MeResponse = {
  email: string
}

export function AppSidebar() {
  const pathname = usePathname()
  const router = useRouter()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [me, setMe] = useState<MeResponse | null>(null)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      const res = await apiFetch("/api/auth/me")
      if (cancelled) return
      if (handleUnauthorized(res)) {
        const next = pathname || "/dashboard"
        router.replace(`/login?next=${encodeURIComponent(next)}`)
        return
      }
      if (!res.ok) return
      const data = (await res.json()) as MeResponse
      if (!cancelled) setMe(data)
    })()
    return () => {
      cancelled = true
    }
  }, [router, pathname])

  function handleLogout() {
    clearToken()
    router.push("/login")
  }

  return (
    <>
      {/* Mobile menu button */}
      <div className="lg:hidden fixed top-4 left-4 z-50">
        <Button
          variant="outline"
          size="icon"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="bg-card"
        >
          {mobileMenuOpen ? (
            <X className="h-5 w-5" />
          ) : (
            <Menu className="h-5 w-5" />
          )}
        </Button>
      </div>

      {/* Mobile overlay */}
      {mobileMenuOpen && (
        <div
          className="lg:hidden fixed inset-0 z-40 bg-foreground/20 backdrop-blur-sm"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed left-0 top-0 z-40 h-screen w-64 bg-sidebar border-r border-sidebar-border transition-transform duration-200 ease-in-out lg:translate-x-0",
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex h-full flex-col">
          {/* Logo */}
          <div className="flex items-center gap-2 px-6 py-5 border-b border-sidebar-border">
            <div className="flex items-center justify-center w-8 h-8 bg-primary rounded-lg">
              <Home className="w-4 h-4 text-primary-foreground" />
            </div>
            <span className="text-lg font-semibold text-sidebar-foreground">WelHome</span>
          </div>

          {/* Navigation */}
          <nav className="flex-1 px-3 py-4">
            <ul className="space-y-1">
              {navigation.map((item) => {
                const isActive = pathname === item.href || 
                  (item.href !== "/dashboard" && pathname.startsWith(item.href))
                return (
                  <li key={item.name}>
                    <Link
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className={cn(
                        "flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-colors",
                        isActive
                          ? "bg-sidebar-accent text-sidebar-primary"
                          : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground"
                      )}
                    >
                      <item.icon className={cn("h-5 w-5 flex-shrink-0", isActive ? item.color : "")} />
                      {item.name}
                    </Link>
                  </li>
                )
              })}
            </ul>
          </nav>

          {/* User section */}
          <div className="border-t border-sidebar-border p-3">
            <div className="flex items-center gap-3 px-3 py-2 rounded-md">
              <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center shrink-0">
                <span className="text-sm font-medium text-muted-foreground">
                  {me ? initialsFromEmail(me.email) : "…"}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-sidebar-foreground truncate" title={me?.email}>
                  {me?.email ?? "Chargement…"}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center gap-3 px-3 py-2.5 mt-1 rounded-md text-sm font-medium text-muted-foreground hover:bg-sidebar-accent hover:text-sidebar-foreground transition-colors text-left"
            >
              <LogOut className="h-5 w-5" />
              Déconnexion
            </button>
          </div>
        </div>
      </aside>
    </>
  )
}
