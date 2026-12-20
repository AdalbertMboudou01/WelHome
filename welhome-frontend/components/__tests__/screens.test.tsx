// @vitest-environment jsdom
import { cleanup, render, screen, waitFor } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { SWRConfig } from "swr"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import ParametresPage from "@/app/dashboard/parametres/page"
import DashboardPage from "@/app/dashboard/page"
import SantePage from "@/app/dashboard/sante/page"
import { DashboardAuthGuard } from "@/components/dashboard-auth-guard"
import { getToken, setToken } from "@/lib/auth-storage"

const { router, nav } = vi.hoisted(() => ({
  router: { replace: vi.fn(), push: vi.fn() },
  nav: { pathname: "/dashboard/sante" },
}))
vi.mock("next/navigation", () => ({ useRouter: () => router, usePathname: () => nav.pathname }))

type Reply = { status: number; body?: unknown } | "offline"
let routes: Record<string, Reply>
const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
  const key = `${init?.method ?? "GET"} ${String(input)}`
  const reply = routes[key]
  if (!reply) throw new Error(`Appel inattendu : ${key}`)
  if (reply === "offline") throw new TypeError("Failed to fetch")
  return new Response(JSON.stringify(reply.body ?? {}), { status: reply.status })
})

const me = {
  id: 1,
  email: "awa@example.org",
  createdAt: "2026-09-01T10:00:00Z",
  ville: { id: 1, nom: "Lyon", codeInsee: "69123" },
}
const profile = { firstName: "Awa", lastName: "Diallo", locale: "fr" }

function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SWRConfig value={{ provider: () => new Map(), shouldRetryOnError: false }}>{children}</SWRConfig>
  )
}
const show = (ui: React.ReactNode) => render(ui, { wrapper: Providers })

beforeEach(() => {
  vi.stubGlobal("fetch", fetchMock)
  fetchMock.mockClear()
  router.replace.mockClear()
  nav.pathname = "/dashboard/sante"
  localStorage.clear()
  setToken("jeton")
})
afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
})

describe("garde de session", () => {
  it.each<[string, Reply]>([
    ["erreur 500", { status: 500 }],
    ["réseau coupé", "offline"],
  ])("%s : écran d'erreur, pas de retour à la connexion, puis Réessayer", async (_n, failure) => {
    routes = { "GET /api/auth/me": failure }
    show(<DashboardAuthGuard>contenu protégé</DashboardAuthGuard>)
    const retry = await screen.findByRole("button", { name: "Réessayer" })
    expect(router.replace).not.toHaveBeenCalled()
    expect(getToken()).toBe("jeton")
    expect(screen.getByRole("link", { name: /^15/ }).getAttribute("href")).toBe("tel:15")

    routes = { "GET /api/auth/me": { status: 200, body: me } }
    await userEvent.click(retry)
    expect(await screen.findByText("contenu protégé")).toBeTruthy()
  })

  it("401 : retour à la connexion avec la page demandée", async () => {
    routes = { "GET /api/auth/me": { status: 401 } }
    show(<DashboardAuthGuard>contenu protégé</DashboardAuthGuard>)
    await waitFor(() => expect(router.replace).toHaveBeenCalledWith("/login?next=%2Fdashboard%2Fsante"))
    expect(screen.queryByText("contenu protégé")).toBeNull()
  })

  it("panne pendant la navigation : la page déjà ouverte reste affichée", async () => {
    routes = { "GET /api/auth/me": { status: 200, body: me } }
    const view = show(<DashboardAuthGuard>contenu protégé</DashboardAuthGuard>)
    await screen.findByText("contenu protégé")
    routes = { "GET /api/auth/me": { status: 500 } }
    nav.pathname = "/dashboard/job"
    view.rerender(<DashboardAuthGuard>contenu protégé</DashboardAuthGuard>)
    await waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2))
    expect(screen.getByText("contenu protégé")).toBeTruthy()
  })
})

