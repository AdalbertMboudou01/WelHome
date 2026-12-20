import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { fetchers, getExternalHousing, getExternalJobs } from "@/lib/api"

const fetchMock = vi.fn<typeof fetch>()
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status })

beforeEach(() => {
  fetchMock.mockReset()
  vi.stubGlobal("fetch", fetchMock)
})
afterEach(() => vi.unstubAllGlobals())

describe.each([
  ["getExternalJobs", () => getExternalJobs("Lyon", "69123"), "jobs"],
  ["getExternalHousing", () => getExternalHousing("Lyon", "69123"), "housing"],
] as const)("%s", (_name, call, key) => {
  it.each([502, 503])("%i : lève une Error avec meta.error", async (status) => {
    fetchMock.mockResolvedValue(json({ city: "Lyon", [key]: [], meta: { error: "Message étudiant" } }, status))
    await expect(call()).rejects.toThrow("Message étudiant")
  })

  it("réponse d'erreur illisible : message par défaut en français", async () => {
    fetchMock.mockResolvedValue(new Response("<html>", { status: 502 }))
    await expect(call()).rejects.toThrow(/indisponibles pour le moment/)
  })

  it("réseau coupé : message clair", async () => {
    fetchMock.mockRejectedValue(new TypeError("Failed to fetch"))
    await expect(call()).rejects.toThrow(/Connexion impossible/)
  })

  it("200 et liste vide : vraiment aucun résultat", async () => {
    const body = { city: "Lyon", [key]: [], meta: {} }
    fetchMock.mockResolvedValue(json(body))
    await expect(call()).resolves.toEqual(body)
  })

  it("transmet la ville et le code INSEE", async () => {
    fetchMock.mockResolvedValue(json({}))
    await call()
    expect(fetchMock).toHaveBeenCalledWith(`/api/external/${key}?city=Lyon&codeInsee=69123`)
  })
})

it("fetchers.externalHousing transmet le code INSEE, facultatif", async () => {
  fetchMock.mockImplementation(async () => json({}))
  await fetchers.externalHousing("Saint-Denis", "97411")
  await fetchers.externalHousing("Saint-Denis")
  expect(fetchMock.mock.calls.map(([url]) => url)).toEqual([
    "/api/external/housing?city=Saint-Denis&codeInsee=97411",
    "/api/external/housing?city=Saint-Denis",
  ])
})
