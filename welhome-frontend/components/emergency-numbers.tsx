import { Phone } from "lucide-react"
import { EMERGENCY_NUMBERS, EMERGENCY_SOURCE_URL } from "@/lib/sante-guide-static"

/** Numéros d'urgence : aucune donnée réseau, donc toujours affichables. */
export function EmergencyNumbers() {
  return (
    <section
      aria-labelledby="urgences-titre"
      className="rounded-lg border border-destructive/40 bg-card p-4"
    >
      <h2
        id="urgences-titre"
        className="flex items-center gap-2 text-base font-medium text-foreground"
      >
        <Phone className="h-5 w-5 text-destructive" aria-hidden />
        En cas d&apos;urgence
      </h2>
      <p className="mt-1 text-sm text-muted-foreground">
        Appels gratuits, 24 h/24. Touchez un numéro pour appeler.
      </p>
      <ul className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-3">
        {EMERGENCY_NUMBERS.map((item) => (
          <li key={item.number}>
            <a
              href={item.href}
              className="flex min-h-12 items-center gap-3 rounded-md border border-border px-3 py-2 hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
            >
              <span className="w-12 shrink-0 text-xl font-semibold text-foreground">{item.number}</span>
              <span className="min-w-0 text-sm">
                <span className="block font-medium text-foreground">{item.name}</span>
                <span className="block text-muted-foreground">{item.description}</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
      <p className="mt-3 text-sm">
        <a
          href={EMERGENCY_SOURCE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-12 items-center text-primary underline underline-offset-4"
        >
          Source : Service-Public (nouvel onglet)
        </a>
      </p>
    </section>
  )
}
