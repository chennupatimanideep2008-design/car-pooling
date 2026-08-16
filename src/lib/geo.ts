import type { LatLng } from '@/types';

const R = 6371000; // Earth radius meters

export function haversine(a: LatLng, b: LatLng): number {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

/** Coarse grid cell ~1.1 km at equator (2 decimal places ≈ 1.1km) */
export function toCell(p: LatLng): string {
  return `${p.lat.toFixed(2)}_${p.lng.toFixed(2)}`;
}

/** Fuzz location by ~200m for privacy */
export function fuzzLocation(p: LatLng, meters = 200): LatLng {
  const dLat = (meters / R) * (180 / Math.PI);
  const dLng = dLat / Math.cos((p.lat * Math.PI) / 180);
  const angle = Math.random() * 2 * Math.PI;
  return {
    lat: p.lat + dLat * Math.cos(angle) * (0.5 + Math.random() * 0.5),
    lng: p.lng + dLng * Math.sin(angle) * (0.5 + Math.random() * 0.5),
  };
}

export function bearing(a: LatLng, b: LatLng): number {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const toDeg = (r: number) => (r * 180) / Math.PI;
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const y = Math.sin(dLng) * Math.cos(lat2);
  const x =
    Math.cos(lat1) * Math.sin(lat2) -
    Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLng);
  return (toDeg(Math.atan2(y, x)) + 360) % 360;
}

/** Angular difference in bearings (0-180) */
export function bearingDiff(b1: number, b2: number): number {
  const d = Math.abs(b1 - b2) % 360;
  return d > 180 ? 360 - d : d;
}

/** Suggested pickup: point on driver corridor nearest to rider origin (simple midpoint bias) */
export function suggestPickup(
  driverOrigin: LatLng,
  driverDest: LatLng,
  riderOrigin: LatLng
): LatLng {
  // Project rider origin onto the line segment driverOrigin -> driverDest (approx)
  const dx = driverDest.lng - driverOrigin.lng;
  const dy = driverDest.lat - driverOrigin.lat;
  const len2 = dx * dx + dy * dy || 1e-9;
  const t = Math.max(
    0,
    Math.min(
      1,
      ((riderOrigin.lng - driverOrigin.lng) * dx +
        (riderOrigin.lat - driverOrigin.lat) * dy) /
        len2
    )
  );
  // Bias slightly toward rider if far
  const bias = 0.15;
  const t2 = Math.min(1, Math.max(0, t * (1 - bias) + bias * 0.3));
  return {
    lat: driverOrigin.lat + (driverDest.lat - driverOrigin.lat) * t2,
    lng: driverOrigin.lng + (driverDest.lng - driverOrigin.lng) * t2,
  };
}

export function formatDistance(meters: number): string {
  if (meters < 1000) return `${Math.round(meters)} m`;
  return `${(meters / 1000).toFixed(1)} km`;
}
