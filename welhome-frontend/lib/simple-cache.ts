/**
 * Cache mémoire serveur avec durée de vie et taille bornée.
 * Module-level : partagé entre tous les appels dans le même processus Node.js.
 * S'utilise uniquement depuis des Route Handlers Next.js (serveur uniquement).
 */

interface CacheEntry {
  data: unknown
  expiresAt: number
}

/** Au-delà, l'entrée utilisée le moins récemment est retirée. */
export const MAX_CACHE_ENTRIES = 100

/** Une Map garde l'ordre d'insertion : la première clé est la moins récente. */
const store = new Map<string, CacheEntry>()

export function cacheGet<T>(key: string): T | null {
  const entry = store.get(key)
  if (!entry) return null
  store.delete(key)
  if (Date.now() >= entry.expiresAt) return null
  store.set(key, entry)
  return entry.data as T
}

export function cacheSet<T>(key: string, data: T, ttlMs: number): void {
  store.delete(key)
  if (!(ttlMs > 0)) return

  const now = Date.now()
  if (store.size >= MAX_CACHE_ENTRIES) {
    for (const [k, entry] of store) {
      if (now >= entry.expiresAt) store.delete(k)
    }
  }
  while (store.size >= MAX_CACHE_ENTRIES) {
    store.delete(store.keys().next().value as string)
  }
  store.set(key, { data, expiresAt: now + ttlMs })
}

export function cacheHas(key: string): boolean {
  const entry = store.get(key)
  return entry !== undefined && Date.now() < entry.expiresAt
}

export function cacheDelete(key: string): void {
  store.delete(key)
}

export function cacheClear(): void {
  store.clear()
}

export function cacheSize(): number {
  return store.size
}

/** Durées de vie prédéfinies (ms). Celle du jeton France Travail dépend de sa réponse. */
export const TTL = {
  /** Jobs France Travail : 15 minutes */
  JOBS: 15 * 60 * 1_000,
  /** Logements CROUS : 12 heures */
  HOUSING: 12 * 60 * 60 * 1_000,
} as const
