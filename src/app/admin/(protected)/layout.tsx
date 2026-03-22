import { redirect } from 'next/navigation'
import { getSession } from '@/lib/session'
import AdminNav from '@/components/admin/AdminNav'

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const session = await getSession()

  if (!session.isAdmin) {
    redirect('/admin/login')
  }

  return (
    <div className="min-h-screen bg-[#0a0814] text-white">
      <AdminNav />
      <main className="max-w-4xl mx-auto px-6 py-10">{children}</main>
    </div>
  )
}
