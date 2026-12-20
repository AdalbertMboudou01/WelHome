import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import {
  type FranceTravailOffreRaw,
  MissingCredentialsError,
  fetchStudentJobsByCity,
  isStudentJob,
} from "./france-travail"
import { cacheClear } from "./simple-cache"

// Offres écrites pour les tests : aucune clé France Travail n'est encore disponible.
const offer = (fields: Partial<FranceTravailOffreRaw>): FranceTravailOffreRaw => ({
  id: "1",
  intitule: "Vendeur / Vendeuse (H/F)",
  typeContrat: "CDD",
  dureeTravailLibelleConverti: "Temps partiel",
  ...fields,
})

describe("filtre job étudiant", () => {
  it.each<[string, Partial<FranceTravailOffreRaw>]>([
    ["« synthèse » n'est pas une thèse", { description: "Vous avez l'esprit de synthèse." }],
    ["rattaché au directeur", { description: "Rattaché au directeur du magasin, vous accueillez les clients." }],
    ["école d'ingénieurs (description)", { description: "Accueil du soir dans une école d’ingénieurs." }],
    ["école d'ingénieurs (intitulé)", { intitule: "Agent d'accueil en école d'ingénieurs (H/F)" }],
    ["temps plein saisonnier", { typeContrat: "SAI", dureeTravailLibelleConverti: "Temps plein" }],
    ["temps plein d'été en CDD", { description: "Job d'été, juillet et août.", dureeTravailLibelleConverti: "Temps plein" }],
    ["aide à l'apprentissage", { intitule: "Soutien scolaire", description: "Apprentissage de la lecture." }],
    ["horaires en alternance", { description: "Horaires du matin et du soir en alternance." }],
    ["ancienneté de l'entreprise", { description: "Forte de ses 20 ans d'expérience, notre enseigne recrute." }],
    ["débutant accepté", { experienceExige: "D", experienceLibelle: "Débutant accepté" }],
    ["expérience courte", { experienceExige: "E", experienceLibelle: "6 mois" }],
  ])("accepte : %s", (_, fields) => {
    expect(isStudentJob(offer(fields))).toBe(true)
  })

  it.each<[string, Partial<FranceTravailOffreRaw>]>([
    ["CDI avec 10 ans d'expérience (champ dédié)", {
      intitule: "Comptable (H/F)", typeContrat: "CDI", experienceExige: "E", experienceLibelle: "10 An(s)",
    }],
    ["CDI avec 10 ans d'expérience (description)", {
      intitule: "Comptable (H/F)", typeContrat: "CDI", description: "Vous justifiez de 10 ans d'expérience.",
    }],
    ["expérience « d'au moins 5 ans »", { description: "Expérience d'au moins 5 ans exigée." }],
    ["expert-comptable", { intitule: "Expert-comptable (H/F)", typeContrat: "CDI" }],
    ["directeur", { intitule: "Directeur / Directrice de magasin" }],
    ["ingénieure", { intitule: "Ingénieure d'études" }],
    ["infirmier", { intitule: "Infirmier / Infirmière" }],
    ["temps plein hors saison", { dureeTravailLibelleConverti: "Temps plein" }],
    ["CDI temps plein qui cite l'été", {
      typeContrat: "CDI", dureeTravailLibelleConverti: "Temps plein", description: "Forte activité pour l'été.",
    }],
    ["alternance (champ dédié)", { alternance: true }],
    ["alternance (intitulé)", { intitule: "Vendeur en alternance" }],
    ["contrat d'apprentissage", { description: "Contrat d'apprentissage de 2 ans." }],
    ["aucun signal étudiant", { intitule: "Comptable", dureeTravailLibelleConverti: "" }],
  ])("refuse : %s", (_, fields) => {
    expect(isStudentJob(offer(fields))).toBe(false)
  })
})

