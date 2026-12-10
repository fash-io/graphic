'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { authClient } from '@/lib/auth-client'

export function AdminLoginForm() {
  const router = useRouter()
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)

  async function submit(formData: FormData) {
    setPending(true)
    setError('')
    const result = await authClient.signIn.email({
      email: String(formData.get('email') ?? ''),
      password: String(formData.get('password') ?? ''),
      callbackURL: '/admin',
    })
    setPending(false)
    if (result.error) {
      setError('Sign-in failed. Check your details and try again.')
      return
    }
    router.replace('/admin')
    router.refresh()
  }

  return (
    <form
      action={submit}
      className="flex w-[min(440px,88vw)] flex-col"
    >
      <p className="text-[9px] tracking-[.12em] text-purple">
        GRAPHIC. / PRIVATE
      </p>
      <h1 className="mb-10 mt-3 font-display text-[54px] font-normal leading-[.9] tracking-[-.06em]">
        Owner access
      </h1>
      <label htmlFor="email" className="mb-2 text-[9px] uppercase tracking-widest">
        Admin email
      </label>
      <input
        id="email"
        name="email"
        type="email"
        required
        autoComplete="username"
        className="mb-4 h-13 border border-[#777] bg-transparent px-3 text-paper"
      />
      <label htmlFor="password" className="mb-2 text-[9px] uppercase tracking-widest">
        Password
      </label>
      <input
        id="password"
        name="password"
        type="password"
        required
        autoComplete="current-password"
        className="h-13 border border-[#777] bg-transparent px-3 text-paper"
      />
      {error && <p role="alert" className="mt-3 text-sm text-[#ffb9b9]">{error}</p>}
      <button
        type="submit"
        disabled={pending}
        className="mt-3 h-13 border-0 bg-purple text-[10px] uppercase tracking-widest text-paper disabled:opacity-60"
      >
        {pending ? 'Checking…' : 'Enter dashboard'}
      </button>
    </form>
  )
}
