'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft, Eye, EyeOff, Lock, Mail, Scale } from 'lucide-react'
import { accessFromSession, setCachedAccess } from '@/lib/access'
import { api } from '@/lib/api'
import { DEMO_EMAIL, DEMO_PASSWORD } from '@/lib/auth'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPass, setShowPass] = useState(false)
  const [keep, setKeep] = useState(true)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [resetNote, setResetNote] = useState('')

  async function enter(nextEmail: string, nextPassword: string) {
    setError('')
    setLoading(true)
    try {
      await api('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: nextEmail.trim(), password: nextPassword, keep }),
      })
      const session = await api<{ user: Parameters<typeof accessFromSession>[0] }>('/api/auth/session')
      setCachedAccess(accessFromSession(session.user))
      router.push('/dashboard')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sign-in failed.')
      setLoading(false)
    }
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    if (!email.trim() || !password) {
      setError('Enter your username and password.')
      return
    }
    await enter(email.trim(), password)
  }

  return (
    <div className="min-h-screen bg-[#0F172A] relative overflow-hidden" style={{ fontFamily: 'Inter, Segoe UI, sans-serif' }}>
      <div className="pointer-events-none absolute -top-24 -left-24 w-80 h-80 rounded-full border border-white/10" />
      <div className="pointer-events-none absolute bottom-0 right-0 w-[420px] h-[420px] rounded-full border border-white/10" />
      <div className="pointer-events-none absolute top-1/3 right-1/4 w-40 h-40 rounded-full border border-[#2563EB]/40" />

      <Link href="/" className="absolute top-5 left-5 z-10 inline-flex items-center gap-1.5 text-[13px] text-white/80 hover:text-white">
        <ArrowLeft size={14} /> Back to Home
      </Link>

      <div className="min-h-screen flex items-center justify-center px-4 py-16">
        <div className="w-full max-w-[420px] bg-white rounded-lg shadow-2xl px-7 py-7">
          <div className="flex flex-col items-center text-center mb-6">
            <span className="w-11 h-11 rounded-md bg-[#2563EB] flex items-center justify-center mb-3">
              <Scale size={22} className="text-white" />
            </span>
            <h1 className="text-[22px] font-semibold text-[#0F172A]">Sign in</h1>
            <p className="text-[13px] text-slate-500 mt-1">Enter your firm credentials to access your workspace</p>
          </div>

          <form onSubmit={handleLogin} className="space-y-3">
            <label className="block">
              <span className="sr-only">Username / Email</span>
              <span className="relative block">
                <Mail size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  aria-label="Username / Email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="Username / Email"
                  className="w-full h-10 pl-9 pr-3 text-[13px] border border-[#CBD5E1] rounded outline-none focus:border-[#0F172A]"
                />
              </span>
            </label>
            <label className="block">
              <span className="sr-only">Password</span>
              <span className="relative block">
                <Lock size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  aria-label="Password"
                  type={showPass ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="Password"
                  className="w-full h-10 pl-9 pr-10 text-[13px] border border-[#CBD5E1] rounded outline-none focus:border-[#0F172A]"
                />
                <button type="button" aria-label={showPass ? 'Hide password' : 'Show password'} onClick={() => setShowPass(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
                  {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </span>
            </label>

            <div className="flex items-center justify-between text-[12px]">
              <label className="flex items-center gap-2 text-slate-600">
                <input type="checkbox" checked={keep} onChange={e => setKeep(e.target.checked)} />
                Keep me signed in
              </label>
              <button type="button" onClick={() => setResetNote('A reset link will be sent to your firm email.')} className="text-[#2563EB] hover:underline">
                Forgot password?
              </button>
            </div>
            {resetNote && <p className="text-[12px] text-[#2563EB]">{resetNote}</p>}
            {error && <p className="text-[12px] text-red-600">{error}</p>}

            <button
              type="submit"
              disabled={loading}
              className="w-full h-10 rounded bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-[13px] font-bold tracking-wide disabled:opacity-70"
            >
              {loading ? 'SIGNING IN' : 'SIGN IN'}
            </button>
          </form>

          <div className="flex items-center gap-3 my-4">
            <span className="flex-1 h-px bg-[#E2E8F0]" />
            <span className="text-[12px] text-slate-400">or</span>
            <span className="flex-1 h-px bg-[#E2E8F0]" />
          </div>

          <button
            type="button"
            onClick={() => { void enter(DEMO_EMAIL, DEMO_PASSWORD) }}
            className="w-full h-10 rounded border border-[#CBD5E1] text-[13px] font-semibold text-[#0F172A] flex items-center justify-center gap-2 hover:bg-[#F8FAFC]"
          >
            <MicrosoftMark />
            Sign in with Microsoft
          </button>

          <button
            type="button"
            onClick={() => { setEmail(DEMO_EMAIL); setPassword(DEMO_PASSWORD); setError('') }}
            className="mt-4 w-full text-center text-[12px] text-[#2563EB] hover:underline"
          >
            Fill Demo Attorney Credentials
          </button>
        </div>
      </div>
    </div>
  )
}

function MicrosoftMark() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
      <rect x="0" y="0" width="7" height="7" fill="#F25022" />
      <rect x="9" y="0" width="7" height="7" fill="#7FBA00" />
      <rect x="0" y="9" width="7" height="7" fill="#00A4EF" />
      <rect x="9" y="9" width="7" height="7" fill="#FFB900" />
    </svg>
  )
}
