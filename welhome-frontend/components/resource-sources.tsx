"use client"

import { BookMarked, ExternalLink } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

export type SourceLink = { label: string; url: string }

type Props = {
  links: SourceLink[] | undefined
}

/**
 * Section « piste 1 » : le détail de la fiche est dans WelHome ; les URLs externes
 * sont regroupées en bas, comme sources, sans concurrencer le contenu principal.
 */
export function ResourceSourcesSection({ links }: Props) {
  if (!links?.length) return null

  return (
    <Card className="border-dashed border-muted-foreground/25 bg-muted/15">
      <CardHeader className="pb-2">
        <CardTitle className="text-base font-medium flex items-center gap-2 text-muted-foreground">
          <BookMarked className="w-4 h-4 shrink-0" aria-hidden />
          Sources et références
        </CardTitle>
        <p className="text-xs text-muted-foreground font-normal leading-relaxed">
          L’essentiel est rédigé dans WelHome. Les liens ci-dessous mènent vers des sites
          tiers (employeur, administration, etc.) si vous souhaitez poursuivre en dehors
          de l’application.
        </p>
      </CardHeader>
      <CardContent className="pt-0">
        <ul className="space-y-3">
          {links.map((link, index) => (
            <li key={index}>
              <a
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm font-medium text-primary underline-offset-4 hover:underline inline-flex items-center gap-1.5"
              >
                {link.label}
                <ExternalLink className="w-3.5 h-3.5 opacity-70" aria-hidden />
              </a>
              <p className="text-xs text-muted-foreground truncate mt-1" title={link.url}>
                {link.url}
              </p>
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  )
}
