/** Page ouverte quand la destination demandée est absente ou refusée. */
export const DEFAULT_REDIRECT = "/dashboard"

const BASE = "http://interne.invalid"

/**
 * Destination après connexion, limitée aux pages internes de WelHome.
 * Tout ce qui pourrait sortir du site (`//site`, `/\site`, `https:`, variantes encodées)
 * ou renvoyer vers la connexion est remplacé par le tableau de bord.
 */
export function safeNextPath(raw: string | null | undefined): string {
  const value = raw?.trim()
  if (!value || !value.startsWith("/")) return DEFAULT_REDIRECT
  // Barres inversées et caractères de contrôle : les navigateurs les réécrivent en « / » ou les ignorent.
  if (/[\\\u0000-\u001f\u007f]/.test(value)) return DEFAULT_REDIRECT

  let url: URL
  try {
    url = new URL(value, BASE)
  } catch {
    return DEFAULT_REDIRECT
  }
  if (url.origin !== BASE) return DEFAULT_REDIRECT

  // Contrôle après normalisation : « /.//site » devient « //site ».
  const { pathname } = url
  if (/^\/(\/|\\|%2f|%5c)/i.test(pathname)) return DEFAULT_REDIRECT
  if (/^\/(login|register)(\/|$)/.test(pathname)) return DEFAULT_REDIRECT

  return `${pathname}${url.search}${url.hash}`
}

/** Lien vers la connexion (ou l'inscription) qui conserve la page demandée. */
export function withNext(path: string, next: string | null | undefined): string {
  return `${path}?next=${encodeURIComponent(safeNextPath(next))}`
}
