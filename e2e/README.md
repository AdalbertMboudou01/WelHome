# Tests de bout en bout WelHome (Playwright)

Contre la **démo locale uniquement** (`welhome-backend/docker-compose.demo.yml`, http://127.0.0.1:13000).
La configuration refuse toute autre adresse. Les tests créent de faux comptes `@example.test`.

```sh
cd e2e
npm ci
npx playwright install chromium
npx playwright test                      # ordinateur (1280 px) et mobile (390 px)
WELHOME_E2E_CAPTURES=1 npx playwright test captures   # captures vers docs/captures/qasec-sprint-1/
```

Chaque test échoue si le navigateur appelle Google Fonts. Un test marqué `test.fail` décrit un défaut connu
(backlog) : il passe tant que le défaut existe et signalera sa correction.
