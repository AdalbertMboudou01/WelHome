/**
 * Service CROUS Open Data — Logements étudiants
 *
 * Jeu de données national : fr_crous_logement_france_entiere (environ 830 résidences)
 * Source : https://data.enseignementsup-recherche.gouv.fr
 * Aucune clé API requise (open data public).
 *
 * Le jeu complet est téléchargé en une fois puis filtré ici. La recherche texte
 * de l'API ignore les villes accentuées (« Nîmes » → 0) et confond une ville avec
 * une rue (« route de Lyon » à Avignon) ou un homonyme (Saint-Denis 93 / 974).
 */

import { cacheGet, cacheSet, cacheHas, TTL } from "./simple-cache"
import type { CrousHousing } from "./types"

const CROUS_DATASET_URL =
  "https://data.enseignementsup-recherche.gouv.fr/api/explore/v2.1/catalog/datasets/fr_crous_logement_france_entiere/exports/json"

const CROUS_FIELDS =
  "id,title,short_desc,zone,infos,services,address,contact,interneturl,house_services,images,geocalisation,regions"

const CROUS_TIMEOUT_MS = 15_000
const CROUS_CACHE_KEY = "crous_dataset"

// ─── Types bruts ──────────────────────────────────────────────────────────────

export interface CrousRawRecord {
  id?: number | string | null
  title?: string | null
  short_desc?: string | null
  zone?: string | null
  infos?: string | null
  services?: string | null
  address?: string | null
  contact?: string | null
  interneturl?: string | null
  house_services?: string | null
  images?: string | null
  geocalisation?: { lon?: number; lat?: number } | null
  regions?: string | null
}

interface IndexedHousing {
  housing: CrousHousing
  /** Commune lue dans l'adresse, normalisée */
  communeKey: string
  /** Ville citée par le secteur CROUS (« Lyon 7ème » → « lyon »), normalisée */
  zoneKey: string
  department: string | null
  region: string
}

interface CrousDataset {
  items: IndexedHousing[]
  /** Départements présents dans chaque région, pour les adresses sans code postal */
  departmentsByRegion: Map<string, Set<string>>
}

// ─── Communes ─────────────────────────────────────────────────────────────────

/** « Saint-Étienne », « ST ETIENNE » et « saint etienne » donnent la même clé. */
export function normalizeCityName(name: string): string {
  return name
    .toLowerCase()
    .replace(/œ/g, "oe")
    .replace(/æ/g, "ae")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\bcedex\b.*$/, "")
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\bst\b/g, "saint")
    .replace(/\bste\b/g, "sainte")
    .trim()
}

/** Numéro de département : 69123 → 69, 97411 → 974, 2A004 → 20 (comme les codes postaux corses). */
function departmentFromInsee(codeInsee: string): string {
  if (/^2[AB]/i.test(codeInsee)) return "20"
  return departmentFromPostalCode(codeInsee)
}

function departmentFromPostalCode(postalCode: string): string {
  return postalCode.startsWith("97") ? postalCode.slice(0, 3) : postalCode.slice(0, 2)
}

/**
 * Quartiers et anciennes communes que le CROUS écrit à la place du nom officiel.
 * Clé : code INSEE de la commune actuelle.
 */
const LOCAL_NAMES: Record<string, readonly string[]> = {
  "19031": ["brive"],
  "68056": ["brunstatt"],
  "86062": ["futuroscope chasseneuil"],
  "91228": ["evry"],
  "95127": ["cergy pontoise"],
  "97229": ["shcoelcher"], // faute présente dans la source
  "97411": ["sainte clotilde"],
}

/** Code postal et commune : dernier couple « 69005 Lyon » du texte. */
function findPostalCity(text: string): { postalCode: string; city: string } | null {
  const matches = [...text.matchAll(/(?<!\d)(\d{2}\s?\d{3})(?!\d)[\s-]*([^\r\n\d]*)/g)]
  const last = matches.at(-1)
  if (!last) return null
  return {
    postalCode: last[1].replace(/\s/g, ""),
    city: last[2]
      .replace(/(?<=\p{Ll})\p{Lu}.*$/u, "") // mots collés : « CreilTéléphone »
      .replace(/\s*\bc[ée]dex\b.*$/i, "")
      .replace(/\s*(t[ée]l|e-?mail|mail|m[ée]l|courriel)\b.*$/i, "")
      .replace(/[\s.,;:-]+$/, "")
      .trim(),
  }
}