describe("appels France Travail (simulés)", () => {
  const fetchMock = vi.fn<typeof fetch>()
  const token = (value: string, expires_in = 1_500) => Response.json({ access_token: value, expires_in })
  const offers = () => Response.json({ resultats: [offer({ lieuTravail: { libelle: "69 - Lyon", commune: "69123" } })] })
  const tokenCalls = () => fetchMock.mock.calls.filter(([url]) => String(url).includes("oauth2")).length
  const bearer = (call: number) =>
    (fetchMock.mock.calls[call][1]?.headers as Record<string, string>).Authorization

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] })
    cacheClear()
    fetchMock.mockReset()
    vi.stubGlobal("fetch", fetchMock)
    vi.stubEnv("FRANCE_TRAVAIL_CLIENT_ID", "id-de-test")
    vi.stubEnv("FRANCE_TRAVAIL_CLIENT_SECRET", "secret-de-test")
  })
  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
    vi.unstubAllEnvs()
  })

  it.each([
    ["absentes", "", ""],
    ["recopiées de .env.example", "PAR_welhome_XXXXXXXX", "XXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX"],
  ])("signale des clés %s sans appeler France Travail", async (_, id, secret) => {
    vi.stubEnv("FRANCE_TRAVAIL_CLIENT_ID", id)
    vi.stubEnv("FRANCE_TRAVAIL_CLIENT_SECRET", secret)
    await expect(fetchStudentJobsByCity("Lyon", "69123")).rejects.toBeInstanceOf(MissingCredentialsError)
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it("redemande un jeton avant son expiration réelle (25 min)", async () => {
    fetchMock
      .mockResolvedValueOnce(token("A")).mockResolvedValueOnce(offers())
      .mockResolvedValueOnce(offers())
      .mockResolvedValueOnce(token("B")).mockResolvedValueOnce(offers())
    await fetchStudentJobsByCity("Lyon", "69123")
    vi.advanceTimersByTime(20 * 60_000)
    await fetchStudentJobsByCity("Lyon", "69123")
    expect(tokenCalls()).toBe(1)
    vi.advanceTimersByTime(4 * 60_000) // 24 min
    await fetchStudentJobsByCity("Nîmes", "30189")
    expect(tokenCalls()).toBe(2)
    expect(bearer(4)).toBe("Bearer B")
  })

  it("renouvelle le jeton une fois sur 401", async () => {
    fetchMock
      .mockResolvedValueOnce(token("A")).mockResolvedValueOnce(new Response("", { status: 401 }))
      .mockResolvedValueOnce(token("B")).mockResolvedValueOnce(offers())
    const jobs = await fetchStudentJobsByCity("Lyon", "69123")
    expect(jobs).toMatchObject([{ city: "Lyon", postalCode: "" }])
    expect(bearer(3)).toBe("Bearer B")
  })

  it("abandonne après un deuxième 401", async () => {
    fetchMock.mockImplementation(async (url) =>
      String(url).includes("oauth2") ? token("A") : new Response("", { status: 401 })
    )
    await expect(fetchStudentJobsByCity("Lyon", "69123")).rejects.toThrow(/401/)
    expect(fetchMock).toHaveBeenCalledTimes(4)
  })

  it("cherche par département et partage le cache entre communes voisines", async () => {
    fetchMock.mockResolvedValueOnce(token("A")).mockResolvedValueOnce(offers())
    await fetchStudentJobsByCity("Saint-Denis", "97411")
    await fetchStudentJobsByCity("Saint-Pierre", "97416")
    expect(fetchMock).toHaveBeenCalledTimes(2)
    expect(String(fetchMock.mock.calls[1][0])).toContain("departement=974")
  })

  it("rend une liste vide sur 204", async () => {
    fetchMock.mockResolvedValueOnce(token("A")).mockResolvedValueOnce(new Response(null, { status: 204 }))
    await expect(fetchStudentJobsByCity("Lyon", "69123")).resolves.toEqual([])
  })
})
