import type { NextRequest } from "next/server"

const MAX_CITY_LENGTH = 80
/** Lettres (accents compris), espaces, traits d'union, apostrophes, points et parenthèses. */
const CITY_PATTERN = /^\p{L}[\p{L}\p{M}\s'’.()-]*$/u
const INSEE_PATTERN = /^(?:\d{2}|2[AB])\d{3}$/

export type CityQuery =
  | { ok: true; city: string; codeInsee?: string }
  | { ok: false; error: string }

/** Lit et valide `city` (obligatoire) et `codeInsee` (facultatif). */
export function readCityQuery(request: NextRequest): CityQuery {
  const { searchParams } = request.nextUrl
  const city = searchParams.get("city")?.trim() ?? ""
  const codeInsee = searchParams.get("codeInsee")?.trim().toUpperCase() || undefined

  if (!city) return { ok: false, error: "Indiquez une ville." }
  if (city.length > MAX_CITY_LENGTH || !CITY_PATTERN.test(city)) {
    return { ok: false, error: "Le nom de la ville n'est pas valide." }
  }
  if (codeInsee && !INSEE_PATTERN.test(codeInsee)) {
    return { ok: false, error: "Le code de la commune n'est pas valide." }
  }
  return { ok: true, city, codeInsee }
}

/** Détail technique réservé aux journaux du serveur. */
export function logUpstreamError(route: string, err: unknown): void {
  const cause = err instanceof Error && err.cause ? ` (${String(err.cause)})` : ""
  console.error(`[${route}]`, err instanceof Error ? `${err.name}: ${err.message}${cause}` : err)
}