/** Retire les précisions de secteur : « Lyon 7ème », « Lille (CHR) », « Rennes ouest-Villejean ». */
function cityFromZone(zone: string): string {
  return zone
    .replace(/\s*(\(|\s-\s|\d|\b(centre|campus|nord|sud|est|ouest|rive|domaine)\b).*$/i, "")
    .trim()
}

// ─── Loyer ────────────────────────────────────────────────────────────────────

const AMOUNT = String.raw`(?<![\w.,/])\d{1,3}(?:[\s.]\d{3})+(?:[.,]\s?\d{1,2})?|(?<![\w.,/])\d+(?:[.,]\s?\d{1,2})?`

/** Un mot qui annonce un loyer, une somme à ignorer (dépôt, parking…) ou un montant. */
const RENT_TOKENS = new RegExp(
  [
    String.raw`(?<other>avance[^€]{0,60}?loyer|d[ée]p[ôo]t|caution|garantie|provision|parking|garage|stationnement|frais|acompte|arrhes|assurance|r[ée]servation)`,
    String.raw`(?<rent>loyers?|tarifs?|redevances?|types? de logements?|\d+\s+(?:chambres?|studios?|studettes?|logements?|appartements?|t\s?\d))`,
    String.raw`(?:(?<low>${AMOUNT})\s*€?\s*(?:à|et|-)\s*)?(?<amount>${AMOUNT})\s*(?:€|euros?\b)(?!\s*(?:T[TC]C\s*)?(?:/|par)\s*(?:jour|nuit|semaine|quinzaine))`,
  ].join("|"),
  "gi"
)

const MIN_RENT = 100
const MAX_RENT = 3_000

function parseAmount(raw: string | undefined): number | null {
  if (!raw) return null
  const compact = raw.replace(/\s/g, "").replace(/\.(?=\d{3}(?:\D|$))/g, "").replace(",", ".")
  const value = Number.parseFloat(compact)
  return value >= MIN_RENT && value <= MAX_RENT ? value : null
}

/**
 * Loyer mensuel le plus bas cité dans le texte libre, hors dépôt de garantie,
 * caution, parking et frais. « 1 471,27 € … de 300,76 à 350 € » → 300.76
 */
export function extractRentMin(infos?: string | null): number | null {
  if (!infos) return null
  let min: number | null = null
  let ignoring = false
  for (const { groups } of infos.matchAll(RENT_TOKENS)) {
    if (groups?.other) ignoring = true
    else if (groups?.rent) ignoring = false
    else if (!ignoring) {
      for (const value of [parseAmount(groups?.low), parseAmount(groups?.amount)]) {
        if (value !== null && (min === null || value < min)) min = value
      }
    }
  }
  return min
}

// ─── Normalisation ────────────────────────────────────────────────────────────

function parseJsonList(raw: string | null | undefined, field: string): string[] {
  if (!raw) return []
  try {
    const value = (JSON.parse(raw) as Record<string, unknown> | null)?.[field]
    const list = Array.isArray(value) ? value : [value]
    return list.filter((v): v is string => typeof v === "string")
  } catch {
    return []
  }
}

/** Site du CROUS de la résidence ; les autres liens du jeu de données sont peu fiables. */
function crousWebsite(raw?: string | null): string | null {
  try {
    const url = new URL(raw?.trim() ?? "")
    if (!/^https?:$/.test(url.protocol) || !/^www\.crous-[a-z-]+\.fr$/.test(url.hostname)) return null
    url.protocol = "https:"
    return url.toString()
  } catch {
    return null
  }
}

function indexRecord(raw: CrousRawRecord, index: number): IndexedHousing {
  const address = raw.address?.trim() ?? ""
  const zone = raw.zone?.trim() ?? ""
  const fromAddress = findPostalCity(address)
  const fromContact = fromAddress?.city ? null : findPostalCity(raw.contact ?? "")
  const postalCode = fromAddress?.postalCode ?? fromContact?.postalCode ?? ""
  const commune = fromAddress?.city || fromContact?.city || ""
  const title = raw.title?.trim() || "Résidence CROUS"
  const services = parseJsonList(raw.house_services, "house_service")

  return {
    communeKey: normalizeCityName(commune),
    zoneKey: normalizeCityName(cityFromZone(zone)),
    department: postalCode ? departmentFromPostalCode(postalCode) : null,
    region: raw.regions ?? "",
    housing: {
      id: String(raw.id ?? `crous-${index}`),
      title,
      residenceName: title,
      city: commune || cityFromZone(zone) || zone,
      address,
      postalCode,
      lat: raw.geocalisation?.lat ?? null,
      lon: raw.geocalisation?.lon ?? null,
      rentMin: extractRentMin(raw.infos),
      rentMax: null, // non structuré dans ce jeu de données
      shortDesc: raw.short_desc?.trim() || null,
      imageUrl: parseJsonList(raw.images, "url")[0] ?? null,
      services: raw.services?.trim() || null,
      housingType: "Résidence universitaire",
      accessibility: services.some((s) => /pmr|accessible/i.test(s)),
      source: "CROUS",
      crousUrl: crousWebsite(raw.interneturl),
    },
  }
}

export function indexCrousRecords(records: CrousRawRecord[]): CrousDataset {
  const items = records.map(indexRecord)
  const departmentsByRegion = new Map<string, Set<string>>()
  for (const { region, department } of items) {
    if (!department) continue
    const known = departmentsByRegion.get(region) ?? new Set<string>()
    departmentsByRegion.set(region, known.add(department))
  }
  return { items, departmentsByRegion }
}

/**
 * Résidences de la commune, puis celles que le CROUS rattache à son secteur.
 * Sans code INSEE, deux communes homonymes ne peuvent pas être distinguées.
 */
export function selectHousingForCity(
  dataset: CrousDataset,
  cityName: string,
  codeInsee?: string
): CrousHousing[] {
  const cityKey = normalizeCityName(cityName)
  const localNames = codeInsee ? (LOCAL_NAMES[codeInsee] ?? []) : []
  const department = codeInsee ? departmentFromInsee(codeInsee) : null

  const inDepartment = ({ department: own, region }: IndexedHousing) =>
    department === null ||
    (own ? own === department : dataset.departmentsByRegion.get(region)?.has(department) === true)
  const inCommune = ({ communeKey }: IndexedHousing) =>
    communeKey === cityKey || localNames.includes(communeKey)

  const nearby = dataset.items.filter(inDepartment)
  return [
    ...nearby.filter(inCommune),
    ...nearby.filter((item) => !inCommune(item) && item.zoneKey === cityKey),
  ].map((item) => item.housing)
}

// ─── Appel API ────────────────────────────────────────────────────────────────

async function downloadDataset(): Promise<CrousDataset> {
  const res = await fetch(`${CROUS_DATASET_URL}?${new URLSearchParams({ select: CROUS_FIELDS })}`, {
    headers: { Accept: "application/json" },
    cache: "no-store",
    signal: AbortSignal.timeout(CROUS_TIMEOUT_MS),
  })
  if (!res.ok) {
    const text = await res.text().catch(() => "")
    throw new Error(`CROUS Open Data erreur ${res.status}: ${text.slice(0, 300)}`)
  }

  const records = (await res.json()) as unknown
  // Un jeu national vide est une panne de la source, pas une absence de logement.
  if (!Array.isArray(records) || records.length === 0) {
    throw new Error("CROUS Open Data : réponse vide ou format inattendu")
  }

  const dataset = indexCrousRecords(records as CrousRawRecord[])
  cacheSet(CROUS_CACHE_KEY, dataset, TTL.HOUSING)
  return dataset
}

/** Téléchargement en cours, partagé par les demandes simultanées. */
let pendingDownload: Promise<CrousDataset> | null = null

/**
 * Récupère les logements CROUS pour une ville.
 * @param cityName  Nom de la commune (ex: "Lyon"), accents et casse indifférents
 * @param codeInsee Code INSEE, pour distinguer les communes homonymes
 */
export async function fetchCrousHousingByCity(
  cityName: string,
  codeInsee?: string
): Promise<CrousHousing[]> {
  const cached = cacheGet<CrousDataset>(CROUS_CACHE_KEY)
  if (cached) return selectHousingForCity(cached, cityName, codeInsee)

  pendingDownload ??= downloadDataset().finally(() => {
    pendingDownload = null
  })
  return selectHousingForCity(await pendingDownload, cityName, codeInsee)
}

/** Indique si les données CROUS sont déjà en cache. */
export function isHousingCached(): boolean {
  return cacheHas(CROUS_CACHE_KEY)
}
