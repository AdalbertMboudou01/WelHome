/**
 * Service CROUS Open Data — Logements étudiants
 *
 * Dataset national : fr_crous_logement_france_entiere (820 résidences)
 * Source : https://data.enseignementsup-recherche.gouv.fr
 * Aucune clé API requise (open data public).
 */

import { cacheGet, cacheSet, cacheHas, TTL } from "./simple-cache"
import type { CrousHousing } from "./types"

// ─── Endpoint ─────────────────────────────────────────────────────────────────

const CROUS_DATASET_URL =
  "https://data.enseignementsup-recherche.gouv.fr/api/explore/v2.1/catalog/datasets/fr_crous_logement_france_entiere/records"

const CROUS_BOOKING_URL = "https://trouverunlogement.lescrous.fr/"

// ─── Types raw API ────────────────────────────────────────────────────────────

interface CrousGeo {
  lon?: number
  lat?: number
}

interface CrousRawRecord {
  id?: number | string
  title?: string
  short_desc?: string
  zone?: string
  infos?: string
  services?: string
  contact?: string
  address?: string
  mail?: string
  phone?: string
  interneturl?: string
  appointmenturl?: string | null
  bookingurl?: string | null
  house_services?: string
  images?: string
  geocalisation?: CrousGeo
  regions?: string
}

interface CrousApiResponse {
  results?: CrousRawRecord[]
  total_count?: number
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** Extrait le code postal depuis une adresse (ex: "2 rue Foch 69005 Lyon" → "69005") */
function extractPostalCode(address: string): string {
  const m = address.match(/\b(\d{5})\b/)
  return m ? m[1] : ""
}

/** Extrait la ville depuis le champ `zone` ou `address`.
 *  zone="Lyon 5ème" → "Lyon" | address="... 69005 Lyon" → "Lyon"
 */
function extractCity(zone?: string, address?: string): string {
  if (zone) {
    // Supprime les arrondissements/quartiers → garde le premier mot(s) connu
    return zone.replace(/\s+\d+ème|\s+\d+er|\s+\d+e$/i, "").trim()
  }
  if (address) {
    // Dernier mot après le code postal
    const m = address.match(/\d{5}\s+(.+)$/)
    if (m) return m[1].trim()
  }
  return ""
}

/**
 * Tente d'extraire un loyer minimum depuis le champ infos (texte libre).
 * Ex: "Chambre standard : 230 €/mois" → 230
 */
function extractRentMin(infos?: string): number | null {
  if (!infos) return null
  const m = infos.match(/(\d[\d\s]*(?:,\d+)?)\s*€/)
  if (!m) return null
  const n = Number.parseFloat(m[1].replace(/\s/g, "").replace(",", "."))
  return Number.isNaN(n) || n < 100 || n > 3000 ? null : n
}

/** Parse le champ house_services JSON → liste de strings */
function parseHouseServices(raw?: string): string[] {
  if (!raw) return []
  try {
    const parsed = JSON.parse(raw) as { house_service?: string | string[] }
    const hs = parsed.house_service
    if (!hs) return []
    return Array.isArray(hs) ? hs : [hs]
  } catch {
    return []
  }
}

/** Extrait la première URL d'image depuis le champ images JSON */
function extractImageUrl(raw?: string): string | null {
  if (!raw) return null
  try {
    const parsed = JSON.parse(raw) as { url?: string | string[] }
    const urls = parsed.url
    if (!urls) return null
    return Array.isArray(urls) ? (urls[0] ?? null) : urls
  } catch {
    return null
  }
}

// ─── Normalisation ─────────────────────────────────────────────────────────────

function normalizeRecord(raw: CrousRawRecord, index: number): CrousHousing {
  const services = parseHouseServices(raw.house_services)
  const accessibility = services.some((s) =>
    s.toLowerCase().includes("pmr") || s.toLowerCase().includes("accessible")
  )

  const address = raw.address?.trim() ?? raw.contact?.trim() ?? ""
  const postalCode = extractPostalCode(address)
  const city = extractCity(raw.zone, address)
  const rentMin = extractRentMin(raw.infos)

  const officialUrl =
    raw.bookingurl?.trim() ||
    raw.appointmenturl?.trim() ||
    raw.interneturl?.trim() ||
    CROUS_BOOKING_URL

  return {
    id: String(raw.id ?? `crous-${index}`),
    title: raw.title?.trim() ?? "Résidence CROUS",
    residenceName: raw.title?.trim() ?? "Résidence CROUS",
    city,
    address,
    postalCode,
    lat: raw.geocalisation?.lat ?? null,
    lon: raw.geocalisation?.lon ?? null,
    rentMin,
    rentMax: null, // non structuré dans ce dataset
    shortDesc: raw.short_desc?.trim() ?? null,
    imageUrl: extractImageUrl(raw.images),
    services: raw.services?.trim() ?? null,
    housingType: "Résidence universitaire",
    accessibility,
    source: "CROUS",
    officialUrl,
  }
}

// ─── Appel API ─────────────────────────────────────────────────────────────────

/**
 * Récupère les logements CROUS pour une ville.
 * @param cityName Nom de la commune (ex: "Lyon", "Paris", "Bordeaux")
 */
export async function fetchCrousHousingByCity(cityName: string): Promise<CrousHousing[]> {
  const key = `crous_housing_${cityName.toLowerCase().trim()}`

  const cached = cacheGet<CrousHousing[]>(key)
  if (cached) return cached

  const cityEscaped = cityName.replace(/"/g, "").trim()

  // Filtre sur l'adresse ET la zone (couvre les villes avec arrondissements)
  const whereClause = `address like "${cityEscaped}" or zone like "${cityEscaped}"`

  const params = new URLSearchParams({
    where: whereClause,
    limit: "100",
    select: "id,title,short_desc,zone,infos,services,address,interneturl,appointmenturl,bookingurl,house_services,images,geocalisation",
  })

  const url = `${CROUS_DATASET_URL}?${params.toString()}`

  const res = await fetch(url, {
    headers: { Accept: "application/json" },
    cache: "no-store",
  })

  if (!res.ok) {
    const text = await res.text().catch(() => "")
    throw new Error(`CROUS Open Data erreur ${res.status}: ${text}`)
  }

  const data = (await res.json()) as CrousApiResponse
  const raw = data.results ?? []

  const housing = raw.map((r, i) => normalizeRecord(r, i))

  cacheSet(key, housing, TTL.HOUSING)
  return housing
}

/** Indique si le résultat pour cette ville est déjà en cache. */
export function isHousingCached(cityName: string): boolean {
  return cacheHas(`crous_housing_${cityName.toLowerCase().trim()}`)
}
