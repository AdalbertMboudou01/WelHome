import useSWR from "swr"
import { fetchers } from "@/lib/api"

/** Offres de la ville de l'étudiant, partagées par la liste et la fiche. */
export function useStudentJobs() {
  const profile = useSWR("current-user", fetchers.currentUser)
  const ville = profile.data?.ville

  const offers = useSWR(
    ville ? ["external-jobs", ville.nom, ville.codeInsee] : null,
    ([, city, codeInsee]) => fetchers.externalJobs(city, codeInsee),
    { shouldRetryOnError: false }
  )

  return {
    city: ville?.nom,
    jobs: offers.data?.jobs,
    missingCity: profile.data !== undefined && !ville,
    isLoading: profile.isLoading || offers.isLoading,
    isRefreshing: offers.isValidating,
    errorMessage: errorMessage(profile.error && !profile.data, offers.error),
    refresh: () => (profile.data ? offers.mutate() : profile.mutate()),
  }
}

function errorMessage(profileFailed: boolean, error: unknown): string | null {
  if (profileFailed) return "Impossible de lire votre profil pour le moment. Vérifiez votre connexion, puis réessayez."
  if (!error) return null
  return error instanceof Error ? error.message : "Les offres d'emploi sont indisponibles pour le moment."
}
