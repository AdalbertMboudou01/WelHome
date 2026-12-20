"use client"

import { use, useEffect } from "react"
import useSWR from "swr"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { PageHeader } from "@/components/page-header"
import { ErrorState } from "@/components/error-state"
import { SanteGuideArticle } from "@/components/sante-guide-article"
import { ApiError, fetchers, isSessionExpired } from "@/lib/api"
import { withNext } from "@/lib/safe-redirect"
import { getStaticSanteGuide } from "@/lib/sante-guide-static"
import type { ResourceDetail } from "@/lib/types"

export default function SanteDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params)

  const staticGuide = getStaticSanteGuide(slug)

  const router = useRouter()
  const { data: resource, error, isLoading, mutate } = useSWR<ResourceDetail>(
    staticGuide ? null : `sante-resource-${slug}`,
    () => fetchers.santeResource(slug)
  )

  useEffect(() => {
    if (isSessionExpired(error)) router.replace(withNext("/login", `/dashboard/sante/${slug}`))
  }, [error, router, slug])

  if (staticGuide) {
    return <SanteGuideArticle guide={staticGuide} />
  }

  if (isLoading && !error) {
    return (
      <div className="min-h-screen">
        <div className="p-4 lg:p-8">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-muted rounded w-1/3" />
            <div className="h-4 bg-muted rounded w-2/3" />
            <div className="h-64 bg-muted rounded" />
          </div>
        </div>
      </div>
    )
  }

  const notFound = error instanceof ApiError && error.status === 404
  if (error && !notFound) {
    return (
      <div className="min-h-screen">
        <PageHeader title="Santé" />
        <div className="p-4 lg:p-8" role="alert">
          <ErrorState
            title="Fiche indisponible"
            description="Le service santé ne répond pas pour le moment."
            onRetry={() => void mutate()}
          />
        </div>
      </div>
    )
  }

  if (!resource) {
    return (
      <div className="min-h-screen">
        <PageHeader title="Ressource introuvable" description="" />
        <div className="p-4 lg:p-8">
          <p className="text-muted-foreground mb-4">Cette ressource n&apos;existe pas ou n&apos;est pas disponible.</p>
          <Button asChild>
            <Link href="/dashboard/sante">Retour aux ressources santé</Link>
          </Button>
        </div>
      </div>
    )
  }

  return <SanteGuideArticle fromApi={resource} />
}
