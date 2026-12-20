import useSWR from "swr"
import { fetchers } from "@/lib/api"

/** Résidences CROUS de la ville de l'étudiant, partagées par la liste et la fiche. */
export function useCrousHousing() {
  const profile = useSWR("current-user", fetchers.currentUser)
  const ville = profile.data?.ville

  // Le code INSEE fait partie de la clé : deux Saint-Denis ne partagent pas leur cache.
  const residences = useSWR(
    ville ? ["external-housing", ville.nom, ville.codeInsee] : null,
    ([, city, codeInsee]) => fetchers.externalHousing(city, codeInsee),
    { shouldRetryOnError: false }
  )

  return {
    city: ville?.nom,
    housing: residences.data?.housing,
    missingCity: profile.data !== undefined && !ville,
    isLoading: profile.isLoading || residences.isLoading,
    isRefreshing: residences.isValidating,
    errorMessage: errorMessage(profile.error && !profile.data, residences.error),
    refresh: () => (profile.data ? residences.mutate() : profile.mutate()),
  }
}

function errorMessage(profileFailed: boolean, error: unknown): string | null {
  if (profileFailed) return "Impossible de lire votre profil pour le moment. Vérifiez votre connexion, puis réessayez."
  if (!error) return null
  return error instanceof Error ? error.message : "Les logements CROUS sont indisponibles pour le moment."
}
