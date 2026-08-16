import { Link } from 'react-router-dom'
import {
  getMyTrips,
  getRequestsForUser,
  getCurrentUser,
  cancelTrip,
  respondToRequest,
  getState,
} from '@/lib/store'
import { MapPin, MessageCircle } from 'lucide-react'
import { suggestPickup } from '@/lib/geo'

export default function MyTrips() {
  const user = getCurrentUser()!
  const trips = getMyTrips()
  const requests = getRequestsForUser(user.id)
  const state = getState()

  const pendingIncoming = requests.filter(
    (r) => r.status === 'pending' && r.driverId === user.id
  )
  const accepted = requests.filter((r) => r.status === 'accepted')

  return (
    <div className="space-y-8">
      <h1 className="font-display text-2xl font-bold">My trips</h1>

      {pendingIncoming.length > 0 && (
        <section>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-signal-400 mb-3">
            Incoming requests
          </h2>
          <div className="space-y-3">
            {pendingIncoming.map((r) => {
              const riderTrip = state.trips.find((t) => t.id === r.riderTripId)!
              const rider = state.profiles.find((p) => p.id === r.riderId)!
              const driverTrip = state.trips.find((t) => t.id === r.driverTripId)!
              const pickup = suggestPickup(
                driverTrip.origin,
                driverTrip.destination,
                riderTrip.origin
              )
              return (
                <div key={r.id} className="card p-4">
                  <div className="flex items-center gap-3">
                    <img
                      src={rider.photoUrl}
                      alt=""
                      className="h-10 w-10 rounded-full"
                    />
                    <div className="flex-1">
                      <p className="font-medium">{rider.name} wants a seat</p>
                      <p className="text-xs text-slate-500">
                        {riderTrip.originLabel} → {riderTrip.destinationLabel}
                      </p>
                    </div>
                  </div>
                  <div className="mt-3 flex gap-2">
                    <button
                      className="btn-primary text-sm"
                      onClick={() => respondToRequest(r.id, true, pickup)}
                    >
                      Accept
                    </button>
                    <button
                      className="btn-secondary text-sm"
                      onClick={() => respondToRequest(r.id, false)}
                    >
                      Decline
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        </section>
      )}

      {accepted.length > 0 && (
        <section>
          <h2 className="text-sm font-semibold uppercase tracking-wide text-emerald-400 mb-3">
            Confirmed matches
          </h2>
          <div className="space-y-3">
            {accepted.map((r) => {
              const otherId =
                r.riderId === user.id ? r.driverId : r.riderId
              const other = state.profiles.find((p) => p.id === otherId)!
              return (
                <div
                  key={r.id}
                  className="card p-4 flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={other.photoUrl}
                      alt=""
                      className="h-10 w-10 rounded-full"
                    />
                    <div>
                      <p className="font-medium">{other.name}</p>
                      <p className="text-xs text-slate-500">
                        Contact unlocked · {other.phone ?? '—'}
                      </p>
                    </div>
                  </div>
                  <Link
                    to={`/app/chat/${r.id}`}
                    className="btn-primary text-sm"
                  >
                    <MessageCircle className="h-4 w-4" />
                    Chat
                  </Link>
                </div>
              )
            })}
          </div>
        </section>
      )}

      <section>
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-400 mb-3">
          All your trips
        </h2>
        {trips.length === 0 ? (
          <div className="card p-8 text-center text-slate-400">
            No trips yet.{' '}
            <Link to="/app/post" className="text-signal-400 hover:underline">
              Post one
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {trips.map((t) => (
              <div key={t.id} className="card p-4 flex items-center gap-4">
                <div
                  className={`rounded-lg px-2 py-1 text-[10px] font-bold uppercase ${
                    t.role === 'driver'
                      ? 'bg-emerald-500/20 text-emerald-400'
                      : 'bg-sky-500/20 text-sky-400'
                  }`}
                >
                  {t.role}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 text-sm font-medium">
                    <MapPin className="h-3.5 w-3.5 text-slate-500" />
                    {t.originLabel} → {t.destinationLabel}
                  </div>
                  <p className="text-xs text-slate-500">
                    {t.date} ·{' '}
                    {new Date(t.windowStart).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                    –
                    {new Date(t.windowEnd).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}{' '}
                    · <span className="capitalize">{t.status}</span>
                  </p>
                </div>
                {t.status === 'open' && (
                  <>
                    <Link
                      to={`/app/matches/${t.id}`}
                      className="btn-secondary text-xs"
                    >
                      Matches
                    </Link>
                    <button
                      className="btn-ghost text-xs text-red-400"
                      onClick={() => cancelTrip(t.id)}
                    >
                      Cancel
                    </button>
                  </>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
