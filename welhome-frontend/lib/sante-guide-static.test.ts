import { describe, expect, it } from "vitest"
import {
  EMERGENCY_NUMBERS,
  SANTE_GUIDES_STATIC,
  STATIC_SLUG_SYNTHETIC_CATEGORY,
  getStaticSanteGuide,
  mergeGuidesWithStatic,
} from "@/lib/sante-guide-static"

const guides = Object.entries(SANTE_GUIDES_STATIC)
const allText = (g: unknown) => JSON.stringify(g)

/** Domaines officiels relus pour T-101 (suivi/docs/sources-sante.md). */
const OFFICIAL = [
  "www.ameli.fr",
  "etudiant-etranger.ameli.fr",
  "annuairesante.ameli.fr",
  "www.service-public.gouv.fr",
  "info.urgence114.fr",
  "www.3237.fr",
  "monpharmacien-idf.fr",
  "www.iledefrance.ars.sante.fr",
]

describe("guides santé", () => {
  it.each(guides)("%s : liens officiels en https", (_slug, g) => {
    expect(g.content.links?.length).toBeGreaterThan(0)
    for (const { url } of g.content.links ?? []) {
      const u = new URL(url)
      expect(u.protocol).toBe("https:")
      expect(OFFICIAL).toContain(u.hostname)
    }
  })

  it.each(guides)("%s : pas de mot courant sans accent", (_slug, g) => {
    expect(allText(g)).not.toMatch(
      /\b(securite|numero|numeros|sante|medecin|medecins|etudiant etranger|declaration|piece|pieces|francais|decla?rer|verifier|medicale|urgence europeennes)\b(?!\.|-|\/)/i
    )
  })

  it("chaque guide a une catégorie", () => {
    expect(Object.keys(STATIC_SLUG_SYNTHETIC_CATEGORY).sort()).toEqual(guides.map(([s]) => s).sort())
  })

  it("la Sécurité sociale passe d'abord par le site des étudiants étrangers", () => {
    const g = getStaticSanteGuide("securite-sociale")!
    expect(g.content.steps[0].title).toContain("etudiant-etranger.ameli.fr")
    expect(g.content.links?.[0].url).toBe("https://etudiant-etranger.ameli.fr/")
  })

  it("donne les cinq numéros d'urgence", () => {
    expect(EMERGENCY_NUMBERS.map((n) => n.number)).toEqual(["15", "17", "18", "112", "114"])
  })
})

describe("mergeGuidesWithStatic", () => {
  it("service santé en panne : tous les guides WelHome restent listés", () => {
    expect(mergeGuidesWithStatic([]).map((g) => g.slug)).toEqual(guides.map(([s]) => s))
  })

  it("un guide présent des deux côtés n'apparaît qu'une fois, avec le texte WelHome", () => {
    const list = mergeGuidesWithStatic([
      { id: 5, title: "Ancien", summary: "Ancien", sourceName: "x", sourceUrl: "x", category: "SOINS", slug: "medecin-traitant" },
    ])
    const found = list.filter((g) => g.slug === "medecin-traitant")
    expect(found).toHaveLength(1)
    expect(found[0].title).toBe(SANTE_GUIDES_STATIC["medecin-traitant"].title)
  })
})
