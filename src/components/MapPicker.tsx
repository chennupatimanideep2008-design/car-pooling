import { useEffect, useState } from 'react'
import { MapContainer, TileLayer, Marker, useMapEvents, useMap } from 'react-leaflet'
import L from 'leaflet'
import type { LatLng } from '@/types'

// Fix default marker icons via CDN (avoids Vite asset path issues)
const DefaultIcon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
})
L.Marker.prototype.options.icon = DefaultIcon

const defaultCenter: LatLng = { lat: 37.8719, lng: -122.2585 }

function ClickHandler({
  onPick,
}: {
  onPick: (p: LatLng) => void
}) {
  useMapEvents({
    click(e) {
      onPick({ lat: e.latlng.lat, lng: e.latlng.lng })
    },
  })
  return null
}

function Recenter({ center }: { center: LatLng }) {
  const map = useMap()
  useEffect(() => {
    map.setView([center.lat, center.lng], map.getZoom())
  }, [center.lat, center.lng, map])
  return null
}

interface Props {
  value?: LatLng | null
  onChange: (p: LatLng) => void
  height?: string
  label?: string
}

export default function MapPicker({
  value,
  onChange,
  height = '220px',
  label,
}: Props) {
  const [center] = useState(value ?? defaultCenter)

  return (
    <div>
      {label && <div className="label mb-2">{label}</div>}
      <div
        className="overflow-hidden rounded-xl border border-slate-700"
        style={{ height }}
      >
        <MapContainer
          center={[center.lat, center.lng]}
          zoom={14}
          style={{ height: '100%', width: '100%' }}
          scrollWheelZoom={true}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          <ClickHandler onPick={onChange} />
          {value && (
            <>
              <Marker position={[value.lat, value.lng]} />
              <Recenter center={value} />
            </>
          )}
        </MapContainer>
      </div>
      <p className="mt-1.5 text-xs text-slate-500">
        Click the map to set the point
        {value && (
          <span className="ml-2 text-slate-400">
            ({value.lat.toFixed(5)}, {value.lng.toFixed(5)})
          </span>
        )}
      </p>
    </div>
  )
}
