import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
// 24 résidences extraites de l'open data du CROUS le 20/12/2026.
import records from "./__fixtures__/crous-residences.json"
import {
  extractRentMin,
  fetchCrousHousingByCity,
  indexCrousRecords,
  isHousingCached,
  normalizeCityName,
  selectHousingForCity,
} from "./crous-housing"
import { cacheClear } from "./simple-cache"

const dataset = indexCrousRecords(records)
const ids = (city: string, codeInsee?: string) =>
  selectHousingForCity(dataset, city, codeInsee).map((h) => Number(h.id))

describe("recherche par ville", () => {
  it.each(["Saint-Étienne", "saint-etienne", "SAINT ETIENNE", "St Étienne"])(
    "ignore accents, casse et tirets : %s",
    (city) => {
      expect(ids(city, "42218")).toEqual([569, 579, 1327, 1206])
      expect(ids(city)).toEqual([569, 579, 1327, 1206])
    }
  )

  it("trouve les autres villes accentuées", () => {
    expect(ids("Nîmes", "30189")).toEqual([1271, 605])
    expect(ids("Orléans", "45234")).toEqual([719, 721, 1400])
  })

  it("sépare Saint-Denis de La Réunion et Saint-Denis de Seine-Saint-Denis", () => {
    expect(ids("Saint-Denis", "97411")).toEqual([1042, 1040])
    expect(ids("Saint-Denis", "93066")).toEqual([386, 387, 389])
  })

  it("ne confond pas une ville avec une rue ou une université", () => {
    expect(ids("Lyon", "69123")).toEqual([561, 1210])
    expect(ids("Lyon")).not.toContain(950) // 3 route de Lyon, Avignon
    expect(ids("Avignon", "84007")).toEqual([950])
    expect(ids("Paris", "75056")).toEqual([1388]) // Orsay : « Université Paris Saclay »
  })

  it("lit les adresses irrégulières", () => {
    expect(ids("Évry-Courcouronnes", "91228")).toEqual([220]) // « 91 000 Évry »
    expect(ids("Caen", "14118")).toEqual([344]) // « CS 25317 14070 CAEN CEDEX 04 »
    expect(ids("Nancy", "54395")).toEqual([650]) // code postal dans le contact
    expect(selectHousingForCity(dataset, "Creil", "60175")[0]).toMatchObject({
      city: "Creil",
      postalCode: "60100",
    })
  })

  it("ne renvoie rien pour une ville sans résidence", () => {
    expect(ids("Sarlat-la-Canéda", "24520")).toEqual([])
  })

  it("normalise œ, apostrophes et « cedex »", () => {
    expect(normalizeCityName("Vandœuvre-lès-Nancy")).toBe("vandoeuvre les nancy")
    expect(normalizeCityName("Villeneuve d’Ascq Cedex 2")).toBe(normalizeCityName("VILLENEUVE-D'ASCQ"))
  })
})

describe("loyer minimum", () => {
  it("garde le plus bas de la résidence Carré Invalides, pas l'avance de 100 €", () => {
    const [residence] = selectHousingForCity(dataset, "Paris", "75056")
    expect(residence.rentMin).toBe(300.76)
  })

  // Textes relevés dans l'open data.
  it.each([
    ["1 471,27 €", 1471.27],
    ["1\u00a0471,27\u00a0€ ou 1.200 €", 1200],
    ["Individuel : de 300,76 à 1 471,27 €", 300.76],
    ["T1 421 €", 421],
    ["T1 15 m² - 371,09€ T1 20 m² - 435,81€", 371.09],
    ["8 T1 bis de 37 m² : 479,36 à 505,59 € Dépôt de garantie : 265 à 290 €", 479.36],
    ["LOYER MENSUEL Studio : 353,00€ TCCT1 : 409,70€ TCC DÉPÔT DE GARANTIE Studio : 300€T1 : 310€", 353],
    ["14 m² : 299,00 € Dépot de garantie 280,00 € 92 chambres 14m² : 248,00 € Dépot de garantie 223,50 €", 248],
    ["Studio : 462 € Emplacement de parking : 124 €", 462],
    ["Apprentis tarif mois : 419,30 €/mois TCC tarif quinzaine : 209,60 €/quinzaine", 419.3],
    ["Loyer 26/27 : 274.20 €", 274.2],
    ["Tarif : entre 26,40 et 55 €", null],
    ["Arrêt Roubaix Eurotéléport", null],
    [null, null],
  ])("%s → %s", (infos, expected) => {
    expect(extractRentMin(infos)).toBe(expected)
  })
})

describe("téléchargement", () => {
  const fetchMock = vi.fn<typeof fetch>()

  beforeEach(() => {
    cacheClear()
    fetchMock.mockReset()
    vi.stubGlobal("fetch", fetchMock)
  })
  afterEach(() => vi.unstubAllGlobals())

  it("télécharge une seule fois pour des villes différentes, même en parallèle", async () => {
    fetchMock.mockResolvedValue(Response.json(records))
    const [lyon, nimes] = await Promise.all([
      fetchCrousHousingByCity("Lyon", "69123"),
      fetchCrousHousingByCity("Nîmes", "30189"),
    ])
    await fetchCrousHousingByCity("Orléans", "45234")
    expect(lyon).toHaveLength(2)
    expect(nimes).toHaveLength(2)
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(isHousingCached()).toBe(true)
  })

  it.each([
    ["erreur 500", () => new Response("détail interne", { status: 500 })],
    ["liste nationale vide", () => Response.json([])],
    ["format inattendu", () => Response.json({ message: "?" })],
  ])("lève une erreur sans la mettre en cache : %s", async (_, response) => {
    fetchMock.mockResolvedValueOnce(response())
    await expect(fetchCrousHousingByCity("Lyon", "69123")).rejects.toThrow(/CROUS Open Data/)
    expect(isHousingCached()).toBe(false)

    fetchMock.mockResolvedValueOnce(Response.json(records))
    await expect(fetchCrousHousingByCity("Lyon", "69123")).resolves.toHaveLength(2)
  })
})
