import { defineConfig, devices } from "@playwright/test"

/**
 * E2E WelHome — contre la démo locale UNIQUEMENT (docker-compose.demo.yml).
 * Faux comptes (@example.test), aucune donnée réelle. Refus de lancer sur une autre machine que 127.0.0.1/localhost.
 */
const baseURL = process.env.WELHOME_E2E_URL ?? "http://127.0.0.1:13000"
const host = new URL(baseURL).hostname
if (!["127.0.0.1", "localhost"].includes(host)) {
  throw new Error(`E2E refusés hors local (${host}) : ces tests créent des comptes.`)
}

export default defineConfig({
  testDir: "./tests",
  timeout: 45_000,
  expect: { timeout: 10_000 },
  fullyParallel: false,
  workers: 2,
  retries: 0,
  reporter: [["list"], ["html", { open: "never" }]],
  use: { baseURL, screenshot: "only-on-failure", trace: "retain-on-failure", locale: "fr-FR" },
  projects: [
    { name: "ordinateur", use: { ...devices["Desktop Chrome"], viewport: { width: 1280, height: 800 } } },
    { name: "mobile-390", use: { ...devices["Desktop Chrome"], viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } },
  ],
})
