import { ThemeToggle } from "@/components/theme-toggle"

export function Topbar() {
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-background/80 backdrop-blur-sm">
      <div className="flex h-16 items-center justify-end px-4 lg:px-6">
        <ThemeToggle />
      </div>
    </header>
  )
}
