import { NextRequest } from "next/server"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import records from "@/lib/__fixtures__/crous-residences.json"
import { cacheClear, cacheSize } from "@/lib/simple-cache"
import { GET as getHousing } from "./housing/route"
import { GET as getJobs } from "./jobs/route"

const fetchMock = vi.fn<typeof fetch>()
const logs = vi.spyOn(console, "error")

const request = (params: Record<string, string>) =>
  new NextRequest(`http://localhost/api/external/x?${new URLSearchParams(params)}`)

beforeEach(() => {
  cacheClear()
  fetchMock.mockReset()
  logs.mockReset()
  vi.stubGlobal("fetch", fetchMock)
  vi.stubEnv("FRANCE_TRAVAIL_CLIENT_ID", "id-de-test")
  vi.stubEnv("FRANCE_TRAVAIL_CLIENT_SECRET", "secret-de-test")
})
afterEach(() => {
  vi.unstubAllGlobals()
  vi.unstubAllEnvs()
})

describe("validation", () => {
  it.each([
    {},
    { city: " " },
    { city: "Lyon<script>" },
    { city: "Lyon\" or 1=1" },
    { city: "x".repeat(81) },
    { city: "Lyon", codeInsee: "6912" },
    { city: "Lyon", codeInsee: "69123&x=1" },
  ])("refuse %j avec un 400, sans appel externe", async (params) => {
    for (const GET of [getHousing, getJobs]) {
      const res = await GET(request(params as Record<string, string>))
      expect(res.status).toBe(400)
      expect((await res.json()).meta.error).toBeTruthy()
    }
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it.each([
    ["L'Haÿ-les-Roses", "94038"],
    ["Ajaccio", "2a004"],
    ["Saint-Étienne", "42218"],
  ])("accepte %s (%s)", async (city, codeInsee) => {
    fetchMock.mockResolvedValue(Response.json(records))
    expect((await getHousing(request({ city, codeInsee }))).status).toBe(200)
  })
})

describe("GET /api/external/housing", () => {
  it("répond 200 avec les résidences, puis depuis le cache", async () => {
    fetchMock.mockResolvedValue(Response.json(records))
    const first = await (await getHousing(request({ city: "Nîmes", codeInsee: "30189" }))).json()
    expect(first.meta).toEqual({ housingCount: 2, source: "CROUS Open Data", cached: false })
    const second = await (await getHousing(request({ city: "Nîmes", codeInsee: "30189" }))).json()
    expect(second.meta.cached).toBe(true)
  })

  it("répond 200 et une liste vide quand il n'y a vraiment rien", async () => {
    fetchMock.mockResolvedValue(Response.json(records))
    const res = await getHousing(request({ city: "Sarlat-la-Canéda", codeInsee: "24520" }))
    expect(res.status).toBe(200)
    expect((await res.json()).housing).toEqual([])
  })

  it("répond 502 sans détail technique, gardé dans les journaux", async () => {
    fetchMock.mockResolvedValue(new Response("stack trace interne", { status: 500 }))
    const res = await getHousing(request({ city: "Lyon" }))
    const body = await res.text()
    expect(res.status).toBe(502)
    expect(body).toContain("momentanément indisponibles")
    expect(body).not.toMatch(/stack trace|500/)
    expect(logs.mock.calls.flat().join(" ")).toContain("stack trace interne")
  })

  it("répond 502 si le réseau est coupé", async () => {
    fetchMock.mockRejectedValue(new TypeError("fetch failed"))
    expect((await getHousing(request({ city: "Lyon" }))).status).toBe(502)
  })

  it("ne remplit pas le cache avec des villes inventées", async () => {
    fetchMock.mockImplementation(async () => Response.json(records))
    for (let i = 0; i < 30; i++) await getHousing(request({ city: `Ville${"a".repeat(i)}` }))
    expect(cacheSize()).toBe(1)
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })
})

describe("GET /api/external/jobs", () => {
  it("répond 503 sans clé, sans citer la configuration", async () => {
    vi.stubEnv("FRANCE_TRAVAIL_CLIENT_ID", "")
    const res = await getJobs(request({ city: "Lyon", codeInsee: "69123" }))
    const body = await res.text()
    expect(res.status).toBe(503)
    expect(body).toContain("pas encore disponibles")
    expect(body).not.toMatch(/CLIENT_|env|TODO|cl[ée]/i)
    expect(logs).toHaveBeenCalled()
  })

  it("répond 502 si France Travail est en panne, sans secret dans les journaux", async () => {
    fetchMock.mockResolvedValue(new Response("invalid_client", { status: 400 }))
    const res = await getJobs(request({ city: "Lyon", codeInsee: "69123" }))
    const body = await res.text()
    expect(res.status).toBe(502)
    expect(body).not.toContain("invalid_client")
    expect(logs.mock.calls.flat().join(" ")).toContain("invalid_client")
    expect(logs.mock.calls.flat().join(" ")).not.toContain("secret-de-test")
  })
})
