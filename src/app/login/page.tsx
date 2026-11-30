'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Scale, Eye, EyeOff, Mail, Lock, ArrowRight, Shield } from 'lucide-react'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('sarah.johnson@nymolaw.co.uk')
  const [password, setPassword] = useState('password')
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    await new Promise(r => setTimeout(r, 1200))
    if (email && password) {
      router.push('/dashboard')
    } else {
      setError('Please enter your email and password.')
    }
    setLoading(false)
  }

  return (
    <div className="min-h-screen flex" style={{ background: '#f4f5f7' }}>
      {/* Left Panel */}
      <div className="hidden lg:flex flex-col w-[520px] relative overflow-hidden" style={{ background: '#0d1b5c' }}>
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-16 w-72 h-72 rounded-full border border-white/20"></div>
          <div className="absolute bottom-32 right-10 w-96 h-96 rounded-full border border-white/10"></div>
          <div className="absolute top-1/2 left-1/3 w-48 h-48 rounded-full border border-white/20"></div>
        </div>
        <div className="relative z-10 flex flex-col h-full px-12 py-10">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: '#d4a822' }}>
              <Scale size={20} className="text-white" />
            </div>
            <div>
              <span className="text-white font-bold text-xl tracking-wide">NYMO</span>
              <span className="text-white/50 font-medium text-xl ml-1">Law</span>
            </div>
          </div>

          <div className="flex-1 flex flex-col justify-center">
            <h2 className="text-4xl font-bold text-white leading-tight mb-4">
              Modern Legal<br />Practice Management
            </h2>
            <p className="text-white/60 text-lg mb-10">
              Complete cloud-based practice management for UK solicitors and law firms.
            </p>

            <div className="space-y-4">
              {[
                { icon: '⚖️', text: 'Complete case & matter management' },
                { icon: '🏛️', text: 'Integrated legal aid claims (LAA)' },
                { icon: '🤖', text: 'AI-powered document generation' },
                { icon: '📊', text: 'Full legal accounts (SRA compliant)' },
                { icon: '🔒', text: 'Secure client portal & e-signatures' },
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-3">
                  <span className="text-lg">{item.icon}</span>
                  <span className="text-white/70 text-sm">{item.text}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="text-white/30 text-xs">
            Designed for England & Wales · SRA Regulated Firms · GDPR Compliant
          </div>
        </div>
      </div>

      {/* Right Panel - Login Form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md">
          {/* Mobile logo */}
          <div className="flex lg:hidden items-center gap-3 mb-8 justify-center">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: '#0d1b5c' }}>
              <Scale size={20} className="text-white" />
            </div>
            <span className="font-bold text-2xl" style={{ color: '#0d1b5c' }}>NYMO Law</span>
          </div>

          <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8">
            <div className="mb-8">
              <h1 className="text-2xl font-bold text-gray-900 mb-1">Sign in</h1>
              <p className="text-gray-500 text-sm">Access your NYMO Law dashboard</p>
            </div>

            <form onSubmit={handleLogin} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Email address</label>
                <div className="relative">
                  <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-navy-500 focus:border-transparent"
                    placeholder="your@firm.co.uk"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Password</label>
                <div className="relative">
                  <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    type={showPass ? 'text' : 'password'}
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    className="w-full pl-10 pr-11 py-3 rounded-xl border border-gray-200 text-sm focus:outline-none focus:ring-2 focus:ring-navy-500 focus:border-transparent"
                    placeholder="••••••••"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" className="w-4 h-4 rounded border-gray-300 accent-navy-900" defaultChecked />
                  <span className="text-sm text-gray-600">Keep me signed in</span>
                </label>
                <a href="#" className="text-sm font-medium" style={{ color: '#0d1b5c' }}>Forgot password?</a>
              </div>

              {error && (
                <div className="bg-red-50 border border-red-100 text-red-600 text-sm rounded-lg px-4 py-3">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-white font-semibold text-sm transition-all disabled:opacity-70"
                style={{ background: loading ? '#3253b7' : '#0d1b5c' }}
              >
                {loading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Signing in...
                  </>
                ) : (
                  <>
                    Sign in to NYMO Law
                    <ArrowRight size={16} />
                  </>
                )}
              </button>
            </form>

            <div className="mt-6 pt-6 border-t border-gray-100">
              <div className="flex items-center gap-2 text-xs text-gray-400">
                <Shield size={12} />
                <span>Secured with 256-bit encryption · Multi-factor authentication available</span>
              </div>
            </div>
          </div>

          <p className="text-center text-xs text-gray-400 mt-6">
            © 2024 NYMO Law · <a href="#" className="hover:text-gray-600">Privacy Policy</a> · <a href="#" className="hover:text-gray-600">Terms of Service</a>
          </p>
        </div>
      </div>
    </div>
  )
}
