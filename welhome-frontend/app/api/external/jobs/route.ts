/**
 * GET /api/external/jobs?city=Lyon&codeInsee=69123
 *
 * Proxy serveur vers l'API Offres d'emploi France Travail.
 * Credentials OAuth2 restent côté serveur (jamais exposés au navigateur).
 * Cache interne : 15 minutes.
 *
 * Réponse :
 * {
 *   city: string,
 *   jobs: StudentJob[],
 *   meta: { jobsCount, source, cached, error? }
 * }
 */

import { type NextRequest, NextResponse } from "next/server"
import { fetchStudentJobsByCity, isJobsCached } from "@/lib/france-travail"

export async function GET(request: NextRequest): Promise<NextResponse> {
  const { searchParams } = request.nextUrl
  const city = searchParams.get("city")?.trim()
  const codeInsee = searchParams.get("codeInsee")?.trim() || undefined

  if (!city || city.length < 1) {
    return NextResponse.json(
      {
        city: "",
        jobs: [],
        meta: {
          jobsCount: 0,
          source: "France Travail",
          cached: false,
          error: "Paramètre 'city' requis",
        },
      },
      { status: 400 }
    )
  }

  const wasCached = isJobsCached(city, codeInsee)

  try {
    const jobs = await fetchStudentJobsByCity(city, codeInsee)

    return NextResponse.json({
      city,
      jobs,
      meta: {
        jobsCount: jobs.length,
        source: "France Travail",
        cached: wasCached,
      },
    })
  } catch (err) {
    const message = err instanceof Error ? err.message : "Erreur inattendue"
    console.error("[/api/external/jobs] Erreur France Travail:", message)

    // On retourne toujours un format stable (jamais de 500 brut vers le frontend)
    return NextResponse.json({
      city,
      jobs: [],
      meta: {
        jobsCount: 0,
        source: "France Travail",
        cached: false,
        error: message,
      },
    })
  }
}
