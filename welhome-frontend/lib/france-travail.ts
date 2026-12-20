/**
 * Service France Travail — Jobs étudiants
 *
 * - Authentification OAuth2 (client credentials) vers l'API Offres d'emploi
 * - Récupération des offres par commune INSEE
 * - Normalisation vers StudentJob
 * - Filtrage + scoring "job étudiant"
 * - Cache interne : offres 15 min, jeton un peu moins que sa durée réelle
 *
 * Clés : FRANCE_TRAVAIL_CLIENT_ID et FRANCE_TRAVAIL_CLIENT_SECRET (voir .env.example).
 */

import { cacheDelete, cacheGet, cacheSet, cacheHas, TTL } from "./simple-cache"
import type { StudentJob } from "./types"

// ─── Endpoints ────────────────────────────────────────────────────────────────

const FT_TOKEN_URL =
  "https://entreprise.francetravail.fr/connexion/oauth2/access_token?realm=%2Fpartenaire"

const FT_JOBS_URL =
  "https://api.francetravail.io/partenaire/offresdemploi/v2/offres/search"

const FT_TIMEOUT_MS = 10_000

/** Les clés France Travail ne sont pas configurées sur le serveur. */
export class MissingCredentialsError extends Error {
  constructor() {
    super("FRANCE_TRAVAIL_CLIENT_ID et FRANCE_TRAVAIL_CLIENT_SECRET non configurés")
    this.name = "MissingCredentialsError"
  }
}

// ─── Types raw API France Travail ─────────────────────────────────────────────

interface FtLieuTravail {
  libelle?: string
  commune?: string
  codePostal?: string
}

interface FtEntreprise {
  nom?: string
}

interface FtSalaire {
  libelle?: string
}

interface FtOrigineOffre {
  urlOrigine?: string
}

export interface FranceTravailOffreRaw {
  id: string
  intitule: string
  description?: string
  dateCreation?: string
  lieuTravail?: FtLieuTravail
  entreprise?: FtEntreprise
  typeContrat?: string
  typeContratLibelle?: string
  /** "Temps partiel" | "Temps plein" */
  dureeTravailLibelleConverti?: string
  /** Ex: "20H SEMAINE" */
  dureeTravailLibelle?: string
  qualificationLibelle?: string
  salaire?: FtSalaire
  origineOffre?: FtOrigineOffre
  appellationlibelle?: string
  /** "D" débutant accepté, "S" souhaitée, "E" exigée */
  experienceExige?: string
  /** Ex: "Débutant accepté", "6 mois", "10 An(s)" */
  experienceLibelle?: string
  alternance?: boolean
}

interface FtSearchResponse {
  resultats?: FranceTravailOffreRaw[]
}

// ─── Filtre étudiant ──────────────────────────────────────────────────────────

function normalizeText(s: string): string {
  return s
    .toLowerCase()
    .replace(/œ/g, "oe")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/’/g, "'")
}

/** Cherche des mots entiers (pluriel admis) : « these » ne reconnaît pas « synthese ». */
function wordsPattern(words: readonly string[], flags = ""): RegExp {
  return new RegExp(`(?<![a-z0-9])(?:${words.join("|")})[sx]?(?![a-z0-9])`, flags)
}

/**
 * Métiers qualifiés, refusés seulement s'ils sont le poste proposé (intitulé) :
 * une description peut citer un directeur ou une école d'ingénieurs.
 */
const QUALIFIED_JOB = wordsPattern([
  "medecin", "chirurgien(?:ne)?", "kinesitherapeute", "infirmiere?", "pharmacien(?:ne)?",
  "psychomotricien(?:ne)?", "puericulteur", "puericultrice",
  "educat(?:eur|rice) (?:de )?jeunes enfants",
  "directeur", "directrice", "program director", "cadre dirigeant",
  "responsable juridique", "responsable flux", "cheff?e? de projet", "cheff?e? du service",
  "data scientist", "product owner", "lead developer",
  "architecte", "ingenieure?", "expert[- ]comptable",
  "pontier", "electromecanicien(?:ne)?", "serrurier metallier",
  "doctorant", "doctorante", "these",
])

/** Dans un intitulé, ces mots désignent le lieu ou le supérieur, pas le poste. */
const WORKPLACE_CONTEXT = wordsPattern(
  [
    "(?:ecole|cabinet|institut|residence|formation)s? (?:d'|de |des |du )?[a-z]+",
    "(?:rattachee?|aupres|assistante?) (?:au|aux|a la|du|de la|des|d'une?|de l') ?[a-z]+",
  ],
  "g"
)

