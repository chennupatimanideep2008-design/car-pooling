import { getCurrentUser, resetDemoData } from '@/lib/store'
import StarRating from '@/components/StarRating'
import { Shield, Mail, Phone } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

export default function ProfilePage() {
  const user = getCurrentUser()!
  const navigate = useNavigate()

  return (
    <div className="max-w-md mx-auto space-y-6">
      <h1 className="font-display text-2xl font-bold">Profile</h1>
      <div className="card p-6 text-center">
        <img
          src={user.photoUrl}
          alt=""
          className="mx-auto h-20 w-20 rounded-full bg-slate-800 ring-2 ring-signal-500/40"
        />
        <h2 className="mt-3 text-xl font-semibold">{user.name}</h2>
        <div className="mt-2 flex justify-center">
          <StarRating value={user.rating} readonly />
        </div>
        <p className="text-sm text-slate-500 mt-1">
          {user.completedTrips} completed trips
        </p>
        {user.verified && (
          <span className="mt-3 inline-flex items-center gap-1 rounded-full border border-signal-500/40 bg-signal-500/10 px-2.5 py-0.5 text-xs text-signal-400">
            <Shield className="h-3 w-3" /> Verified college email
          </span>
        )}
      </div>

      <div className="card p-4 space-y-3 text-sm">
        <div className="flex items-center gap-3">
          <Mail className="h-4 w-4 text-slate-500" />
          <span>{user.email}</span>
        </div>
        {user.phone && (
          <div className="flex items-center gap-3">
            <Phone className="h-4 w-4 text-slate-500" />
            <span>{user.phone} <span className="text-slate-600">(hidden until match)</span></span>
          </div>
        )}
      </div>

      <div className="card p-4 text-xs text-slate-500 space-y-2">
        <p>
          <strong className="text-slate-400">Privacy:</strong> Rider origins are
          fuzzed (~200 m) in public listings and revealed only after a confirmed
          match.
        </p>
        <p>
          Report / block is available on matched chats in a production build;
          this MVP focuses on the matching core.
        </p>
      </div>

      <button
        className="btn-secondary w-full text-sm"
        onClick={() => {
          if (confirm('Reset all demo data to seed?')) {
            resetDemoData()
            navigate('/app')
          }
        }}
      >
        Reset demo data
      </button>
    </div>
  )
}
