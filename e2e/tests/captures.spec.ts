import { test, register } from "./fixtures"

/**
 * Captures des écrans du sprint (fausses données) vers docs/captures/qasec-sprint-1/.
 * Lancement : WELHOME_E2E_CAPTURES=1 npx playwright test captures
 */
test.skip(!process.env.WELHOME_E2E_CAPTURES, "captures sur demande seulement")

test("captures des écrans principaux", async ({ page }, info) => {
  test.setTimeout(120_000)
  const dir = `../docs/captures/qasec-sprint-1/${info.project.name}`
  const shot = async (name: string) => {
    for (const img of await page.locator("img[loading=lazy]").all()) await img.scrollIntoViewIfNeeded().catch(() => {})
    await page.waitForTimeout(1500)
    await page.evaluate(() => window.scrollTo(0, 0))
    await page.screenshot({ path: `${dir}/${name}.png`, fullPage: true })
  }
  await page.goto("/login"); await shot("01-connexion")
  await page.goto("/register"); await shot("02-inscription-ville")
  await register(page, "Nîm", "Nîmes (30189)"); await shot("03-tableau-de-bord")
  await page.goto("/dashboard/logement"); await page.locator('a[href^="/dashboard/logement/ext/"]').first().waitFor(); await shot("04-logement-nimes")
  await page.goto("/dashboard/job"); await page.getByText("Offres indisponibles").waitFor(); await shot("05-emploi-sans-cle")
  await page.goto("/dashboard/sante"); await page.locator('a[href="tel:15"]').waitFor(); await shot("06-sante")
  await page.route("**/api/sante/**", (r) => r.fulfill({ status: 503, body: "" }))
  await page.goto("/dashboard/sante"); await page.getByRole("button", { name: "Réessayer" }).waitFor(); await shot("07-sante-service-coupe")
  await page.unroute("**/api/sante/**")
  await page.goto("/dashboard/parametres"); await page.getByLabel("Prénom").waitFor(); await shot("08-parametres")
})
