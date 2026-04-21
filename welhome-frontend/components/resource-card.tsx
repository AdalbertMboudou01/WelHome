import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ArrowRight, ExternalLink } from "lucide-react"
import Link from "next/link"
import { cn } from "@/lib/utils"

interface ResourceCardProps {
  title: string
  description: string
  icon: React.ReactNode
  href?: string
  external?: boolean
  className?: string
  variant?: "default" | "compact"
  color?: "blue" | "rose" | "amber" | "emerald" | "slate" | "teal" | "cyan" | "violet"
}

const colorStyles = {
  blue: "bg-blue-50 dark:bg-muted text-blue-500 dark:text-muted-foreground",
  rose: "bg-rose-50 dark:bg-muted text-rose-500 dark:text-muted-foreground",
  amber: "bg-amber-50 dark:bg-muted text-amber-500 dark:text-muted-foreground",
  emerald: "bg-emerald-50 dark:bg-muted text-emerald-500 dark:text-muted-foreground",
  slate: "bg-slate-50 dark:bg-muted text-slate-500 dark:text-muted-foreground",
  teal: "bg-teal-50 dark:bg-muted text-teal-500 dark:text-muted-foreground",
  cyan: "bg-cyan-50 dark:bg-muted text-cyan-500 dark:text-muted-foreground",
  violet: "bg-violet-50 dark:bg-muted text-violet-500 dark:text-muted-foreground",
}

export function ResourceCard({
  title,
  description,
  icon,
  href,
  external,
  className,
  variant = "default",
  color = "blue",
}: ResourceCardProps) {
  const iconColorClass = colorStyles[color]
  const content = (
    <Card className={cn(
      "border border-border hover:border-primary/30 transition-all hover:shadow-sm group cursor-pointer",
      className
    )}>
      {variant === "default" ? (
        <>
          <CardHeader className="pb-2">
            <div className="flex items-start justify-between">
              <div className={cn("w-10 h-10 rounded-lg flex items-center justify-center", iconColorClass)}>
                {icon}
              </div>
              {href && (
                external ? (
                  <ExternalLink className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
                ) : (
                  <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 transition-all" />
                )
              )}
            </div>
            <CardTitle className="text-base font-medium mt-3">{title}</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <CardDescription className="text-sm text-muted-foreground line-clamp-2">
              {description}
            </CardDescription>
          </CardContent>
        </>
      ) : (
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <div className={cn("w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0", iconColorClass)}>
              {icon}
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-sm font-medium text-foreground">{title}</h3>
              <p className="text-xs text-muted-foreground truncate">{description}</p>
            </div>
            {href && (
              <ArrowRight className="w-4 h-4 text-muted-foreground group-hover:text-primary group-hover:translate-x-0.5 transition-all flex-shrink-0" />
            )}
          </div>
        </CardContent>
      )}
    </Card>
  )

  if (href) {
    if (external) {
      return (
        <a href={href} target="_blank" rel="noopener noreferrer">
          {content}
        </a>
      )
    }
    return <Link href={href}>{content}</Link>
  }

  return content
}
