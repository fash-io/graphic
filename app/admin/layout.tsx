import type { ReactNode } from 'react'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const cookieStore = await cookies()
  if (cookieStore.get('graphic_admin')?.value !== '1') redirect('/admin-login')
  return <>{children}</>
}
