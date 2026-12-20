import { clearToken, getToken } from "./auth-storage"
import type {
  Category,
  Resource,
  ResourceDetail,
  ExternalJobsResponse,
  ExternalHousingResponse,
} from "./types"

/**
 * Base URL des APIs (passerelle WelHome). Si défini, les appels sont faits en direct
 * (nécessite CORS côté backends). Sinon, le navigateur utilise les rewrites Next.js → WELHOME_GATEWAY_URL.
 */
export function getApiBase(): string {
  const raw = process.env.NEXT_PUBLIC_API_URL
  if (typeof raw === "string" && raw.length > 0) {
    return raw.replace(/\/$/, "")
  }
  return ""
}

export type ApiFetchOptions = RequestInit & {
  /** Ne pas ajouter Authorization (ex. login / register) */
  skipAuth?: boolean
}

export async function apiFetch(path: string, init: ApiFetchOptions = {}): Promise<Response> {
  const { skipAuth, ...rest } = init
  const headers = new Headers(rest.headers)
  if (!skipAuth) {
    const t = getToken()
    if (t) headers.set("Authorization", `Bearer ${t}`)
  }
  const body = rest.body
  if (
    body &&
    typeof body === "string" &&
    !headers.has("Content-Type")
  ) {
    headers.set("Content-Type", "application/json")
  }
  return fetch(`${getApiBase()}${path.startsWith("/") ? path : `/${path}`}`, {
    ...rest,
    headers,
  })
}

export async function readProblemDetail(res: Response): Promise<string> {
  try {
    const data = (await res.json()) as { detail?: string; title?: string }
    if (typeof data.detail === "string" && data.detail.length > 0) return data.detail
    if (typeof data.title === "string" && data.title.length > 0) return data.title
  } catch {
    /* ignore */
  }
  return res.statusText || "Erreur inattendue"
}

/** Réponse JWT auth-service (`POST /api/auth/login`, `POST /api/auth/register`). */
export type AuthTokenResponse = {
  accessToken: string
  tokenType: string
  expiresInMs: number
}

export async function loginWithPassword(email: string, password: string): Promise<AuthTokenResponse> {
  const res = await apiFetch("/api/auth/login", {
    method: "POST",
    skipAuth: true,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  })
  if (!res.ok) {
    throw new Error(await readProblemDetail(res))
  }
  return (await res.json()) as AuthTokenResponse
}

export type VilleOption = {
  id: number
  nom: string
  codeInsee: string
}

/** Autocomplétion des communes (inscription), sans authentification. */
export async function searchVilleOptions(q: string): Promise<VilleOption[]> {
  const params = new URLSearchParams({ q: q.trim() })
  const res = await apiFetch(`/api/auth/villes/search?${params.toString()}`, {
    skipAuth: true,
  })
  if (!res.ok) {
    throw new Error(await readProblemDetail(res))
  }
  return (await res.json()) as VilleOption[]
}

export async function registerWithPassword(
  email: string,
  password: string,
  villeId: number
): Promise<AuthTokenResponse> {
  const res = await apiFetch("/api/auth/register", {
    method: "POST",
    skipAuth: true,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password, villeId }),
  })
  if (!res.ok) {
    throw new Error(await readProblemDetail(res))
  }
  return (await res.json()) as AuthTokenResponse
}

/**
 * État de la session :
 * - `valid` : jeton accepté ;
 * - `invalid` : pas de jeton, ou jeton refusé (401) ;
 * - `unavailable` : service en panne ou réseau coupé, on ne sait pas. Ne jamais déconnecter dans ce cas.
 */
export type SessionStatus = "valid" | "invalid" | "unavailable"

export async function checkSession(): Promise<SessionStatus> {
  if (!getToken()) return "invalid"
  try {
    const res = await apiFetch("/api/auth/me")
    if (handleUnauthorized(res)) return "invalid"
    return res.ok ? "valid" : "unavailable"
  } catch {
    return "unavailable"
  }
}

/** Erreur HTTP d'un service WelHome. 401 = session expirée. */
export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number
  ) {
    super(message)
    this.name = "ApiError"
  }
}

export function isSessionExpired(error: unknown): boolean {
  return error instanceof ApiError && error.status === 401
}

export function handleUnauthorized(res: Response): boolean {
  if (res.status !== 401) return false
  clearToken()
  return true
}

async function throwIfBad(res: Response, label: string): Promise<void> {
  if (handleUnauthorized(res)) {
    throw new ApiError("Session expirée ou non autorisée", 401)
  }
  if (!res.ok) {
    const msg = await readProblemDetail(res).catch(() => res.statusText)
    throw new ApiError(msg || `${label}: ${res.status}`, res.status)
  }
}

// --- Réponses JSON des microservices WelHome ---

function nowIso(): string {
  return new Date().toISOString()
}

