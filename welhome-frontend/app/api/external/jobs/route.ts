/**
 * GET /api/external/jobs?city=Lyon&codeInsee=69123
 *
 * Proxy serveur vers l'API Offres d'emploi France Travail.
 * Les clés OAuth2 restent côté serveur (jamais exposées au navigateur).
 * Cache interne : 15 minutes.
 *
 * Réponse : { city, jobs: StudentJob[], meta: { jobsCount, source, cached, error? } }
 * - 200 : résultat réel, liste vide comprise
 * - 400 : ville ou code INSEE invalide
 * - 502 : France Travail en panne
 * - 503 : clé France Travail absente
 * `meta.error` est destiné à l'étudiant ; le détail technique va dans les journaux.
 */

import { type NextRequest, NextResponse } from "next/server"
import {
  MissingCredentialsError,
  fetchStudentJobsByCity,
  isJobsCached,
} from "@/lib/france-travail"
import type { ExternalJobsResponse } from "@/lib/types"
import { logUpstreamError, readCityQuery } from "../shared"

const SOURCE = "France Travail"

function failure(status: number, error: string, city = "") {
  return NextResponse.json<ExternalJobsResponse>(
    { city, jobs: [], meta: { jobsCount: 0, source: SOURCE, cached: false, error } },
    { status }
  )
}

export async function GET(request: NextRequest): Promise<NextResponse<ExternalJobsResponse>> {
  const query = readCityQuery(request)
  if (!query.ok) return failure(400, query.error)
  const { city, codeInsee } = query

  const cached = isJobsCached(city, codeInsee)
  try {
    const jobs = await fetchStudentJobsByCity(city, codeInsee)
    return NextResponse.json({
      city,
      jobs,
      meta: { jobsCount: jobs.length, source: SOURCE, cached },
    })
  } catch (err) {
    logUpstreamError("/api/external/jobs", err)
    if (err instanceof MissingCredentialsError) {
      return failure(
        503,
        "Les offres en direct ne sont pas encore disponibles sur WelHome. En attendant, cherchez sur le site de France Travail ou sur d'autres plateformes d'emploi.",
        city
      )
    }
    return failure(
      502,
      "France Travail ne répond pas pour le moment. Réessayez dans quelques minutes.",
      city
    )
  }
}
