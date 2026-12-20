import { test, expect, register } from "./fixtures"

test.describe("Logement CROUS selon la commune", () => {
  test("Saint-Étienne : au moins une résidence, toutes dans la Loire (42)", async ({ page }) => {
    await register(page, "Saint-Éti", "Saint-Étienne (42218)")
    await page.goto("/dashboard/logement")
    const cards = page.locator('a[href^="/dashboard/logement/ext/"]')
    await expect(cards.first()).toBeVisible({ timeout: 20_000 })
    for (const t of await cards.allInnerTexts()) expect(t).toMatch(/\(42\d{3}\)/)
  })

  test("Saint-Denis 974 : uniquement La Réunion", async ({ page }) => {
    await register(page, "Saint-Den", "Saint-Denis (97411)")
    await page.goto("/dashboard/logement")
    const cards = page.locator('a[href^="/dashboard/logement/ext/"]')
    await expect(cards.first()).toBeVisible({ timeout: 20_000 })
    for (const t of await cards.allInnerTexts()) expect(t).toMatch(/\(974\d{2}\)/)
  })

  test("Saint-Denis 93 : aucune résidence de La Réunion", async ({ page }) => {
    await register(page, "Saint-Den", "Saint-Denis (93066)")
    await page.goto("/dashboard/logement")
    const cards = page.locator('a[href^="/dashboard/logement/ext/"]')
    await expect(cards.first()).toBeVisible({ timeout: 20_000 })
    for (const t of await cards.allInnerTexts()) expect(t).toMatch(/\(93\d{3}\)/)
  })

  test("photo CROUS en échec : pas d'image cassée à l'écran", async ({ page }) => {
    // Le serveur photos du CROUS coupe parfois la connexion (ERR_CONNECTION_RESET constaté le 20/12/2026).
    test.fail(true, "🟡 T-110 : aucun repli quand une photo CROUS échoue (icône cassée + texte alternatif)")
    await register(page, "Nîm", "Nîmes (30189)")
    await page.route("**/media/house/**", (route) => route.abort("connectionreset"))
    await page.goto("/dashboard/logement")
    await expect(page.locator('a[href^="/dashboard/logement/ext/"]').first()).toBeVisible({ timeout: 20_000 })
    const imgs = page.locator('a[href^="/dashboard/logement/ext/"] img')
    for (let i = 0; i < (await imgs.count()); i++) await imgs.nth(i).scrollIntoViewIfNeeded()
    await page.waitForTimeout(1000)
    const broken = await imgs.evaluateAll((els) =>
      els.filter((e) => (e as HTMLImageElement).complete && (e as HTMLImageElement).naturalWidth === 0 && (e as HTMLElement).offsetParent !== null).length)
    expect(broken, "images cassées visibles").toBe(0)
  })
})

test.describe("Emploi, santé, paramètres", () => {
  test("emploi sans clé France Travail : panne annoncée clairement, pas d'offre inventée", async ({ page }) => {
    await register(page, "Lyo", "Lyon (69123)")
    await page.goto("/dashboard/job")
    await expect(page.getByText("Offres indisponibles")).toBeVisible({ timeout: 15_000 })
    await expect(page.getByText(/pas encore disponibles sur WelHome/)).toBeVisible()
    await expect(page.getByText(/964 heures/).first()).toBeVisible()
  })

  test("santé avec le service coupé : numéros d'urgence et « Réessayer » affichés", async ({ page }) => {
    await register(page, "Lyo", "Lyon (69123)")
    await page.route("**/api/sante/**", (route) => route.fulfill({ status: 503, body: "" }))
    await page.goto("/dashboard/sante")
    for (const n of ["15", "17", "18", "112", "114"]) {
      await expect(page.locator(`a[href="${n === "114" ? "sms" : "tel"}:${n}"]`).first()).toBeVisible()
    }
    await expect(page.getByRole("button", { name: "Réessayer" })).toBeVisible()
  })

  test("paramètres : enregistrer puis effacer le prénom, conservé après rechargement", async ({ page }) => {
    await register(page, "Lyo", "Lyon (69123)")
    await page.goto("/dashboard/parametres")
    const prenom = page.getByLabel("Prénom")
    await expect(prenom).toBeEditable({ timeout: 15_000 })
    await prenom.fill("Testeur")
    await page.getByRole("button", { name: "Enregistrer" }).click()
    await expect(page.getByText(/enregistr/i).last()).toBeVisible()
    await page.reload()
    await expect(page.getByLabel("Prénom")).toHaveValue("Testeur", { timeout: 15_000 })
    await page.getByLabel("Prénom").fill("")
    await page.getByRole("button", { name: "Enregistrer" }).click()
    await page.waitForTimeout(1500)
    await page.reload()
    await expect(page.getByLabel("Prénom")).toHaveValue("", { timeout: 15_000 })
  })

  test("police Figtree servie par WelHome", async ({ page }) => {
    await page.goto("/login")
    await expect.poll(() => page.evaluate(() => getComputedStyle(document.body).fontFamily)).toMatch(/^Figtree/)
    await expect.poll(() => page.evaluate(async () => { await document.fonts.ready; return document.fonts.check("16px Figtree") })).toBe(true)
  })
})
