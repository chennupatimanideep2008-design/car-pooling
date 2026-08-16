import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import MapPicker from '@/components/MapPicker'
import { createTrip } from '@/lib/store'
import type { LatLng, Role } from '@/types'

export default function PostTrip() {
  const navigate = useNavigate()
  const [role, setRole] = useState<Role>('driver')
  const [origin, setOrigin] = useState<LatLng | null>(null)
  const [dest, setDest] = useState<LatLng | null>(null)
  const [originLabel, setOriginLabel] = useState('')
  const [destLabel, setDestLabel] = useState('')
  const [date, setDate] = useState('2026-08-17')
  const [startTime, setStartTime] = useState('08:30')
  const [endTime, setEndTime] = useState('09:00')
  const [seats, setSeats] = useState(2)
  const [error, setError] = useState('')

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    if (!origin || !dest) {
      setError('Pick origin and destination on the maps')
      return
    }
    if (!originLabel.trim() || !destLabel.trim()) {
      setError('Add short labels for origin and destination')
      return
    }
    const windowStart = `${date}T${startTime}:00`
    const windowEnd = `${date}T${endTime}:00`
    if (new Date(windowEnd) <= new Date(windowStart)) {
      setError('End of window must be after start')
      return
    }
    const trip = createTrip({
      role,
      origin,
      originLabel: originLabel.trim(),
      destination: dest,
      destinationLabel: destLabel.trim(),
      windowStart,
      windowEnd,
      seats: role === 'driver' ? seats : 1,
      days: 'one-off',
      date,
    })
    navigate(`/app/matches/${trip.id}`)
  }

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="font-display text-2xl font-bold mb-6">Post a trip</h1>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label className="label">I am a…</label>
          <div className="flex gap-2">
            {(['driver', 'rider'] as Role[]).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRole(r)}
                className={`flex-1 rounded-lg border py-3 text-sm font-semibold capitalize transition ${
                  role === r
                    ? 'border-signal-500 bg-signal-500/15 text-signal-400'
                    : 'border-slate-700 bg-slate-900 text-slate-400 hover:border-slate-600'
                }`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label">Origin label</label>
            <input
              className="input"
              placeholder="e.g. Northside Housing"
              value={originLabel}
              onChange={(e) => setOriginLabel(e.target.value)}
            />
          </div>
          <div>
            <label className="label">Destination label</label>
            <input
              className="input"
              placeholder="e.g. UC Berkeley Campus"
              value={destLabel}
              onChange={(e) => setDestLabel(e.target.value)}
            />
          </div>
        </div>

        <MapPicker
          label="Origin (click map)"
          value={origin}
          onChange={setOrigin}
          height="200px"
        />
        <MapPicker
          label="Destination (click map)"
          value={dest}
          onChange={setDest}
          height="200px"
        />

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="label">Date</label>
            <input
              type="date"
              className="input"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>
          <div>
            <label className="label">Window start</label>
            <input
              type="time"
              className="input"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
            />
          </div>
          <div>
            <label className="label">Window end</label>
            <input
              type="time"
              className="input"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
            />
          </div>
        </div>

        {role === 'driver' && (
          <div>
            <label className="label">Seats offered</label>
            <input
              type="number"
              min={1}
              max={6}
              className="input w-24"
              value={seats}
              onChange={(e) => setSeats(Number(e.target.value))}
            />
          </div>
        )}

        {error && <p className="text-sm text-red-400">{error}</p>}

        <button type="submit" className="btn-primary w-full py-3">
          Post trip & see matches
        </button>
      </form>
    </div>
  )
}
