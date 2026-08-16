import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Car, Mail, User, Phone } from 'lucide-react'
import { signup, loginAsDemo, getCurrentUser } from '@/lib/store'
import { ALLOWED_DOMAINS } from '@/data/seed'
import { Navigate } from 'react-router-dom'

export default function Login() {
  const navigate = useNavigate()
  const existing = getCurrentUser()
  if (existing) return <Navigate to="/app" replace />

  const [mode, setMode] = useState<'demo' | 'signup'>('demo')
  const [email, setEmail] = useState('')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [error, setError] = useState('')

  function handleDemo() {
    loginAsDemo()
    navigate('/app')
  }

  function handleSignup(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    const domain = email.split('@')[1]?.toLowerCase()
    if (!domain || !ALLOWED_DOMAINS.includes(domain)) {
      setError(
        `Email must be from an allowed college domain (e.g. ${ALLOWED_DOMAINS.slice(0, 3).join(', ')})`
      )
      return
    }
    if (!name.trim()) {
      setError('Name is required')
      return
    }
    signup({ email, name: name.trim(), phone: phone || undefined })
    navigate('/app')
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4 bg-slate-950">
      <div className="w-full max-w-md">
        <div className="mb-8 text-center">
          <Link to="/" className="inline-flex items-center gap-2 font-display text-2xl font-bold">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-signal-500 text-white">
              <Car className="h-5 w-5" />
            </span>
            Campus Carpool
          </Link>
          <p className="mt-2 text-slate-400">Campus-only accounts</p>
        </div>

        <div className="card p-6">
          <div className="mb-6 flex rounded-lg bg-slate-900 p-1">
            <button
              className={`flex-1 rounded-md py-2 text-sm font-medium transition ${
                mode === 'demo'
                  ? 'bg-slate-800 text-white shadow'
                  : 'text-slate-400'
              }`}
              onClick={() => setMode('demo')}
            >
              Try demo
            </button>
            <button
              className={`flex-1 rounded-md py-2 text-sm font-medium transition ${
                mode === 'signup'
                  ? 'bg-slate-800 text-white shadow'
                  : 'text-slate-400'
              }`}
              onClick={() => setMode('signup')}
            >
              Sign up
            </button>
          </div>

          {mode === 'demo' ? (
            <div className="space-y-4">
              <p className="text-sm text-slate-400">
                Jump in as a verified student with seeded drivers and riders
                already posting trips around campus. Perfect for jury demos.
              </p>
              <button onClick={handleDemo} className="btn-primary w-full py-3">
                Continue as demo user
              </button>
            </div>
          ) : (
            <form onSubmit={handleSignup} className="space-y-4">
              <div>
                <label className="label">College email</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                  <input
                    type="email"
                    className="input pl-10"
                    placeholder="you@berkeley.edu"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
              </div>
              <div>
                <label className="label">Full name</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                  <input
                    className="input pl-10"
                    placeholder="Alex Chen"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
              </div>
              <div>
                <label className="label">Phone (hidden until match)</label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                  <input
                    className="input pl-10"
                    placeholder="+1 555 000 0000"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>
              </div>
              {error && (
                <p className="text-sm text-red-400">{error}</p>
              )}
              <button type="submit" className="btn-primary w-full py-3">
                Create account
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
