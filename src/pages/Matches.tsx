import { useParams, Link } from 'react-router-dom'
import { useMemo, useState } from 'react'
import {
  getState,
  getCurrentUser,
  createRequest,
  getRequestsForUser,
} from '@/lib/store'
import { findMatches } from '@/lib/matching'
import { formatDistance } from '@/lib/geo'
import ScoreBadge from '@/components/ScoreBadge'
import StarRating from '@/components/StarRating'
import { MapPin, Clock, Footprints, Route, ChevronDown, ChevronUp } from 'lucide-react'

export default function Matches() {
  const { tripId } = useParams()
  const user = getCurrentUser()!
  const state = getState()
  const trip = state.trips.find((t) => t.id === tripId)
  const profilesMap = useMemo(
    () => new Map(state.profiles.map((p) => [p.id, p])),
    [state.profiles]
  )
  const [expanded, setExpanded] = useState<string | null>(null)
  const [requested, setRequested] = useState<Set<string>>(new Set())

  if (!trip || trip.userId !== user.id) {
    return (
      <div className="card p-8 text-center">
        <p className="text-slate-400">Trip not found.</p>
        <Link to="/app" className="btn-primary mt-4 inline-flex">
          Back home
        </Link>
      </div>
    )
  }

  const matches = findMatches(trip, state.trips, profilesMap, 15)
  const myRequests = getRequestsForUser(user.id)

  function alreadyRequested(candidateTripId: string) {
    return (
      requested.has(candidateTripId) ||
      myRequests.some(
        (r) =>
          (r.riderTripId === trip!.id && r.driverTripId === candidateTripId) ||
          (r.driverTripId === trip!.id && r.riderTripId === candidateTripId)
      )
    )
  }

  function handleRequest(candidateTripId: string) {
    if (trip!.role === 'rider') {
      createRequest(trip!.id, candidateTripId)
    } else {
      // driver requesting a rider: still create request with rider as the "riderTrip"
      createRequest(candidateTripId, trip!.id)
    }
    setRequested((s) => new Set(s).add(candidateTripId))
  }

  return (
    <div className="space-y-6">
      <div>
        <Link to="/app/trips" className="text-sm text-slate-500 hover:text-signal-400">
          ← My trips
        </Link>
        <h1 className="font-display text-2xl font-bold mt-1">Matches</h1>
        <p className="text-slate-400 text-sm mt-1">
          {trip.role === 'driver' ? 'Riders' : 'Drivers'} for{' '}
          <span className="text-slate-200">
            {trip.originLabel} → {trip.destinationLabel}
          </span>
        </p>
      </div>

      {/* Test route / score panel for jury */}
      <details className="card p-4 text-sm">
        <summary className="cursor-pointer font-medium text-signal-400">
          Test route panel — score breakdown (jury)
        </summary>
        <p className="mt-2 text-slate-500 text-xs">
          Matching prefilters by date, opposite role, time overlap, coarse cells,
          then scores with haversine origin/dest proximity, time overlap minutes,
          bearing similarity, plus small rating & verified bonuses. Pure TS,
          sub-second.
        </p>
      </details>

      {matches.length === 0 ? (
        <div className="card p-8 text-center text-slate-400">
          No strong matches yet. Try widening your time window or check back later.
          Seeded demo trips are for 2026-08-17 morning/afternoon around Berkeley.
        </div>
      ) : (
        <div className="space-y-3">
          {matches.map((m) => {
            const isOpen = expanded === m.trip.id
            const done = alreadyRequested(m.trip.id)
            return (
              <div key={m.trip.id} className="card overflow-hidden">
                <div className="p-4 flex items-start gap-4">
                  <img
                    src={m.profile.photoUrl}
                    alt=""
                    className="h-12 w-12 rounded-full bg-slate-800 shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold">{m.profile.name}</span>
                      {m.profile.verified && (
                        <span className="text-[10px] uppercase text-signal-400 border border-signal-500/40 rounded px-1">
                          verified
                        </span>
                      )}
                      <ScoreBadge score={m.score} />
                      <span
                        className={`text-[10px] uppercase font-bold px-1.5 py-0.5 rounded ${
                          m.trip.role === 'driver'
                            ? 'bg-emerald-500/20 text-emerald-400'
                            : 'bg-sky-500/20 text-sky-400'
                        }`}
                      >
                        {m.trip.role}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 text-sm text-slate-300 mt-1">
                      <MapPin className="h-3.5 w-3.5 text-slate-500" />
                      {m.trip.originLabel} → {m.trip.destinationLabel}
                    </div>
                    <div className="flex flex-wrap gap-3 mt-2 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <Footprints className="h-3 w-3" />
                        Walk {formatDistance(m.walkToPickupMeters)}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Route className="h-3 w-3" />
                        Detour ~{formatDistance(m.detourMeters)}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        Overlap {m.timeOverlapMinutes} min
                      </span>
                      <StarRating value={m.profile.rating} readonly size={12} />
                      <span>{m.profile.completedTrips} trips</span>
                    </div>
                  </div>
                  <div className="flex flex-col gap-2 shrink-0">
                    <button
                      disabled={done}
                      onClick={() => handleRequest(m.trip.id)}
                      className={done ? 'btn-secondary text-xs' : 'btn-primary text-xs'}
                    >
                      {done ? 'Requested' : 'Request'}
                    </button>
                    <button
                      onClick={() =>
                        setExpanded(isOpen ? null : m.trip.id)
                      }
                      className="btn-ghost text-xs"
                    >
                      {isOpen ? (
                        <ChevronUp className="h-4 w-4" />
                      ) : (
                        <ChevronDown className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>
                {isOpen && (
                  <div className="border-t border-slate-800 bg-slate-900/50 px-4 py-3 text-xs">
                    <p className="font-medium text-slate-300 mb-2">
                      Score breakdown (0–100)
                    </p>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {Object.entries(m.breakdown).map(([k, v]) =>
                        k === 'total' ? null : (
                          <div
                            key={k}
                            className="flex justify-between rounded bg-slate-800/80 px-2 py-1"
                          >
                            <span className="text-slate-500 capitalize">
                              {k.replace(/([A-Z])/g, ' $1').trim()}
                            </span>
                            <span className="tabular-nums text-slate-200">{v}</span>
                          </div>
                        )
                      )}
                      <div className="flex justify-between rounded bg-signal-500/20 px-2 py-1 col-span-full sm:col-span-1">
                        <span className="text-signal-400 font-medium">Total</span>
                        <span className="tabular-nums font-bold text-signal-400">
                          {m.breakdown.total}
                        </span>
                      </div>
                    </div>
                    <p className="mt-2 text-slate-500">
                      Time window:{' '}
                      {new Date(m.trip.windowStart).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                      –
                      {new Date(m.trip.windowEnd).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}{' '}
                      · Seats available: {m.trip.seatsAvailable}
                    </p>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
