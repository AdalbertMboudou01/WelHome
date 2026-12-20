"use client"

import Link from "next/link"
import { EmergencyNumbers } from "@/components/emergency-numbers"
import { PageHeader } from "@/components/page-header"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { ArrowLeft, CheckCircle2, AlertCircle, FileText, ExternalLink } from "lucide-react"
import type { SanteGuideStatic } from "@/lib/sante-guide-static"
import type { ResourceDetail } from "@/lib/types"

function resourceDetailToGuide(r: ResourceDetail): SanteGuideStatic {
  return {
    title: r.title,
    description: r.description,
    content: {
      introduction: r.content.introduction,
      steps: r.content.steps ?? [],
      tips: r.content.tips ?? [],
      documents: r.content.documents,
      links: r.content.links,
    },
  }
}

type Props = { guide: SanteGuideStatic } | { fromApi: ResourceDetail }

export function SanteGuideArticle(props: Props) {
  const guide = "fromApi" in props ? resourceDetailToGuide(props.fromApi) : props.guide
  const { title, description, content } = guide

  return (
    <div className="min-h-screen">
      <PageHeader title={title} description={description} />

      <div className="p-4 lg:p-8 space-y-8">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/dashboard/sante" className="gap-2">
            <ArrowLeft className="w-4 h-4" />
            Retour
          </Link>
        </Button>

        <Card className="border border-border">
          <CardContent className="p-6">
            <p className="text-foreground leading-relaxed">{content.introduction}</p>
          </CardContent>
        </Card>

        {content.showEmergencyNumbers && <EmergencyNumbers />}

        {content.steps.length > 0 && (
        <section>
          <h2 className="text-lg font-medium text-foreground mb-4 flex items-center gap-2">
            <FileText className="w-5 h-5 text-blue-500" aria-hidden />
            Étapes à suivre
          </h2>
          <div className="space-y-3">
            {content.steps.map((step, index) => (
              <Card key={index} className="border border-border">
                <CardContent className="p-4">
                  <div className="flex gap-4">
                    <div className="w-8 h-8 rounded-full bg-blue-50 dark:bg-muted flex items-center justify-center text-blue-500 dark:text-muted-foreground font-medium flex-shrink-0">
                      {index + 1}
                    </div>
                    <div>
                      <h3 className="font-medium text-foreground">{step.title}</h3>
                      <p className="text-sm text-muted-foreground mt-1">{step.description}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
        )}

        {content.documents && content.documents.length > 0 && (
          <section>
            <h2 className="text-lg font-medium text-foreground mb-4 flex items-center gap-2">
              <FileText className="w-5 h-5 text-amber-500" aria-hidden />
              Documents nécessaires
            </h2>
            <Card className="border border-border">
              <CardContent className="p-4">
                <ul className="space-y-2">
                  {content.documents.map((doc, index) => (
                    <li key={index} className="flex items-start gap-2 text-sm">
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-0.5 flex-shrink-0" aria-hidden />
                      <span className="text-foreground">{doc}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </section>
        )}

        {(content.tips?.length ?? 0) > 0 && (
          <section>
            <h2 className="text-lg font-medium text-foreground mb-4 flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-blue-500" aria-hidden />
              Conseils pratiques
            </h2>
            <Card className="border border-blue-100 dark:border-border bg-blue-50/30 dark:bg-muted/50">
              <CardContent className="p-4">
                <ul className="space-y-2">
                  {content.tips.map((tip, index) => (
                    <li key={index} className="flex items-start gap-2 text-sm">
                      <span className="text-blue-500 dark:text-muted-foreground">•</span>
                      <span className="text-foreground">{tip}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </section>
        )}

        {content.links && content.links.length > 0 && (
          <section>
            <h2 className="text-lg font-medium text-foreground mb-4 flex items-center gap-2">
              <ExternalLink className="w-5 h-5 text-muted-foreground" aria-hidden />
              Liens utiles
            </h2>
            <div className="flex flex-wrap gap-2">
              {content.links.map((link, index) => (
                <Button key={index} variant="outline" size="sm" asChild>
                  <a href={link.url} target="_blank" rel="noopener noreferrer" className="gap-2">
                    {link.label}
                    <ExternalLink className="w-3 h-3" aria-hidden />
                  </a>
                </Button>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  )
}
