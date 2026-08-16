import type {
  Profile,
  Trip,
  MatchRequest,
  Message,
  Rating,
  RequestStatus,
} from '@/types';
import {
  SEED_PROFILES,
  SEED_TRIPS,
  SEED_REQUESTS,
  SEED_MESSAGES,
} from '@/data/seed';
import { toCell, fuzzLocation } from './geo';

const STORAGE_KEY = 'campus-carpool-v1';

interface AppState {
  currentUserId: string | null;
  profiles: Profile[];
  trips: Trip[];
  requests: MatchRequest[];
  messages: Message[];
  ratings: Rating[];
}

function load(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AppState;
      // ensure seed profiles/trips exist if empty
      if (!parsed.profiles?.length) {
        return defaultState();
      }
      return parsed;
    }
  } catch {
    /* ignore */
  }
  return defaultState();
}

function defaultState(): AppState {
  return {
    currentUserId: 'demo',
    profiles: structuredClone(SEED_PROFILES),
    trips: structuredClone(SEED_TRIPS),
    requests: structuredClone(SEED_REQUESTS),
    messages: structuredClone(SEED_MESSAGES),
    ratings: [],
  };
}

let state = load();
const listeners = new Set<() => void>();

function persist() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  listeners.forEach((l) => l());
}

export function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getState() {
  return state;
}

export function getCurrentUser(): Profile | null {
  if (!state.currentUserId) return null;
  return state.profiles.find((p) => p.id === state.currentUserId) ?? null;
}

export function loginAsDemo() {
  state.currentUserId = 'demo';
  persist();
}

export function signup(data: {
  email: string;
  name: string;
  phone?: string;
}): Profile {
  const domain = data.email.split('@')[1]?.toLowerCase() ?? '';
  const id = 'u' + Date.now();
  const profile: Profile = {
    id,
    email: data.email,
    name: data.name,
    phone: data.phone,
    photoUrl: `https://api.dicebear.com/9.x/avataaars/svg?seed=${encodeURIComponent(data.name)}`,
    collegeDomain: domain,
    verified: true, // demo auto-verify
    rating: 5,
    completedTrips: 0,
    createdAt: new Date().toISOString(),
  };
  state.profiles.push(profile);
  state.currentUserId = id;
  persist();
  return profile;
}

export function logout() {
  state.currentUserId = null;
  persist();
}

export function createTrip(
  input: Omit<
    Trip,
    | 'id'
    | 'userId'
    | 'originCell'
    | 'destinationCell'
    | 'seatsAvailable'
    | 'status'
    | 'createdAt'
    | 'originFuzzed'
  >
): Trip {
  const user = getCurrentUser();
  if (!user) throw new Error('Not authenticated');
  const trip: Trip = {
    ...input,
    id: 't' + Date.now(),
    userId: user.id,
    originCell: toCell(input.origin),
    destinationCell: toCell(input.destination),
    seatsAvailable: input.seats,
    status: 'open',
    createdAt: new Date().toISOString(),
    originFuzzed:
      input.role === 'rider' ? fuzzLocation(input.origin) : undefined,
  };
  state.trips.unshift(trip);
  persist();
  return trip;
}

export function cancelTrip(tripId: string) {
  const t = state.trips.find((x) => x.id === tripId);
  if (t && t.userId === state.currentUserId) {
    t.status = 'cancelled';
    persist();
  }
}

export function getMyTrips(): Trip[] {
  return state.trips.filter((t) => t.userId === state.currentUserId);
}

export function getOpenTrips(): Trip[] {
  return state.trips.filter((t) => t.status === 'open');
}

export function getProfilesMap(): Map<string, Profile> {
  return new Map(state.profiles.map((p) => [p.id, p]));
}

export function createRequest(
  riderTripId: string,
  driverTripId: string
): MatchRequest {
  const riderTrip = state.trips.find((t) => t.id === riderTripId)!;
  const driverTrip = state.trips.find((t) => t.id === driverTripId)!;
  const req: MatchRequest = {
    id: 'r' + Date.now(),
    riderTripId,
    driverTripId,
    riderId: riderTrip.userId,
    driverId: driverTrip.userId,
    status: 'pending',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  state.requests.push(req);
  persist();
  return req;
}

export function respondToRequest(
  requestId: string,
  accept: boolean,
  pickup?: { lat: number; lng: number }
) {
  const req = state.requests.find((r) => r.id === requestId);
  if (!req) return;
  req.status = accept ? 'accepted' : 'declined';
  req.updatedAt = new Date().toISOString();
  if (accept) {
    if (pickup) req.confirmedPickup = pickup;
    // decrement seats
    const driverTrip = state.trips.find((t) => t.id === req.driverTripId);
    if (driverTrip && driverTrip.seatsAvailable > 0) {
      driverTrip.seatsAvailable -= 1;
      if (driverTrip.seatsAvailable === 0) driverTrip.status = 'matched';
    }
    const riderTrip = state.trips.find((t) => t.id === req.riderTripId);
    if (riderTrip) riderTrip.status = 'matched';
  }
  persist();
}

export function getRequestsForUser(userId: string): MatchRequest[] {
  return state.requests.filter(
    (r) => r.riderId === userId || r.driverId === userId
  );
}

export function sendMessage(matchRequestId: string, body: string): Message {
  const user = getCurrentUser();
  if (!user) throw new Error('Not authenticated');
  const msg: Message = {
    id: 'm' + Date.now(),
    matchRequestId,
    senderId: user.id,
    body,
    createdAt: new Date().toISOString(),
  };
  state.messages.push(msg);
  persist();
  return msg;
}

export function getMessages(matchRequestId: string): Message[] {
  return state.messages
    .filter((m) => m.matchRequestId === matchRequestId)
    .sort(
      (a, b) =>
        new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    );
}

export function submitRating(
  toUserId: string,
  tripId: string,
  stars: number,
  comment?: string
) {
  const user = getCurrentUser();
  if (!user) return;
  state.ratings.push({
    id: 'rt' + Date.now(),
    fromUserId: user.id,
    toUserId,
    tripId,
    stars,
    comment,
    createdAt: new Date().toISOString(),
  });
  // update aggregate
  const target = state.profiles.find((p) => p.id === toUserId);
  if (target) {
    const userRatings = state.ratings.filter((r) => r.toUserId === toUserId);
    target.rating =
      userRatings.reduce((s, r) => s + r.stars, 0) / userRatings.length;
    target.completedTrips += 1;
  }
  persist();
}

export function resetDemoData() {
  state = defaultState();
  persist();
}
