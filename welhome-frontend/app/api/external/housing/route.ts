/**
 * GET /api/external/housing?city=Lyon
 *
 * Proxy serveur vers l'open data national des logements CROUS.
 * Aucune clé API requise (données publiques).
 * Cache interne : 12 heures.
 *
 * Réponse :
 * {
 *   city: string,
 *   housing: CrousHousing[],
 *   meta: { housingCount, source, cached, error? }
 * }
 */

import { type NextRequest, NextResponse } from "next/server"
import { fetchCrousHousingByCity, isHousingCached } from "@/lib/crous-housing"

export async function GET(request: NextRequest): Promise<NextResponse> {
  const { searchParams } = request.nextUrl
  const city = searchParams.get("city")?.trim()

  if (!city || city.length < 1) {
    return NextResponse.json(
      {
        city: "",
        housing: [],
        meta: {
          housingCount: 0,
          source: "CROUS Open Data",
          cached: false,
          error: "Paramètre 'city' requis",
        },
      },
      { status: 400 }
    )
  }

  const wasCached = isHousingCached(city)

  try {
    const housing = await fetchCrousHousingByCity(city)

    return NextResponse.json({
      city,
      housing,
      meta: {
        housingCount: housing.length,
        source: "CROUS Open Data",
        cached: wasCached,
      },
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : "Erreur inattendue"
    console.error("[/api/external/housing] Erreur CROUS:", message)

    return NextResponse.json({
      city,
      housing: [],
      meta: {
        housingCount: 0,
        source: "CROUS Open Data",
        cached: false,
        error: message,
      },
    })
  }
}