function normalizeGuideContentJson(raw: unknown): unknown {
  if (raw === null || raw === undefined) return null
  if (typeof raw === "string") {
    try {
      return JSON.parse(raw) as unknown
    } catch {
      return null
    }
  }
  return raw
}

function parseStructuredGuideContent(raw: unknown): {
  steps: { title: string; description: string }[]
  tips: string[]
} | null {
  const normalized = normalizeGuideContentJson(raw)
  if (normalized === null || normalized === undefined) return null
  if (typeof normalized !== "object") return null
  const o = normalized as Record<string, unknown>
  const stepsRaw = o.steps
  const tipsRaw = o.tips
  const steps =
    Array.isArray(stepsRaw) ?
      stepsRaw
        .map((x) => {
          if (typeof x !== "object" || x === null) return null
          const s = x as Record<string, unknown>
          const title = typeof s.title === "string" ? s.title : ""
          const body =
            typeof s.body === "string" ? s.body : typeof s.description === "string" ? s.description : ""
          return { title, description: body }
        })
        .filter((x): x is { title: string; description: string } => x !== null)
    : []
  const tips =
    Array.isArray(tipsRaw) ? tipsRaw.filter((t): t is string => typeof t === "string") : []
  if (steps.length === 0 && tips.length === 0) return null
  return { steps, tips }
}

/** Réponse sante-service (`GET /api/sante/ressources`). */
type SanteGuideJson = {
  id: number
  title: string
  summary: string | null
  sourceName: string
  sourceUrl: string
  category: string
  slug?: string | null
  contentJson?: unknown | null
}

function santeBucketId(apiCategory: string): string {
  const u = apiCategory.toUpperCase()
  if (u.includes("MUTUELLE") || u.includes("ASSURANCE") || u.includes("COMPLEMENT")) return "assurance"
  if (u.includes("URGENCE") || u.includes("PHARM") || u.includes("SAMU") || u.includes("POMPIER")) {
    return "urgence"
  }
  if (u.includes("SOIN") || u.includes("MED") || u.includes("HOSP") || u.includes("CENTRE")) return "soins"
  if (
    u.includes("SECURITE") ||
    u.includes("VITALE") ||
    u.includes("INSCRIPTION") ||
    u.includes("CARTE")
  ) {
    return "demarches"
  }
  return "demarches"
}

function labelForSanteBucket(bucket: string): string {
  const m: Record<string, string> = {
    assurance: "Assurance",
    soins: "Soins",
    urgence: "Urgence",
    demarches: "Démarches",
  }
  return m[bucket] ?? bucket
}

function iconForSanteCategory(cat: string): string {
  const u = cat.toUpperCase()
  if (u.includes("SECURITE") || u.includes("CARTE") || u.includes("VITALE")) return "CreditCard"
  if (u.includes("MUTUELLE") || u.includes("ASSURANCE")) return "ShieldCheck"
  if (u.includes("MED") || u.includes("SOIN") || u.includes("STETH")) return "Stethoscope"
  if (u.includes("PHARM") || u.includes("PILL")) return "Pill"
  if (u.includes("AME") || u.includes("FILE")) return "FileHeart"
  if (u.includes("HOSP")) return "Hospital"
  if (u.includes("URGENCE") || u.includes("PHONE") || u.includes("SAMU")) return "Phone"
  if (u.includes("HEART") || u.includes("SOLIDAIRE")) return "Heart"
  return "BookOpen"
}

function santeGuideToResource(g: SanteGuideJson): Resource {
  const bucket = santeBucketId(g.category)
  const slug = g.slug?.trim() ? g.slug.trim() : String(g.id)
  return {
    id: String(g.id),
    title: g.title,
    description: g.summary ?? "",
    category: bucket,
    icon: iconForSanteCategory(g.category),
    slug,
    createdAt: nowIso(),
    updatedAt: nowIso(),
  }
}

/** Guides santé — `GET /api/sante/ressources` (sante-service .NET) */
export async function getSanteGuides(): Promise<SanteGuideJson[]> {
  const res = await apiFetch("/api/sante/ressources")
  await throwIfBad(res, "Ressources santé")
  const data = (await res.json()) as SanteGuideJson[]
  return Array.isArray(data) ? data : []
}

export async function getSanteResources(): Promise<Resource[]> {
  return (await getSanteGuides()).map(santeGuideToResource)
}

export async function getSanteCategories(): Promise<Category[]> {
  const resources = await getSanteResources()
  const uniq = new Map<string, string>()
  for (const r of resources) {
    if (!uniq.has(r.category)) {
      uniq.set(r.category, labelForSanteBucket(r.category))
    }
  }
  return Array.from(uniq.entries()).map(([id, label]) => ({ id, label }))
}

