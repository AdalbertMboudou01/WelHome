import path from "path"
import { fileURLToPath } from "url"

/** Répertoire de ce fichier — évite que Turbopack prenne un lockfile parent comme racine (rewrites /api ignorés → 404). */
const __dirname = path.dirname(fileURLToPath(import.meta.url))

/** @type {import('next').NextConfig} */
const gatewayUrl = process.env.WELHOME_GATEWAY_URL?.trim()

function apiRewrites() {
  if (gatewayUrl) {
    const base = gatewayUrl.replace(/\/$/, "")
    return [{ source: "/api/:path*", destination: `${base}/api/:path*` }]
  }
  const auth = (process.env.WELHOME_AUTH_URL ?? "http://127.0.0.1:8085").replace(/\/$/, "")
  const job = (process.env.WELHOME_JOB_URL ?? "http://127.0.0.1:8000").replace(/\/$/, "")
  const logement = (process.env.WELHOME_LOGEMENT_URL ?? "http://127.0.0.1:8082").replace(/\/$/, "")
  const sante = (process.env.WELHOME_SANTE_URL ?? "http://127.0.0.1:8083").replace(/\/$/, "")
  return [
    { source: "/api/auth/:path*", destination: `${auth}/api/auth/:path*` },
    { source: "/api/jobs/:path*", destination: `${job}/api/jobs/:path*` },
    { source: "/api/logement/:path*", destination: `${logement}/api/logement/:path*` },
    { source: "/api/sante/:path*", destination: `${sante}/api/sante/:path*` },
    { source: "/api/health/auth", destination: `${auth}/actuator/health` },
    { source: "/api/health/job", destination: `${job}/api/health` },
    { source: "/api/health/logement", destination: `${logement}/api/health` },
    { source: "/api/health/sante", destination: `${sante}/api/health` },
  ]
}

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Interdit d'afficher WelHome dans la page d'un autre site (piège au clic).
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
]

const nextConfig = {
  poweredByHeader: false,
  turbopack: {
    root: __dirname,
    // Sans package.json à la racine du dépôt, PostCSS/Turbopack remonte jusqu’au
    // package.json utilisateur (~/) et résout `tailwindcss` depuis le mauvais répertoire.
    resolveAlias: {
      tailwindcss: path.join(__dirname, "node_modules/tailwindcss"),
      "tw-animate-css": path.join(__dirname, "node_modules/tw-animate-css"),
      "@tailwindcss/postcss": path.join(__dirname, "node_modules/@tailwindcss/postcss"),
    },
  },
  images: {
    unoptimized: true,
  },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }]
  },
  async rewrites() {
    return apiRewrites()
  },
}

export default nextConfig
