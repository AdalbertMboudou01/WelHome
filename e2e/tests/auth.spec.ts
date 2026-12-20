import { test, expect, register, login, fakeEmail, PASSWORD } from "./fixtures"

async function logout(page: import("@playwright/test").Page) {
  const menu = page.getByRole("button", { name: "Ouvrir le menu" })
  if (await menu.isVisible()) await menu.click()
  await page.getByRole("button", { name: "Déconnexion" }).click()
  await expect(page).toHaveURL(/\/login/)
}

test.describe("Inscription et connexion", () => {
  test("inscription complète, déconnexion, retour arrière puis reconnexion", async ({ page }) => {
    const email = await register(page, "Saint-Éti", "Saint-Étienne (42218)")
    await logout(page)
    // Retour arrière après déconnexion : le tableau de bord ne doit pas réapparaître.
    await page.goBack()
    await expect(page).toHaveURL(/\/login/)
    await login(page, email)
    await expect(page).toHaveURL((u) => u.pathname === "/dashboard")
  })

  test("erreurs de saisie : ville vide, mots de passe différents, mauvais mot de passe", async ({ page }) => {
    await page.goto("/register")
    await page.getByRole("button", { name: "Continuer" }).click()
    await expect(page).toHaveURL(/\/register$/)
    await expect(page.locator("[data-slot=field-error], [role=alert]").first()).toBeVisible()

    await page.getByLabel("Commune").fill("Lyo")
    await page.getByRole("button", { name: "Lyon (69123)", exact: true }).click()
    await page.getByRole("button", { name: "Continuer" }).click()
    await page.getByLabel("E-mail").fill(fakeEmail("mismatch"))
    await page.getByLabel("Mot de passe", { exact: true }).fill(PASSWORD)
    await page.getByLabel("Confirmer le mot de passe").fill(PASSWORD + "x")
    await page.locator("button[type=submit]").click()
    await expect(page).toHaveURL(/\/register\/compte/)
    await expect(page.getByText(/ne correspondent pas|identiques/i)).toBeVisible()

    await login(page, fakeEmail("inconnu"), "Mauvais-Mot-2-Passe")
    await expect(page).toHaveURL(/\/login/)
    await expect(page.getByText(/incorrect|invalide|identifiants/i).first()).toBeVisible()
  })

  test("double clic sur « Créer mon compte » : un seul compte, aucune erreur affichée", async ({ page }) => {
    await page.goto("/register")
    await page.getByLabel("Commune").fill("Nîm")
    await page.getByRole("button", { name: "Nîmes (30189)", exact: true }).click()
    await page.getByRole("button", { name: "Continuer" }).click()
    await page.getByLabel("E-mail").fill(fakeEmail("dbl"))
    await page.getByLabel("Mot de passe", { exact: true }).fill(PASSWORD)
    await page.getByLabel("Confirmer le mot de passe").fill(PASSWORD)
    const registers: number[] = []
    page.on("response", (r) => { if (r.url().endsWith("/api/auth/register")) registers.push(r.status()) })
    await page.locator("button[type=submit]").dblclick()
    await expect(page).toHaveURL((u) => u.pathname === "/dashboard", { timeout: 15_000 })
    expect(registers.filter((s) => s < 300), "un seul compte créé").toHaveLength(1)
    expect(registers.filter((s) => s >= 400), "aucune seconde inscription refusée").toEqual([])
  })
})

test.describe("Redirection après connexion (paramètre next)", () => {
  let email: string
  test.beforeAll(async ({ browser }) => {
    const page = await browser.newPage()
    email = await register(page, "Lyo", "Lyon (69123)")
    await page.close()
  })

  // [valeur de next, page attendue] — null : chemin interne inexistant (404 WelHome), seule l'origine compte.
  const cases: [string, string | null][] = [
    ["//evil.example", "/dashboard"],
    ["/\\evil.example", "/dashboard"],
    ["https://evil.example", "/dashboard"],
    ["/%2f%2fevil.example", "/dashboard"],
    ["/.//evil.example", "/dashboard"],
    ["/%09/evil.example", null],
  ]
  for (const [next, expected] of cases) {
    test(`next=${next} reste sur WelHome`, async ({ page, baseURL }) => {
      await login(page, email, PASSWORD, `/login?next=${encodeURIComponent(next)}`)
      // Attendre la sortie de /login (connexion réussie), puis vérifier qu'on est resté sur WelHome.
      await page.waitForURL((u) => u.pathname !== "/login", { timeout: 15_000 })
      await page.waitForTimeout(500)
      const url = new URL(page.url())
      expect(url.origin).toBe(new URL(baseURL!).origin)
      if (expected) expect(url.pathname).toBe(expected)
    })
  }

  test("next interne conservé : /dashboard/logement", async ({ page }) => {
    await login(page, email, PASSWORD, "/login?next=%2Fdashboard%2Flogement")
    await expect(page).toHaveURL((u) => u.pathname === "/dashboard/logement", { timeout: 15_000 })
  })
})