describe("page Santé", () => {
  it("service santé en panne : urgences et guides WelHome restent visibles", async () => {
    routes = { "GET /api/sante/ressources": { status: 503 } }
    show(<SantePage />)
    expect(await screen.findByText("Certaines fiches sont indisponibles")).toBeTruthy()
    for (const [n, href] of [["15", "tel:15"], ["17", "tel:17"], ["18", "tel:18"], ["112", "tel:112"], ["114", "sms:114"]]) {
      expect(screen.getByRole("link", { name: new RegExp(`^${n}`) }).getAttribute("href")).toBe(href)
    }
    expect(screen.getByText("Trouver un médecin traitant")).toBeTruthy()
  })

  it("urgences visibles dès le chargement", () => {
    routes = { "GET /api/sante/ressources": { status: 200, body: [] } }
    show(<SantePage />)
    expect(screen.getByRole("link", { name: /^112/ })).toBeTruthy()
  })
})

describe("Paramètres", () => {
  const ok = {
    "GET /api/auth/me": { status: 200, body: me },
    "GET /api/auth/profile": { status: 200, body: profile },
  }

  it("effacer son prénom l'efface vraiment", async () => {
    routes = { ...ok, "PUT /api/auth/profile": { status: 200, body: { ...profile, firstName: "" } } }
    show(<ParametresPage />)
    await userEvent.clear(await screen.findByLabelText("Prénom"))
    await userEvent.click(screen.getByRole("button", { name: "Enregistrer" }))
    expect(await screen.findByText("Profil enregistré.")).toBeTruthy()
    const put = fetchMock.mock.calls.find(([, init]) => init?.method === "PUT")!
    expect(JSON.parse(String(put[1]?.body))).toEqual({ firstName: "", lastName: "Diallo" })
    expect((screen.getByLabelText("Prénom") as HTMLInputElement).value).toBe("")
  })

  it("revenir sur la page recharge le profil au lieu de reprendre l'ancien", async () => {
    routes = ok
    const Page = ({ open }: { open: boolean }) => (open ? <ParametresPage /> : null)
    const cache = new Map()
    const wrapper = ({ children }: { children: React.ReactNode }) => (
      <SWRConfig value={{ provider: () => cache }}>{children}</SWRConfig>
    )
    const view = render(<Page open />, { wrapper })
    await screen.findByDisplayValue("Awa")
    view.rerender(<Page open={false} />)
    routes = { ...ok, "GET /api/auth/profile": { status: 200, body: { ...profile, firstName: "Moussa" } } }
    view.rerender(<Page open />)
    expect(await screen.findByDisplayValue("Moussa")).toBeTruthy()
    expect(screen.queryByDisplayValue("Awa")).toBeNull()
  })

  it("chargement échoué : impossible d'enregistrer", async () => {
    routes = { ...ok, "GET /api/auth/profile": { status: 500 } }
    show(<ParametresPage />)
    expect(await screen.findByText("Profil indisponible")).toBeTruthy()
    expect(screen.queryByRole("button", { name: "Enregistrer" })).toBeNull()
  })

  it("enregistrement échoué : alerte en rouge, saisie conservée", async () => {
    routes = { ...ok, "PUT /api/auth/profile": { status: 500 } }
    show(<ParametresPage />)
    await userEvent.type(await screen.findByLabelText("Prénom"), "x")
    await userEvent.click(screen.getByRole("button", { name: "Enregistrer" }))
    const alert = await screen.findByRole("alert")
    expect(alert.textContent).toContain("n’ont pas été enregistrées")
    expect(alert.className).toContain("text-destructive")
    expect(screen.queryByText("Profil enregistré.")).toBeNull()
    expect((screen.getByLabelText("Prénom") as HTMLInputElement).value).toBe("Awax")
  })
})

describe("Tableau de bord", () => {
  it("aucun bouton sans effet : chaque « En savoir plus » mène à une page", () => {
    show(<DashboardPage />)
    expect(screen.queryAllByRole("button")).toHaveLength(0)
    const links = screen.getAllByRole("link", { name: /^En savoir plus/ })
    expect(links).toHaveLength(5)
    for (const l of links) {
      expect(l.getAttribute("href")).toMatch(/^(\/dashboard\/|https:\/\/www\.service-public\.gouv\.fr\/)/)
    }
  })
})
