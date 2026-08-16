import { useParams, Link } from 'react-router-dom'
import { getState, getCurrentUser } from '@/lib/store'

export default function TripDetail() {
  const { tripId } = useParams()
  const user = getCurrentUser()
  const trip = getState().trips.find((t) => t.id === tripId)

  if (!trip) {
    return (
      <div className="card p-8 text-center text-slate-400">
        Trip not found
        <Link to="/app" className="btn-primary mt-4 inline-flex">
          Home
        </Link>
      </div>
    )
  }

  return (
    <div className="card p-6 max-w-lg mx-auto">
      <h1 className="font-display text-xl font-bold mb-4">Trip detail</h1>
      <dl className="space-y-2 text-sm">
        <div className="flex justify-between">
          <dt className="text-slate-500">Role</dt>
          <dd className="capitalize">{trip.role}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-slate-500">From</dt>
          <dd>{trip.originLabel}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-slate-500">To</dt>
          <dd>{trip.destinationLabel}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-slate-500">Window</dt>
          <dd>
            {new Date(trip.windowStart).toLocaleString()} –{' '}
            {new Date(trip.windowEnd).toLocaleTimeString()}
          </dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-slate-500">Status</dt>
          <dd className="capitalize">{trip.status}</dd>
        </div>
      </dl>
      {user?.id === trip.userId && trip.status === 'open' && (
        <Link
          to={`/app/matches/${trip.id}`}
          className="btn-primary mt-6 w-full"
        >
          View matches
        </Link>
      )}
    </div>
  )
}
