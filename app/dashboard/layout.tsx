import { UserButton } from '@clerk/nextjs'
import LeftSidebar from '@/components/dashboard/LeftSidebar'
import RightSidebar from '@/components/dashboard/RightSidebar'
import WorkflowCanvas from '@/components/dashboard/WorkflowCanvas'

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <div className="flex h-screen flex-col">
      {/* Top Navigation */}
      <header className="flex h-14 items-center justify-between border-b bg-background px-6">
        <div className="flex items-center gap-4">
          <h1 className="text-xl font-bold">Weav Workflow</h1>
        </div>
        <div className="flex items-center gap-4">
          <UserButton afterSignOutUrl="/" />
        </div>
      </header>

      {/* Main Content: Three Column Layout */}
      <div className="flex flex-1 overflow-hidden">
        {/* Left Sidebar - Node Types */}
        <LeftSidebar />

        {/* Center - Canvas */}
        <main className="flex-1 bg-muted/20">
          {children}
        </main>

        {/* Right Sidebar - Workflow History */}
        <RightSidebar />
      </div>
    </div>
  )
}