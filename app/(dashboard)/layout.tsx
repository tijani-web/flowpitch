import AuthGuard from '@/components/features/AuthGuard'

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthGuard>
      <div className="min-h-screen bg-background p-6">
        {children}
      </div>
    </AuthGuard>
  )
}