/** Détail — `GET /api/sante/ressources/{id}` ou `GET .../by-slug/{slug}` */
export async function getSanteResource(slug: string): Promise<ResourceDetail> {
  const id = Number.parseInt(slug, 10)
  const path = Number.isNaN(id)
    ? `/api/sante/ressources/by-slug/${encodeURIComponent(slug)}`
    : `/api/sante/ressources/${id}`
  const res = await apiFetch(path)
  await throwIfBad(res, "Ressource santé")
  const g = (await res.json()) as SanteGuideJson
  const base = santeGuideToResource(g)
  const fromJson = parseStructuredGuideContent(g.contentJson)
  return {
    ...base,
    content: {
      introduction: g.summary?.trim() || g.title,
      steps: fromJson?.steps ?? [],
      tips: fromJson?.tips ?? [],
      documents: [],
      links: [{ label: g.sourceName || "Source", url: g.sourceUrl }],
    },
  }
}

// ─── Profil utilisateur courant ───────────────────────────────────────────────

export type CurrentUserVille = {
  id: number
  nom: string
  codeInsee: string
}

export type CurrentUser = {
  id: number
  email: string
  createdAt: string
  ville: CurrentUserVille | null
}

/** Profil de l'utilisateur connecté — `GET /api/auth/me` */
export async function getCurrentUser(): Promise<CurrentUser> {
  const res = await apiFetch("/api/auth/me")
  await throwIfBad(res, "Profil utilisateur")
  return (await res.json()) as CurrentUser
}

export type UserProfile = {
  firstName: string | null
  lastName: string | null
  locale: string
}

/** Prénom et nom — `GET /api/auth/profile` */
export async function getProfile(): Promise<UserProfile> {
  const res = await apiFetch("/api/auth/profile")
  await throwIfBad(res, "Profil")
  return (await res.json()) as UserProfile
}

/**
 * `PUT /api/auth/profile`. Une chaîne vide efface le champ ; un champ `null` ou absent
 * est ignoré par auth-service (la langue, non envoyée, reste donc inchangée).
 */
export async function updateProfile(profile: {
  firstName: string
  lastName: string
}): Promise<UserProfile> {
  const res = await apiFetch("/api/auth/profile", {
    method: "PUT",
    body: JSON.stringify({
      firstName: profile.firstName.trim(),
      lastName: profile.lastName.trim(),
    }),
  })
  await throwIfBad(res, "Profil")
  return (await res.json()) as UserProfile
}

// ─── Données externes (France Travail + CROUS) ────────────────────────────────

/**
 * Appelle une route `/api/external/*`. En panne, ces routes répondent 502 ou 503 avec un
 * `meta.error` lisible par un étudiant : on lève une Error avec ce message.
 * 200 avec une liste vide veut vraiment dire « aucun résultat ».
 */
async function fetchExternal<T>(path: string, fallbackMessage: string): Promise<T> {
  let res: Response
  try {
    res = await fetch(path)
  } catch {
    throw new Error("Connexion impossible. Vérifiez votre accès à Internet, puis réessayez.")
  }
  if (!res.ok) {
    let message: unknown
    try {
      message = ((await res.json()) as { meta?: { error?: unknown } } | null)?.meta?.error
    } catch {
      /* réponse illisible : message par défaut */
    }
    throw new Error(typeof message === "string" && message.trim() ? message : fallbackMessage)
  }
  try {
    return (await res.json()) as T
  } catch {
    throw new Error(fallbackMessage)
  }
}

/**
 * Récupère les offres d'emploi étudiantes pour une ville via la route proxy Next.js.
 * Le proxy appelle France Travail côté serveur (credentials jamais exposés).
 */
export async function getExternalJobs(
  city: string,
  codeInsee?: string
): Promise<ExternalJobsResponse> {
  const params = new URLSearchParams({ city })
  if (codeInsee) params.set("codeInsee", codeInsee)
  return fetchExternal<ExternalJobsResponse>(
    `/api/external/jobs?${params.toString()}`,
    "Les offres d’emploi sont indisponibles pour le moment. Réessayez dans quelques minutes."
  )
}

/**
 * Récupère les logements CROUS pour une ville via la route proxy Next.js.
 * Utilise l'open data national (aucune clé API requise).
 */
export async function getExternalHousing(
  city: string,
  codeInsee?: string
): Promise<ExternalHousingResponse> {
  const params = new URLSearchParams({ city })
  if (codeInsee) params.set("codeInsee", codeInsee)
  return fetchExternal<ExternalHousingResponse>(
    `/api/external/housing?${params.toString()}`,
    "Les logements CROUS sont indisponibles pour le moment. Réessayez dans quelques minutes."
  )
}

/** Fetchers pour useSWR — tous passent par la passerelle `/api` + JWT */
export const fetchers = {
  santeResources: () => getSanteResources(),
  santeResource: (slug: string) => getSanteResource(slug),
  santeCategories: () => getSanteCategories(),
  santeGuides: () => getSanteGuides(),
  currentUser: () => getCurrentUser(),
  profile: () => getProfile(),
  externalJobs: (city: string, codeInsee?: string) => getExternalJobs(city, codeInsee),
  externalHousing: (city: string, codeInsee?: string) => getExternalHousing(city, codeInsee),
}