const TRAINING_TITLE = wordsPattern([
  "alternance", "alternante?", "apprentissage", "apprentie?", "contrat pro",
])

/** Formules qui portent sur le contrat ou le diplôme exigé, où qu'elles soient. */
const EXCLUDED_ANYWHERE = wordsPattern([
  "contrat d'apprentissage", "contrat d'alternance", "contrat en alternance", "poste en alternance",
  "contrat de professionnalisation", "contrat pro",
  "stage long", "stage de fin d'? ?etudes",
  "brevet professionnel", "diplome d'etat",
])

const SUMMER_JOB = wordsPattern([
  "jobs? d'ete", "jobs? ete", "emplois? d'ete", "emplois? ete", "saison d'ete", "saison estivale",
  "cet ete", "pour l'ete", "periode estivale", "vacances d'ete", "vacances scolaires",
])

/**
 * Signaux forts : mentions explicites étudiants OU métiers typiquement
 * accessibles sans qualification (vendeur, serveur, caissier, livreur…).
 * La présence d'au moins UN de ces termes dans le titre/description
 * est requise pour qu'une offre hors temps partiel ou saisonnier soit retenue.
 */
const STRONG_SIGNAL = wordsPattern([
  // Mentions explicites
  "etudiante?", "week-end", "weekend", "soir", "soiree", "extra", "vacataire",
  "baby-?sitting", "baby[- ]?sitter", "soutien scolaire", "cours particulier",
  "jobs? (?:d')?ete", "emplois? (?:d')?ete",
  // Métiers accessibles aux étudiants sans qualification spécifique
  "vendeur", "vendeuse", "serveur", "serveuse", "caissiere?",
  "hote(?:sse)? de caisse", "hote(?:sse)? d'accueil",
  "preparat(?:eur|rice) (?:de )?commandes", "employee? de rayon", "employee? commerciale?", "mise en rayon",
  "agente? d'accueil", "agent accueil", "accueil", "livreur", "livreuse", "manutentionnaire",
  "nettoyage", "agente? d'entretien", "plongeur", "plongeuse", "plonge",
  "animateur", "animatrice", "surveillante?", "barman", "barmaid", "bartender",
  "commis de cuisine", "commis de salle", "aide[- ]cuisine", "equipiere?",
  "facteur", "factrice", "distribution", "inventoriste",
])

const POSITIVE_WORDS = wordsPattern(
  [
    "etudiante?", "temps partiel", "week-end", "weekend", "soir", "soiree",
    "vendeur", "vendeuse", "serveur", "serveuse", "caisse", "hote", "hotesse",
    "baby-?sitting", "baby[- ]?sitter", "soutien scolaire", "preparat(?:eur|rice)", "accueil",
    "extra", "vacataire", "livreur", "livreuse", "manutentionnaire", "agente? d'entretien",
    "nettoyage", "plonge", "plongeur", "plongeuse", "teleconseiller", "teleconseillere",
    "enqueteur", "enquetrice", "animateur", "animatrice", "surveillante?",
  ],
  "g"
)

/** À partir de cette durée exigée, l'offre ne s'adresse pas à un étudiant. */
const MAX_EXPERIENCE_YEARS = 3

