import { describe, expect, it } from "vitest"
import { readProblemDetail } from "@/lib/api"

describe("readProblemDetail", () => {
  it("préfère le détail, puis le titre", async () => {
    const both = new Response(JSON.stringify({ detail: "Détail", title: "Titre" }), { status: 400 })
    const titleOnly = new Response(JSON.stringify({ title: "Titre" }), { status: 400 })
    expect(await readProblemDetail(both)).toBe("Détail")
    expect(await readProblemDetail(titleOnly)).toBe("Titre")
  })

  it("reste lisible si la réponse n'est pas du JSON", async () => {
    const res = new Response("<html>", { status: 502, statusText: "Bad Gateway" })
    expect(await readProblemDetail(res)).toBe("Bad Gateway")
  })
})
