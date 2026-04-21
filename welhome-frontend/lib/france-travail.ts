/**
 * Service France Travail — Jobs étudiants
 *
 * - Authentification OAuth2 (client credentials) vers l'API Offres d'emploi
 * - Récupération des offres par commune INSEE
 * - Normalisation vers StudentJob
 * - Filtrage + scoring "job étudiant"
 * - Cache interne (TTL 15 min pour les jobs, 90 min pour le token)
 *
 * TODO : Créer une application sur https://francetravail.io/data/api/offresemploi
 *        et renseigner FRANCE_TRAVAIL_CLIENT_ID et FRANCE_TRAVAIL_CLIENT_SECRET dans .env.local
 */

import { cacheGet, cacheSet, cacheHas, TTL } from "./simple-cache"
import type { StudentJob } from "./types"

// ─── Endpoints ────────────────────────────────────────────────────────────────

const FT_TOKEN_URL =
  "https://entreprise.francetravail.fr/connexion/oauth2/access_token?realm=%2Fpartenaire"

const FT_JOBS_URL =
  "https://api.francetravail.io/partenaire/offresdemploi/v2/offres/search"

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
}

interface FtSearchResponse {
  resultats?: FranceTravailOffreRaw[]
}

// ─── Filtre étudiant ──────────────────────────────────────────────────────────

const POSITIVE_KW = [
  "étudiant",
  "etudiants",
  "temps partiel",
  "week-end",
  "weekend",
  "soir",
  "soirée",
  "soiree",
  "vendeur",
  "vendeuse",
  "serveur",
  "serveuse",
  "caisse",
  "hôte",
  "hôtesse",
  "hote",
  "hotesse",
  "baby-sitting",
  "baby sitter",
  "babysitter",
  "babysitting",
  "soutien scolaire",
  "préparateur de commandes",
  "preparateur de commandes",
  "preparateur",
  "accueil",
  "extra",
  "vacataire",
  "livreur",
  "manutentionnaire",
  "agent d'entretien",
  "nettoyage",
  "plonge",
  "plongeur",
  "téléconseiller",
  "teleconseiller",
  "enquêteur",
  "enqueteur",
  "animateur",
  "surveillant",
  "job etudiant",
  "emploi etudiant",
]

const NEGATIVE_KW = [
  "alternance",
  "apprentissage",
  "apprenti",
  "stage long",
  "stage de fin d'etudes",
  "stage de fin d etudes",
  "these",
  "doctorant",
  "ingenieur d'etudes",
  "cadre dirigeant",
  "contrat de professionnalisation",
  "contrat pro",
  // Professions réglementées / qualifications élevées → pas pour un étudiant débutant
  "medecin",
  "chirurgien",
  "kinesitherapeute",
  "infirmier",
  "infirmiere",
  "pharmacien",
  "psychomotricien",
  "puericulteur",
  "educateur jeunes enfants",
  "directeur",
  "directrice",
  "responsable juridique",
  "responsable flux",
  "chef de projet",
  "chef du service",
  "data scientist",
  "product owner",
  "lead developer",
  "architecte",
  "ingenieur",
  "brevet professionnel",
  "diplome d'etat",
  "program director",
  "pontier",
  "electromecanicien",
  "serrurier metallier",
]

function normalizeText(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
}

/**
 * Signaux forts : mentions explicites étudiants OU métiers typiquement
 * accessibles sans qualification (vendeur, serveur, caissier, livreur…).
 * La présence d'au moins UN de ces termes dans le titre/description
 * est requise pour qu'une offre soit retenue.
 */
const STRONG_SIGNAL_KW = [
  // Mentions explicites
  "etudiant", "etudiants", "job etudiant", "emploi etudiant",
  "week-end", "weekend", "le week-end", "les week-ends",
  "soir", "soiree", "en soiree", "travail le soir",
  "extra", "vacataire",
  "baby-sitting", "baby sitter", "babysitter", "babysitting",
  "soutien scolaire", "cours particulier",
  "job d'ete", "job ete", "emploi ete", "emploi d'ete",
  // Métiers accessibles aux étudiants sans qualification spécifique
  "vendeur", "vendeuse",
  "serveur", "serveuse",
  "caissier", "caissiere",
  "hote de caisse", "hotesse de caisse", "hote d'accueil", "hotesse d'accueil",
  "preparateur de commandes", "preparateur commandes",
  "employe de rayon", "employe commercial", "mise en rayon",
  "agent d'accueil", "agent accueil", "accueil",
  "livreur", "livreuse",
  "manutentionnaire",
  "agent de nettoyage", "nettoyage", "agent d'entretien",
  "plongeur", "plonge",
  "animateur", "animatrice",
  "surveillant de baignade", "surveillant",
  "barman", "barmaid", "bartender",
  "commis de cuisine", "commis de salle", "aide cuisine",
  "equipier", "equipiere",
  "facteur", "distribution",
  "chauffeur-livreur", "chauffeur livreur",
  "inventoriste",
]

