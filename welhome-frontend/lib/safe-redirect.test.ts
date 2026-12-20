import { describe, expect, it } from "vitest"
import { DEFAULT_REDIRECT, safeNextPath, withNext } from "@/lib/safe-redirect"

/** Reproduit la lecture du paramètre dans l'URL, qui décode une fois. */
const fromUrl = (query: string) => safeNextPath(new URLSearchParams(query).get("next"))

describe("safeNextPath", () => {
  it.each([
    "/dashboard",
    "/dashboard/sante/securite-sociale",
    "/dashboard/job?ville=Lyon&page=2",
    "/dashboard/sante#urgences",
    "/dashboard/job/ext/123%2F4",
  ])("garde la page interne %s", (path) => {
    expect(safeNextPath(path)).toBe(path)
  })

  it.each([null, undefined, "", "   ", "dashboard", "@example.org"])("refuse %j", (value) => {
    expect(safeNextPath(value)).toBe(DEFAULT_REDIRECT)
  })

  it.each([
    "//example.org",
    "///example.org",
    "/\\example.org",
    "\\\\example.org",
    "/\t/example.org",
    "/\n/example.org",
    "/.//example.org",
    "/dashboard/..//example.org",
    "/%2Fexample.org",
    "/%5Cexample.org",
    "/%2e%2e//example.org",
    "https://example.org",
    "https:example.org",
    "HTTPS://example.org",
    " //example.org",
    "javascript:alert(1)",
    "data:text/html,x",
  ])("refuse la sortie du site %j", (value) => {
    expect(safeNextPath(value)).toBe(DEFAULT_REDIRECT)
  })

  it.each([
    "next=//example.org",
    "next=%2F%2Fexample.org",
    "next=%2F%5Cexample.org",
    "next=/%09/example.org",
    "next=%252F%252Fexample.org",
    "next=/%252Fexample.org",
    "next=https%3A%2F%2Fexample.org",
  ])("refuse la version encodée %s", (query) => {
    expect(fromUrl(query)).toBe(DEFAULT_REDIRECT)
  })

  it.each(["/login", "/login?next=/login", "/register/compte"])("évite la boucle %s", (path) => {
    expect(safeNextPath(path)).toBe(DEFAULT_REDIRECT)
  })

  it("accepte une page dont le nom commence seulement par login", () => {
    expect(safeNextPath("/loginaide")).toBe("/loginaide")
  })

  it("le résultat reste toujours sur le site", () => {
    for (const v of ["/a//b", "/a/%2F/b", "/?next=//example.org", "/dashboard?u=https://example.org"]) {
      expect(new URL(safeNextPath(v), "https://welhome.test").origin).toBe("https://welhome.test")
    }
  })
})

describe("withNext", () => {
  it("conserve une page interne et remplace le reste", () => {
    expect(withNext("/login", "/dashboard/sante")).toBe("/login?next=%2Fdashboard%2Fsante")
    expect(withNext("/register", "//example.org")).toBe("/register?next=%2Fdashboard")
  })
})
