import { defineConfig, globalIgnores } from "eslint/config"
import nextVitals from "eslint-config-next/core-web-vitals"
import nextTs from "eslint-config-next/typescript"

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // Code généré par shadcn/ui : avertissements seulement, on ne le réécrit pas.
    files: ["components/ui/**", "hooks/**"],
    rules: {
      "react-hooks/set-state-in-effect": "warn",
      "react-hooks/purity": "warn",
    },
  },
  {
    // TEMPORAIRE (T-101, étape 2) : à retirer quand ces fichiers seront corrigés.
    files: [
      "app/dashboard/parametres/page.tsx",
      "app/dashboard/sante/page.tsx",
      "app/register/page.tsx",
      "components/theme-toggle.tsx",
    ],
    rules: { "react-hooks/set-state-in-effect": "warn" },
  },
  globalIgnores([".next/**", "out/**", "build/**", "coverage/**", "next-env.d.ts"]),
])