/** Score "job étudiant" d'une offre brute. Score négatif = à exclure. */
export function studentFriendlyScore(offer: FranceTravailOffreRaw): number {
  const titleAndDesc = normalizeText(
    [offer.intitule ?? "", offer.description ?? ""].join(" ")
  )
  const fullText = normalizeText(
    [
      offer.intitule ?? "",
      offer.description ?? "",
      offer.typeContratLibelle ?? "",
      offer.dureeTravailLibelleConverti ?? "",
      offer.dureeTravailLibelle ?? "",
      offer.qualificationLibelle ?? "",
      offer.appellationlibelle ?? "",
    ].join(" ")
  )

  // ── Exclusions immédiates ─────────────────────────────────────────────────

  // Mots-clés négatifs (professions réglementées, alternance, etc.)
  for (const kw of NEGATIVE_KW) {
    if (fullText.includes(normalizeText(kw))) return -100
  }

  // Tout contrat à temps plein → exclu (étudiant ne peut pas travailler à temps plein)
  const isTempsPlein = normalizeText(offer.dureeTravailLibelleConverti ?? "").includes("plein")
  if (isTempsPlein) return -100

  // ── Signal obligatoire : au moins UN critère fort ──────────────────────────
  // Sans signal fort, on n'affiche pas l'offre même si le score est positif.
  // Critères forts :
  //   1. Explicitement "Temps partiel"
  //   2. Mention explicite d'un mot-clé étudiant dans le titre/description
  //   3. Contrat saisonnier (SAI) — compatible avec les vacances étudiant
  const isTempsPartiel = normalizeText(offer.dureeTravailLibelleConverti ?? "").includes("partiel")
  const hasExplicitStudentKw = STRONG_SIGNAL_KW.some((kw: string) =>
    titleAndDesc.includes(normalizeText(kw))
  )
  const isSaisonnier = (offer.typeContrat ?? "").toUpperCase() === "SAI"

  if (!isTempsPartiel && !hasExplicitStudentKw && !isSaisonnier) return -100

  // ── Scoring ───────────────────────────────────────────────────────────────

  let score = 0

  // Mots-clés positifs généraux
  for (const kw of POSITIVE_KW) {
    if (fullText.includes(normalizeText(kw))) score += 1
  }

  // Bonus forts
  if (isTempsPartiel) score += 4
  if (hasExplicitStudentKw) score += 3
  if (isSaisonnier) score += 3

  // Bonus type de contrat court
  const contrat = (offer.typeContrat ?? "").toUpperCase()
  if (contrat === "CDD" || contrat === "MIS") score += 2

  // Bonus qualification faible (poste accessible sans expérience)
  const quali = normalizeText(offer.qualificationLibelle ?? "")
  if (quali.includes("non qualifie") || quali.includes("employe")) score += 1

  return score
}

/** true si l'offre est pertinente pour un étudiant */
export function isStudentJob(offer: FranceTravailOffreRaw): boolean {
  return studentFriendlyScore(offer) >= 0
}

// ─── Normalisation ─────────────────────────────────────────────────────────────

function extractCity(lieuTravail?: FtLieuTravail): string {
  if (!lieuTravail?.libelle) return ""
  // Le libellé France Travail est souvent "75001 Paris" → on supprime le code postal
  return lieuTravail.libelle.replace(/^\d{5}\s*/, "").trim()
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
  const postalCode =
    raw.lieuTravail?.codePostal ??
    (raw.lieuTravail?.commune?.length === 5 ? raw.lieuTravail.commune : "") ??
    ""

  const cleanDescription = stripHtml(raw.description ?? "")

  return {
    id: raw.id,
    title: raw.intitule,
    company: raw.entreprise?.nom ?? "Employeur non renseigné",
    city: extractCity(raw.lieuTravail),
    postalCode,
    contractType: raw.typeContratLibelle ?? raw.typeContrat ?? "",
    workTime: raw.dureeTravailLibelleConverti ?? raw.dureeTravailLibelle ?? "",
    salary: raw.salaire?.libelle ?? null,
    description: cleanDescription.slice(0, 3000),
    descriptionSnippet: cleanDescription.slice(0, 250),
    source: "France Travail",
    sourceUrl:
      raw.origineOffre?.urlOrigine ??
      `https://candidat.francetravail.fr/offres/recherche/detail/${raw.id}`,
    publishedAt: raw.dateCreation ?? new Date().toISOString(),
    isStudentFriendly: score >= 0,
    studentFriendlyScore: score,
  }
}

