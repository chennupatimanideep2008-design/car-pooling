import { Link } from 'react-router-dom'
import { PlusCircle, List, Zap, MapPin } from 'lucide-react'
import { getCurrentUser, getMyTrips, getOpenTrips, getState } from '@/lib/store'
import { findMatches } from '@/lib/matching'
import ScoreBadge from '@/components/ScoreBadge'
import StarRating from '@/components/StarRating'

export default function Dashboard() {
  const user = getCurrentUser()!
  const myTrips = getMyTrips().filter((t) => t.status === 'open')
  const openCount = getOpenTrips().length
  const profiles = getState().profiles
  const profilesMap = new Map(profiles.map((p) => [p.id, p]))

  // Quick peek at best matches for first open trip
  let topMatches: ReturnType<typeof findMatches> = []
  if (myTrips[0]) {
    topMatches = findMatches(myTrips[0], getOpenTrips(), profilesMap, 3)
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold text-white">
          Hey, {user.name.split(' ')[0]}
        </h1>
        <p className="text-slate-400 mt-1">
          {openCount} open trips on campus right now · You have {myTrips.length} active
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Link
          to="/app/post"
          className="card p-5 hover:border-signal-500/50 transition group"
        >
          <PlusCircle className="h-8 w-8 text-signal-400 mb-3 group-hover:scale-110 transition" />
          <h2 className="font-semibold">Post a trip</h2>
          <p className="text-sm text-slate-400 mt-1">
            Offer seats or need a ride
          </p>
        </Link>
        <Link
          to="/app/trips"
          className="card p-5 hover:border-signal-500/50 transition group"
        >
          <List className="h-8 w-8 text-signal-400 mb-3 group-hover:scale-110 transition" />
          <h2 className="font-semibold">My trips</h2>
          <p className="text-sm text-slate-400 mt-1">
            Upcoming, pending, past
          </p>
        </Link>
        <div className="card p-5">
          <Zap className="h-8 w-8 text-signal-400 mb-3" />
          <h2 className="font-semibold">Matching</h2>
          <p className="text-sm text-slate-400 mt-1">
            Sub-second scoring · free OSM
          </p>
        </div>
      </div>

      {myTrips.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-lg font-semibold">Your open trips</h2>
            <Link to="/app/trips" className="text-sm text-signal-400 hover:underline">
              View all
            </Link>
          </div>
          <div className="space-y-3">
            {myTrips.slice(0, 3).map((t) => (
              <Link
                key={t.id}
                to={`/app/matches/${t.id}`}
                className="card flex items-center gap-4 p-4 hover:border-signal-500/40 transition"
              >
                <div
                  className={`rounded-lg px-2.5 py-1 text-xs font-bold uppercase ${
                    t.role === 'driver'
                      ? 'bg-emerald-500/20 text-emerald-400'
                      : 'bg-sky-500/20 text-sky-400'
                  }`}
                >
                  {t.role}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 text-sm font-medium truncate">
                    <MapPin className="h-3.5 w-3.5 text-slate-500 shrink-0" />
                    {t.originLabel} → {t.destinationLabel}
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {new Date(t.windowStart).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                    –{' '}
                    {new Date(t.windowEnd).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}{' '}
                    · {t.seatsAvailable} seat{t.seatsAvailable !== 1 ? 's' : ''} left
                  </p>
                </div>
                <span className="text-xs text-signal-400 font-medium">
                  Find matches →
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {topMatches.length > 0 && (
        <section>
          <h2 className="font-display text-lg font-semibold mb-4">
            Top matches for your trip
          </h2>
          <div className="space-y-3">
            {topMatches.map((m) => (
              <div key={m.trip.id} className="card p-4 flex items-center gap-4">
                <img
                  src={m.profile.photoUrl}
                  alt=""
                  className="h-10 w-10 rounded-full bg-slate-800"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{m.profile.name}</span>
                    {m.profile.verified && (
                      <span className="text-[10px] uppercase tracking-wide text-signal-400 border border-signal-500/40 rounded px-1">
                        verified
                      </span>
                    )}
                    <ScoreBadge score={m.score} />
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {m.trip.originLabel} → {m.trip.destinationLabel} · walk{' '}
                    {Math.round(m.walkToPickupMeters)} m · overlap{' '}
                    {m.timeOverlapMinutes} min
                  </p>
                  <StarRating value={m.profile.rating} readonly size={12} />
                </div>
              </div>
            ))}
          </div>
          {myTrips[0] && (
            <Link
              to={`/app/matches/${myTrips[0].id}`}
              className="btn-primary mt-4 inline-flex"
            >
              See all matches
            </Link>
          )}
        </section>
      )}

      {myTrips.length === 0 && (
        <div className="card p-8 text-center">
          <p className="text-slate-400 mb-4">
            No open trips yet. Post one to start matching.
          </p>
          <Link to="/app/post" className="btn-primary">
            Post your first trip
          </Link>
        </div>
      )}
    </div>
  )
}
