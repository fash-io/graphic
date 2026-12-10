import type { ReactNode } from 'react'
import { redirect } from 'next/navigation'
import { getAdminSession } from '@/lib/admin-auth'
import { AdminSignOut } from '@/components/admin-sign-out'

export default async function AdminLayout({ children }: { children: ReactNode }) {
  if (!await getAdminSession()) redirect('/admin-login')
  return (
    <>
      <AdminSignOut />
      {children}
    </>
  )
}
