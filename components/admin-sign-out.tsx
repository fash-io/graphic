'use client'

import { useRouter } from 'next/navigation'
import { authClient } from '@/lib/auth-client'

export function AdminSignOut() {
  const router = useRouter()

  async function signOut() {
    await authClient.signOut()
    router.replace('/admin-login')
  }

  return (
    <button
      type="button"
      onClick={signOut}
      className="fixed bottom-4 right-4 z-50 border border-[#bbb7aa] bg-paper px-3 py-2 text-[9px] uppercase tracking-widest text-ink"
    >
      Sign out
    </button>
  )
}
