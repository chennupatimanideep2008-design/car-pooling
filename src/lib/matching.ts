import type { Trip, Profile, MatchCandidate, MatchScoreBreakdown } from '@/types';
import {
  haversine,
  bearing,
  bearingDiff,
  suggestPickup,
  toCell,
} from './geo';

const MAX_ORIGIN_DIST_M = 2500; // walkable
const MAX_DEST_DIST_M = 2000;
const NEIGHBOR_CELL_DELTA = 0.03; // ~3 cells radius

function parseWindow(iso: string): number {
  return new Date(iso).getTime();
}

function timeOverlapMinutes(
  aStart: string,
  aEnd: string,
  bStart: string,
  bEnd: string
): number {
  const start = Math.max(parseWindow(aStart), parseWindow(bStart));
  const end = Math.min(parseWindow(aEnd), parseWindow(bEnd));
  return Math.max(0, (end - start) / 60000);
}

function cellsNearby(cell: string, delta = NEIGHBOR_CELL_DELTA): string[] {
  const [latS, lngS] = cell.split('_').map(Number);
  const cells: string[] = [];
  for (let dlat = -delta; dlat <= delta; dlat += 0.01) {
    for (let dlng = -delta; dlng <= delta; dlng += 0.01) {
      cells.push(`${(latS + dlat).toFixed(2)}_${(lngS + dlng).toFixed(2)}`);
    }
  }
  return cells;
}

export function scoreMatch(
  myTrip: Trip,
  candidate: Trip,
  candidateProfile: Profile
): MatchCandidate | null {
  // opposite role
  if (myTrip.role === candidate.role) return null;
  if (candidate.seatsAvailable <= 0) return null;
  if (myTrip.date !== candidate.date) return null;

  const overlap = timeOverlapMinutes(
    myTrip.windowStart,
    myTrip.windowEnd,
    candidate.windowStart,
    candidate.windowEnd
  );
  if (overlap < 5) return null; // at least 5 min overlap

  // Determine who is driver / rider
  const isMeDriver = myTrip.role === 'driver';
  const driverTrip = isMeDriver ? myTrip : candidate;
  const riderTrip = isMeDriver ? candidate : myTrip;

  const originDist = haversine(riderTrip.origin, driverTrip.origin);
  const destDist = haversine(riderTrip.destination, driverTrip.destination);

  if (originDist > MAX_ORIGIN_DIST_M * 1.5 || destDist > MAX_DEST_DIST_M * 1.5) {
    return null;
  }

  const driverBearing = bearing(driverTrip.origin, driverTrip.destination);
  const riderBearing = bearing(riderTrip.origin, riderTrip.destination);
  const dirDiff = bearingDiff(driverBearing, riderBearing);
  if (dirDiff > 90) return null; // heading too different

  // Scores 0-100 components
  // Origin proximity: closer = better (inverse of distance, capped)
  const originScore = Math.max(
    0,
    40 * (1 - originDist / MAX_ORIGIN_DIST_M)
  );
  const destScore = Math.max(0, 30 * (1 - destDist / MAX_DEST_DIST_M));
  const timeScore = Math.min(20, (overlap / 60) * 20); // up to 20 for 60+ min
  const dirScore = Math.max(0, 10 * (1 - dirDiff / 90));
  const ratingBonus = Math.min(5, (candidateProfile.rating - 3) * 2.5);
  const verifiedBonus = candidateProfile.verified ? 3 : 0;

  const total = Math.round(
    Math.min(
      100,
      originScore + destScore + timeScore + dirScore + ratingBonus + verifiedBonus
    )
  );

  const breakdown: MatchScoreBreakdown = {
    originProximity: Math.round(originScore),
    destinationProximity: Math.round(destScore),
    timeOverlap: Math.round(timeScore),
    directionalSimilarity: Math.round(dirScore),
    ratingBonus: Math.round(ratingBonus),
    verifiedBonus,
    total,
  };

  const pickup = suggestPickup(
    driverTrip.origin,
    driverTrip.destination,
    riderTrip.origin
  );
  const walkToPickup = haversine(riderTrip.origin, pickup);
  // rough detour: extra distance driver travels via pickup
  const direct = haversine(driverTrip.origin, driverTrip.destination);
  const via =
    haversine(driverTrip.origin, pickup) +
    haversine(pickup, driverTrip.destination);
  const detour = Math.max(0, via - direct);

  return {
    trip: candidate,
    profile: candidateProfile,
    score: total,
    breakdown,
    detourMeters: Math.round(detour),
    walkToPickupMeters: Math.round(walkToPickup),
    timeOverlapMinutes: Math.round(overlap),
  };
}

export function findMatches(
  myTrip: Trip,
  allTrips: Trip[],
  profiles: Map<string, Profile>,
  limit = 20
): MatchCandidate[] {
  const originCells = new Set(cellsNearby(myTrip.originCell));
  const destCells = new Set(cellsNearby(myTrip.destinationCell));

  const candidates: MatchCandidate[] = [];

  for (const t of allTrips) {
    if (t.id === myTrip.id || t.userId === myTrip.userId) continue;
    if (t.status !== 'open') continue;
    // cheap prefilter
    if (!originCells.has(t.originCell) && !destCells.has(t.destinationCell)) {
      // still allow if close enough later, but skip most
      continue;
    }
    const profile = profiles.get(t.userId);
    if (!profile) continue;
    const scored = scoreMatch(myTrip, t, profile);
    if (scored && scored.score >= 25) {
      candidates.push(scored);
    }
  }

  candidates.sort((a, b) => b.score - a.score);
  return candidates.slice(0, limit);
}

export { toCell };
