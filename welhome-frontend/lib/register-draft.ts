/** Brouillon d’inscription (ville) entre les deux étapes, côté navigateur uniquement. */

export const REGISTER_VILLE_KEY = "welhome_register_ville"

export type RegisterVilleDraft = {
  id: number
  nom: string
  codeInsee: string
}

export function saveRegisterVille(v: RegisterVilleDraft): void {
  if (typeof window === "undefined") return
  sessionStorage.setItem(REGISTER_VILLE_KEY, JSON.stringify(v))
}

export function loadRegisterVille(): RegisterVilleDraft | null {
  if (typeof window === "undefined") return null
  try {
    const raw = sessionStorage.getItem(REGISTER_VILLE_KEY)
    if (!raw) return null
    const p = JSON.parse(raw) as Partial<RegisterVilleDraft>
    if (
      typeof p.id === "number" &&
      typeof p.nom === "string" &&
      typeof p.codeInsee === "string"
    ) {
      return { id: p.id, nom: p.nom, codeInsee: p.codeInsee }
    }
  } catch {
    /* ignore */
  }
  return null
}

export function clearRegisterVille(): void {
  if (typeof window === "undefined") return
  sessionStorage.removeItem(REGISTER_VILLE_KEY)
}
