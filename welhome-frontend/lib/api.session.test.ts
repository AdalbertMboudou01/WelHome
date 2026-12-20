// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { checkSession, updateProfile } from "@/lib/api"
import { getToken, setToken } from "@/lib/auth-storage"

const fetchMock = vi.fn<typeof fetch>()
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status })

beforeEach(() => {
  fetchMock.mockReset()
  vi.stubGlobal("fetch", fetchMock)
  localStorage.clear()
})
afterEach(() => vi.unstubAllGlobals())

describe("checkSession", () => {
  it("sans jeton : invalide, sans appel réseau", async () => {
    expect(await checkSession()).toBe("invalid")
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it("401 : invalide et jeton effacé", async () => {
    setToken("t")
    fetchMock.mockResolvedValue(json({}, 401))
    expect(await checkSession()).toBe("invalid")
    expect(getToken()).toBeNull()
  })

  it.each([500, 502, 503, 404])("%i : indisponible, jeton conservé", async (status) => {
    setToken("t")
    fetchMock.mockResolvedValue(json({}, status))
    expect(await checkSession()).toBe("unavailable")
    expect(getToken()).toBe("t")
  })

  it("réseau coupé : indisponible, jeton conservé", async () => {
    setToken("t")
    fetchMock.mockRejectedValue(new TypeError("Failed to fetch"))
    expect(await checkSession()).toBe("unavailable")
    expect(getToken()).toBe("t")
  })
})

describe("updateProfile", () => {
  it("envoie une chaîne vide pour effacer, jamais null, et ne touche pas à la langue", async () => {
    setToken("t")
    fetchMock.mockResolvedValue(json({ firstName: "", lastName: "Diallo", locale: "fr" }))
    await updateProfile({ firstName: "  ", lastName: " Diallo " })
    const [url, init] = fetchMock.mock.calls[0]
    expect(url).toBe("/api/auth/profile")
    expect(init?.method).toBe("PUT")
    expect(JSON.parse(String(init?.body))).toEqual({ firstName: "", lastName: "Diallo" })
  })
})
