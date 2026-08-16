import { useParams, Link } from 'react-router-dom'
import { useState, useEffect, useRef } from 'react'
import {
  getState,
  getCurrentUser,
  getMessages,
  sendMessage,
  subscribe,
} from '@/lib/store'
import { MapContainer, TileLayer, Marker, Circle } from 'react-leaflet'
import L from 'leaflet'
import { Send } from 'lucide-react'

export default function Chat() {
  const { requestId } = useParams()
  const user = getCurrentUser()!
  const [, setTick] = useState(0)
  useEffect(() => subscribe(() => setTick((t) => t + 1)), [])

  const state = getState()
  const req = state.requests.find((r) => r.id === requestId)
  const messages = requestId ? getMessages(requestId) : []
  const [body, setBody] = useState('')
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages.length])

  if (!req || (req.riderId !== user.id && req.driverId !== user.id)) {
    return (
      <div className="card p-8 text-center">
        <p className="text-slate-400">Chat not found or not confirmed.</p>
        <Link to="/app/trips" className="btn-primary mt-4 inline-flex">
          My trips
        </Link>
      </div>
    )
  }

  if (req.status !== 'accepted') {
    return (
      <div className="card p-8 text-center text-slate-400">
        Chat unlocks after the driver accepts the request.
        <Link to="/app/trips" className="btn-primary mt-4 inline-flex">
          Back
        </Link>
      </div>
    )
  }

  const otherId = req.riderId === user.id ? req.driverId : req.riderId
  const other = state.profiles.find((p) => p.id === otherId)!
  const pickup = req.confirmedPickup

  function handleSend(e: React.FormEvent) {
    e.preventDefault()
    if (!body.trim() || !requestId) return
    sendMessage(requestId, body.trim())
    setBody('')
  }

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)] max-w-2xl mx-auto">
      <div className="flex items-center gap-3 mb-4">
        <Link to="/app/trips" className="text-slate-500 hover:text-signal-400 text-sm">
          ←
        </Link>
        <img src={other.photoUrl} alt="" className="h-9 w-9 rounded-full" />
        <div>
          <p className="font-semibold">{other.name}</p>
          <p className="text-xs text-slate-500">{other.phone}</p>
        </div>
      </div>

      {pickup && (
        <div className="card mb-4 overflow-hidden" style={{ height: 160 }}>
          <MapContainer
            center={[pickup.lat, pickup.lng]}
            zoom={15}
            style={{ height: '100%', width: '100%' }}
            scrollWheelZoom={false}
          >
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
            <Marker position={[pickup.lat, pickup.lng]} />
            <Circle
              center={[pickup.lat, pickup.lng]}
              radius={80}
              pathOptions={{ color: '#f97316', fillOpacity: 0.15 }}
            />
          </MapContainer>
          <p className="text-[10px] text-center text-slate-500 py-1 bg-slate-900">
            Confirmed pickup point
          </p>
        </div>
      )}

      <div className="flex-1 overflow-y-auto space-y-3 card p-4 mb-3">
        {messages.length === 0 && (
          <p className="text-center text-sm text-slate-500 py-8">
            Say hi and confirm the exact spot.
          </p>
        )}
        {messages.map((m) => {
          const mine = m.senderId === user.id
          return (
            <div
              key={m.id}
              className={`flex ${mine ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[80%] rounded-2xl px-3.5 py-2 text-sm ${
                  mine
                    ? 'bg-signal-500 text-white rounded-br-md'
                    : 'bg-slate-800 text-slate-100 rounded-bl-md'
                }`}
              >
                {m.body}
                <div
                  className={`text-[10px] mt-1 ${
                    mine ? 'text-signal-100/70' : 'text-slate-500'
                  }`}
                >
                  {new Date(m.createdAt).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </div>
              </div>
            </div>
          )
        })}
        <div ref={bottomRef} />
      </div>

      <form onSubmit={handleSend} className="flex gap-2">
        <input
          className="input flex-1"
          placeholder="Message…"
          value={body}
          onChange={(e) => setBody(e.target.value)}
        />
        <button type="submit" className="btn-primary px-4" disabled={!body.trim()}>
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  )
}