/** Années d'expérience demandées, d'après le champ dédié puis la description. */
function requiredExperienceYears(offer: FranceTravailOffreRaw, text: string): number {
  if (offer.experienceExige === "D") return 0
  const structured = normalizeText(offer.experienceLibelle ?? "").match(/(\d+)\s*an/)
  if (structured) return offer.experienceExige === "S" ? 0 : Number(structured[1])

  // « forte de ses 20 ans d'expérience » décrit l'entreprise, pas le candidat.
  const found = [
    ...text.matchAll(/(?<!\b(?:ses|nos|notre|leurs?|avons|forte?s? de|depuis) (?:plus de )?)\b(\d{1,2}) ?an(?:nee)?s? (?:minimum )?d'experience/g),
    ...text.matchAll(/experience (?:professionnelle |exigee |requise |significative )?(?:minimum |minimale )?(?:de |d'au moins )(\d{1,2}) ?an/g),
  ]
  return Math.max(0, ...found.map((m) => Number(m[1])))
}

const EXCLUDED = -100

/** Score "job étudiant" d'une offre brute. Score négatif = à exclure. */
export function studentFriendlyScore(offer: FranceTravailOffreRaw): number {
  const title = normalizeText([offer.intitule, offer.appellationlibelle].filter(Boolean).join(" / "))
  const text = normalizeText([offer.intitule, offer.description].filter(Boolean).join(" "))
  const contract = (offer.typeContrat ?? "").toUpperCase()
  const contractLabel = normalizeText(offer.typeContratLibelle ?? "")
  const workTime = normalizeText(offer.dureeTravailLibelleConverti ?? "")
  const qualification = normalizeText(offer.qualificationLibelle ?? "")

  // ── Exclusions immédiates ─────────────────────────────────────────────────

  if (offer.alternance) return EXCLUDED
  if (TRAINING_TITLE.test(title) || TRAINING_TITLE.test(contractLabel)) return EXCLUDED
  if (QUALIFIED_JOB.test(title.replace(WORKPLACE_CONTEXT, " "))) return EXCLUDED
  if (qualification === "cadre" || EXCLUDED_ANYWHERE.test(text)) return EXCLUDED
  if (requiredExperienceYears(offer, text) >= MAX_EXPERIENCE_YEARS) return EXCLUDED

  // Un temps plein n'est compatible avec les études que l'été ou en saison.
  const isSeasonal = contract === "SAI"
  const isSummerJob = contract !== "CDI" && SUMMER_JOB.test(text)
  if (workTime.includes("plein") && !isSeasonal && !isSummerJob) return EXCLUDED

  // ── Signal obligatoire : au moins UN critère fort ──────────────────────────

  const isPartTime = workTime.includes("partiel")
  const hasStudentSignal = STRONG_SIGNAL.test(text)
  if (!isPartTime && !hasStudentSignal && !isSeasonal && !isSummerJob) return EXCLUDED

  // ── Score ─────────────────────────────────────────────────────────────────

  let score = new Set(`${title} ${text} ${workTime}`.match(POSITIVE_WORDS) ?? []).size
  if (isPartTime) score += 4
  if (hasStudentSignal) score += 3
  if (isSeasonal || isSummerJob) score += 3
  if (contract === "CDD" || contract === "MIS") score += 2
  if (qualification.includes("non qualifie") || qualification.includes("employe")) score += 1
  return score
}

/** true si l'offre est pertinente pour un étudiant */
export function isStudentJob(offer: FranceTravailOffreRaw): boolean {
  return studentFriendlyScore(offer) >= 0
}

// ─── Normalisation ─────────────────────────────────────────────────────────────

function extractCity(lieuTravail?: FtLieuTravail): string {
  if (!lieuTravail?.libelle) return ""
  // "75001 Paris" ou "69 - Lyon" → on garde la commune
  return lieuTravail.libelle.replace(/^(?:\d{2,5}|2[AB])\s*(?:-\s*)?/, "").trim()
}

/** Supprime les balises HTML d'une chaîne */
function stripHtml(html: string): string {
  return html
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/p>/gi, "\n")
    .replace(/<\/li>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
}

function normalizeOffer(raw: FranceTravailOffreRaw): StudentJob {
  const score = studentFriendlyScore(raw)
  const cleanDescription = stripHtml(raw.description ?? "")

  return {
    id: raw.id,
    title: raw.intitule,
    company: raw.entreprise?.nom ?? "Employeur non renseigné",
    city: extractCity(raw.lieuTravail),
    postalCode: raw.lieuTravail?.codePostal ?? "",
    contractType: raw.typeContratLibelle ?? raw.typeContrat ?? "",
    workTime: raw.dureeTravailLibelleConverti ?? raw.dureeTravailLibelle ?? "",
    salary: raw.salaire?.libelle ?? null,
    description: cleanDescription.slice(0, 3000),
    descriptionSnippet: cleanDescription.slice(0, 250),
    source: "France Travail",
    sourceUrl:
      raw.origineOffre?.urlOrigine ??
      `https://candidat.francetravail.fr/offres/recherche/detail/${raw.id}`,
    publishedAt: raw.dateCreation ?? "",
    isStudentFriendly: score >= 0,
    studentFriendlyScore: score,
  }
}

// ─── Jeton OAuth2 ─────────────────────────────────────────────────────────────

const FT_TOKEN_CACHE_KEY = "ft_oauth2_token"

/** Part de la durée de vie réelle pendant laquelle le jeton est réutilisé. */
const TOKEN_LIFETIME_RATIO = 0.9

interface FtTokenResponse {
  access_token?: string
  expires_in?: number
}

/** Clé absente, ou exemple de .env.example recopié sans être rempli. */
function readCredential(name: string): string | null {
  const value = process.env[name]?.trim()
  return value && !/X{8}/.test(value) ? value : null
}

async function fetchToken(): Promise<string> {
  const cached = cacheGet<string>(FT_TOKEN_CACHE_KEY)
  if (cached) return cached

  const clientId = readCredential("FRANCE_TRAVAIL_CLIENT_ID")
  const clientSecret = readCredential("FRANCE_TRAVAIL_CLIENT_SECRET")
  if (!clientId || !clientSecret) throw new MissingCredentialsError()

  const res = await fetch(FT_TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "client_credentials",
      client_id: clientId,
      client_secret: clientSecret,
      scope: "api_offresdemploiv2 o2dsoffre",
    }).toString(),
    signal: AbortSignal.timeout(FT_TIMEOUT_MS),
  })
  if (!res.ok) throw await upstreamError("OAuth2", res)

  const data = (await res.json()) as FtTokenResponse
  if (!data.access_token) throw new Error("France Travail OAuth2 : réponse sans jeton")
  cacheSet(FT_TOKEN_CACHE_KEY, data.access_token, (data.expires_in ?? 0) * 1_000 * TOKEN_LIFETIME_RATIO)
  return data.access_token
}

