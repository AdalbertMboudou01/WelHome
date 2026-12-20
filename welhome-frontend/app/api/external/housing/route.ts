/**
 * GET /api/external/housing?city=Lyon&codeInsee=69123
 *
 * Proxy serveur vers l'open data national des logements CROUS (sans clé).
 * Cache interne : 12 heures.
 *
 * Réponse : { city, housing: CrousHousing[], meta: { housingCount, source, cached, error? } }
 * - 200 : résultat réel, liste vide comprise
 * - 400 : ville ou code INSEE invalide
 * - 502 : source CROUS en panne
 * `meta.error` est destiné à l'étudiant ; le détail technique va dans les journaux.
 */

import { type NextRequest, NextResponse } from "next/server"
import { fetchCrousHousingByCity, isHousingCached } from "@/lib/crous-housing"
import type { ExternalHousingResponse } from "@/lib/types"
import { logUpstreamError, readCityQuery } from "../shared"

const SOURCE = "CROUS Open Data"

function failure(status: number, error: string, city = "") {
  return NextResponse.json<ExternalHousingResponse>(
    { city, housing: [], meta: { housingCount: 0, source: SOURCE, cached: false, error } },
    { status }
  )
}

export async function GET(request: NextRequest): Promise<NextResponse<ExternalHousingResponse>> {
  const query = readCityQuery(request)
  if (!query.ok) return failure(400, query.error)
  const { city, codeInsee } = query

  const cached = isHousingCached()
  try {
    const housing = await fetchCrousHousingByCity(city, codeInsee)
    return NextResponse.json({
      city,
      housing,
      meta: { housingCount: housing.length, source: SOURCE, cached },
    })
  } catch (err) {
    logUpstreamError("/api/external/housing", err)
    return failure(
      502,
      "Les données du CROUS sont momentanément indisponibles. Réessayez dans quelques minutes ou consultez directement Mon Logement Crous.",
      city
    )
  }
}
