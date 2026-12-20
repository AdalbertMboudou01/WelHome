import { renderToStaticMarkup } from "react-dom/server"
import { beforeEach, describe, expect, it, vi } from "vitest"
import JobPage from "../job/page"
import { useStudentJobs } from "../job/use-student-jobs"
import LogementPage from "./page"
import { rentLabel } from "./rent-label"
import { useCrousHousing } from "./use-crous-housing"

vi.mock("./use-crous-housing")
vi.mock("../job/use-student-jobs")

const base = {
  city: "Nîmes",
  missingCity: false,
  isLoading: false,
  isRefreshing: false,
  errorMessage: null,
  refresh: vi.fn(),
}
const residence = {
  id: "1", title: "Résidence Test", residenceName: "Résidence Test", city: "Nîmes", address: "",
  postalCode: "30000", lat: null, lon: null, rentMin: 300.7, rentMax: null, shortDesc: null,
  imageUrl: null, services: null, housingType: "", accessibility: false, source: "CROUS" as const,
  crousUrl: null,
}

const pages = [
  {
    name: "logement",
    render: (state: object) => {
      vi.mocked(useCrousHousing).mockReturnValue({ ...base, housing: undefined, ...state })
      return renderToStaticMarkup(<LogementPage />)
    },
    empty: { housing: [] },
    emptyText: "Aucune résidence CROUS trouvée",
  },
  {
    name: "emploi",
    render: (state: object) => {
      vi.mocked(useStudentJobs).mockReturnValue({ ...base, jobs: undefined, ...state })
      return renderToStaticMarkup(<JobPage />)
    },
    empty: { jobs: [] },
    emptyText: "Aucune offre trouvée",
  },
]

beforeEach(() => vi.resetAllMocks())

describe.each(pages)("page $name", ({ render, empty, emptyText }) => {
  it("montre une panne comme une panne, avec Réessayer", () => {
    const html = render({ errorMessage: "Source en panne." })
    expect(html).toContain("Source en panne.")
    expect(html).toContain("Réessayer")
    expect(html).not.toContain(emptyText)
  })

  it("distingue un vrai résultat vide", () => {
    const html = render(empty)
    expect(html).toContain(emptyText)
    expect(html).not.toContain("Réessayer")
  })

  it("garde la liste si seule l'actualisation échoue", () => {
    const html = render({ ...empty, errorMessage: "Source en panne." })
    expect(html).toContain("Actualisation impossible")
    expect(html).not.toContain("Réessayer")
  })

  it("explique une ville manquante au lieu de charger sans fin", () => {
    expect(render({ city: undefined, missingCity: true })).toContain("Ville non renseignée")
  })

  it("n'affiche aucun message technique", () => {
    expect(render({ errorMessage: "Source en panne." })).not.toMatch(/CLIENT_|\.env|API/)
  })
})

describe("loyer", () => {
  it("s'affiche au format français", () => {
    expect(pages[0].render({ housing: [residence] })).toContain("À partir de 300,70 €/mois")
    expect(rentLabel(1471.27)?.replace(/\s/g, " ")).toBe("À partir de 1 471,27 €/mois")
    expect(rentLabel(412)).toBe("À partir de 412 €/mois")
    expect(rentLabel(null)).toBeNull()
  })
})
