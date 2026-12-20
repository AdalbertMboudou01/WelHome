import { test as base, expect, type Page } from "@playwright/test"

export const PASSWORD = "Faux-MotDePasse-42"

/** Adresse factice unique (domaine réservé .test : aucun courriel réel). */
export function fakeEmail(tag: string): string {
  return `qa.e2e.${tag}.${Date.now()}.${Math.floor(Math.random() * 1e6)}@example.test`
}

/**
 * Chaque test échoue si le navigateur appelle Google Fonts (police servie par WelHome)
 * ou si une page interne répond 404/500 (hors analytics Vercel, absent en local, et pannes simulées).
 */
export const test = base.extend<{ watch: { external: string[]; errors: string[] } }>({
  watch: [
    async ({ page }, use) => {
      const watch = { external: [] as string[], errors: [] as string[] }
      page.on("request", (r) => {
        const h = new URL(r.url()).hostname
        if (/fonts\.(googleapis|gstatic)\.com$/.test(h)) watch.external.push(r.url())
      })
      page.on("response", (r) => {
        const u = r.url()
        if (r.status() >= 400 && u.startsWith(page.url().split("/").slice(0, 3).join("/")) && !u.includes("/_vercel/")) {
          watch.errors.push(`${r.status()} ${u}`)
        }
      })
      await use(watch)
      expect(watch.external, "aucun appel à Google Fonts").toEqual([])
    },
    { auto: true },
  ],
})
export { expect }

/** Parcours d'inscription réel : ville → identifiants → tableau de bord. */
export async function register(page: Page, villeQuery: string, villeLabel: string, email = fakeEmail("reg")) {
  await page.goto("/register")
  await page.getByLabel("Commune").fill(villeQuery)
  await page.getByRole("button", { name: villeLabel, exact: true }).click()
  await page.getByRole("button", { name: "Continuer" }).click()
  await expect(page).toHaveURL(/\/register\/compte/)
  await page.getByLabel("E-mail").fill(email)
  await page.getByLabel("Mot de passe", { exact: true }).fill(PASSWORD)
  await page.getByLabel("Confirmer le mot de passe").fill(PASSWORD)
  await page.locator("button[type=submit]").click()
  await expect(page).toHaveURL((u) => u.pathname === "/dashboard", { timeout: 15_000 })
  await expect(page.getByRole("heading", { name: "Tableau de bord" })).toBeVisible()
  return email
}

export async function login(page: Page, email: string, password = PASSWORD, path = "/login") {
  await page.goto(path)
  await page.getByLabel("E-mail").fill(email)
  await page.getByLabel("Mot de passe", { exact: true }).fill(password)
  await page.locator("button[type=submit]").click()
}
