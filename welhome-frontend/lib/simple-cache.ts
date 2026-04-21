/**
 * Cache mémoire serveur avec TTL.
 * Module-level : partagé entre tous les appels dans le même processus Node.js.
 * S'utilise uniquement depuis des Route Handlers Next.js (serveur uniquement).
 */

interface CacheEntry<T> {
  data: T
  expiresAt: number
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const store = new Map<string, CacheEntry<any>>()

export function cacheGet<T>(key: string): T | null {
  const entry = store.get(key) as CacheEntry<T> | undefined
  if (!entry) return null
  if (Date.now() > entry.expiresAt) {
    store.delete(key)
    return null
  }
  return entry.data
}

export function cacheSet<T>(key: string, data: T, ttlMs: number): void {
  store.set(key, { data, expiresAt: Date.now() + ttlMs })
}

export function cacheHas(key: string): boolean {
  const entry = store.get(key)
  if (!entry) return false
  if (Date.now() > entry.expiresAt) {
    store.delete(key)
    return false
  }
  return true
}

/** TTL prédéfinis (ms) */
export const TTL = {
  /** Jobs France Travail : 15 minutes */
  JOBS: 15 * 60 * 1_000,
  /** Logements CROUS : 12 heures */
  HOUSING: 12 * 60 * 60 * 1_000,
  /** Token OAuth2 France Travail : 90 min (token dure ~2 h, marge de sécurité) */
  FT_TOKEN: 90 * 60 * 1_000,
} as const
