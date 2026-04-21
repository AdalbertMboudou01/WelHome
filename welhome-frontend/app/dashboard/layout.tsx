import { AppSidebar } from "@/components/app-sidebar"
import { DashboardAuthGuard } from "@/components/dashboard-auth-guard"
import { Topbar } from "@/components/topbar"

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <DashboardAuthGuard>
      <div className="min-h-screen bg-background">
        <AppSidebar />
        <main className="lg:pl-64">
          <Topbar />
          <div className="min-h-screen">{children}</div>
        </main>
      </div>
    </DashboardAuthGuard>
  )
}