// ─── Token OAuth2 ──────────────────────────────────────────────────────────────

const FT_TOKEN_CACHE_KEY = "ft_oauth2_token"

interface FtTokenResponse {
  access_token: string
  expires_in: number
}

async function fetchToken(): Promise<string> {
  const cached = cacheGet<string>(FT_TOKEN_CACHE_KEY)
  if (cached) return cached

  const clientId = process.env.FRANCE_TRAVAIL_CLIENT_ID
  const clientSecret = process.env.FRANCE_TRAVAIL_CLIENT_SECRET

  if (!clientId || !clientSecret) {
    throw new Error(
      "TODO: FRANCE_TRAVAIL_CLIENT_ID et FRANCE_TRAVAIL_CLIENT_SECRET non configurés. " +
        "Créez une application sur https://francetravail.io/data/api/offresemploi " +
        "et ajoutez ces variables dans welhome-frontend/.env.local"
    )
  }

  const body = new URLSearchParams({
    grant_type: "client_credentials",
    client_id: clientId,
    client_secret: clientSecret,
    scope: "api_offresdemploiv2 o2dsoffre",
  })

  const res = await fetch(FT_TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: body.toString(),
  })

  if (!res.ok) {
    const text = await res.text().catch(() => "")
    throw new Error(`France Travail OAuth2 erreur ${res.status}: ${text}`)
  }

  const data = (await res.json()) as FtTokenResponse
  // Marge de 5 min avant expiration réelle
  const ttl = Math.max((data.expires_in - 300) * 1_000, TTL.FT_TOKEN)
  cacheSet(FT_TOKEN_CACHE_KEY, data.access_token, ttl)
  return data.access_token
}

// ─── Appel API offres ──────────────────────────────────────────────────────────

/**
 * Récupère les offres d'emploi étudiantes pour une ville.
 * @param cityName  Nom de la commune (ex: "Lyon")
 * @param codeInsee Code INSEE de la commune sur 5 caractères (ex: "69123")
 */
export async function fetchStudentJobsByCity(
  cityName: string,
  codeInsee?: string
): Promise<StudentJob[]> {
  const key = `ft_jobs_${(codeInsee ?? cityName).toLowerCase().trim()}`

  const cached = cacheGet<StudentJob[]>(key)
  if (cached) return cached

  const token = await fetchToken()

  // Déduire le code département depuis le code INSEE (2 premiers chiffres)
  // France Travail accepte le paramètre `departement` de façon fiable,
  // contrairement à `commune` qui nécessite leur référentiel interne.
  let departement: string | null = null
  if (codeInsee && codeInsee.length >= 2) {
    const raw = codeInsee.slice(0, 2)
    // DOM-TOM : 971-976 → code département sur 3 chiffres
    departement = /^9[6-9]/.test(codeInsee.slice(0, 3)) ? codeInsee.slice(0, 3) : raw
  }

  const params = new URLSearchParams({
    range: "0-149", // max 150 résultats par appel
    sort: "1",      // tri par date décroissante
    // Exclure CA (apprentissage) et PR (professionnalisation) au niveau API
    typeContrat: "CDD,CDI,SAI,MIS,CCE,FRA",
  })

  if (departement) {
    params.set("departement", departement)
  } else {
    params.set("motsCles", cityName)
  }

  const res = await fetch(`${FT_JOBS_URL}?${params.toString()}`, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/json",
    },
  })

  // 204 = aucun résultat (normal)
  if (res.status === 204) {
    cacheSet(key, [], TTL.JOBS)
    return []
  }

  if (!res.ok) {
    const text = await res.text().catch(() => "")
    throw new Error(`France Travail offres erreur ${res.status}: ${text}`)
  }

  const data = (await res.json()) as FtSearchResponse
  const rawOffers = data.resultats ?? []

  const jobs = rawOffers
    .map(normalizeOffer)
    .filter((j) => j.isStudentFriendly)
    .sort((a, b) => {
      // 1. Score décroissant
      if (b.studentFriendlyScore !== a.studentFriendlyScore) {
        return b.studentFriendlyScore - a.studentFriendlyScore
      }
      // 2. Fraîcheur
      return new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
    })

  cacheSet(key, jobs, TTL.JOBS)
  return jobs
}

/** Indique si le résultat pour cette ville est déjà en cache (pour meta.cached). */
export function isJobsCached(cityName: string, codeInsee?: string): boolean {
  const key = `ft_jobs_${(codeInsee ?? cityName).toLowerCase().trim()}`
  return cacheHas(key)
}