async function upstreamError(step: string, res: Response): Promise<Error> {
  const text = await res.text().catch(() => "")
  return new Error(`France Travail ${step} erreur ${res.status}: ${text.slice(0, 300)}`)
}

// ─── Appel API offres ──────────────────────────────────────────────────────────

/** Département d'un code INSEE : 69123 → 69, 97411 → 974, 2A004 → 2A. */
function departmentFromInsee(codeInsee: string): string {
  return codeInsee.startsWith("97") ? codeInsee.slice(0, 3) : codeInsee.slice(0, 2).toUpperCase()
}

/** Les offres sont cherchées par département : les communes voisines partagent le cache. */
function jobsCacheKey(cityName: string, codeInsee?: string): string {
  return codeInsee
    ? `ft_jobs_dep_${departmentFromInsee(codeInsee)}`
    : `ft_jobs_city_${cityName.toLowerCase().trim()}`
}

async function searchOffers(params: URLSearchParams): Promise<Response> {
  const token = await fetchToken()
  return fetch(`${FT_JOBS_URL}?${params}`, {
    headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
    signal: AbortSignal.timeout(FT_TIMEOUT_MS),
  })
}

/**
 * Récupère les offres d'emploi étudiantes pour une ville.
 * @param cityName  Nom de la commune (ex: "Lyon")
 * @param codeInsee Code INSEE de la commune sur 5 caractères (ex: "69123")
 */
export async function fetchStudentJobsByCity(
  cityName: string,
  codeInsee?: string
): Promise<StudentJob[]> {
  const key = jobsCacheKey(cityName, codeInsee)
  const cached = cacheGet<StudentJob[]>(key)
  if (cached) return cached

  const params = new URLSearchParams({
    range: "0-149", // max 150 résultats par appel
    sort: "1",      // tri par date décroissante
    // Exclure CA (apprentissage) et PR (professionnalisation) au niveau API
    typeContrat: "CDD,CDI,SAI,MIS,CCE,FRA",
  })
  // `departement` est fiable, contrairement à `commune` qui suit leur référentiel interne.
  if (codeInsee) params.set("departement", departmentFromInsee(codeInsee))
  else params.set("motsCles", cityName)

  let res = await searchOffers(params)
  if (res.status === 401) {
    // Jeton révoqué avant son expiration : un seul renouvellement.
    cacheDelete(FT_TOKEN_CACHE_KEY)
    res = await searchOffers(params)
  }
  if (!res.ok) throw await upstreamError("offres", res)

  // 204 = aucun résultat (normal)
  const rawOffers = res.status === 204 ? [] : (((await res.json()) as FtSearchResponse).resultats ?? [])
  const jobs = rawOffers
    .map(normalizeOffer)
    .filter((j) => j.isStudentFriendly)
    .sort(
      (a, b) =>
        b.studentFriendlyScore - a.studentFriendlyScore || b.publishedAt.localeCompare(a.publishedAt)
    )

  cacheSet(key, jobs, TTL.JOBS)
  return jobs
}

/** Indique si le résultat pour cette ville est déjà en cache (pour meta.cached). */
export function isJobsCached(cityName: string, codeInsee?: string): boolean {
  return cacheHas(jobsCacheKey(cityName, codeInsee))
}
