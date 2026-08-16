export type Role = 'driver' | 'rider';

export type TripStatus = 'open' | 'matched' | 'completed' | 'cancelled';

export type RequestStatus = 'pending' | 'accepted' | 'declined' | 'cancelled';

export interface Profile {
  id: string;
  email: string;
  name: string;
  phone?: string; // hidden until match confirmed
  photoUrl?: string;
  collegeDomain: string;
  verified: boolean;
  rating: number; // 1-5 average
  completedTrips: number;
  createdAt: string;
}

export interface LatLng {
  lat: number;
  lng: number;
}

export interface Trip {
  id: string;
  userId: string;
  role: Role;
  origin: LatLng;
  originLabel: string;
  destination: LatLng;
  destinationLabel: string;
  // coarse grid for prefilter (approx 1km cells)
  originCell: string;
  destinationCell: string;
  windowStart: string; // ISO
  windowEnd: string;
  seats: number; // offered or needed
  seatsAvailable: number;
  days: 'one-off' | 'weekdays';
  date: string; // YYYY-MM-DD for one-off
  status: TripStatus;
  createdAt: string;
  // privacy: exact origin fuzzed in public view for riders
  originFuzzed?: LatLng;
}

export interface MatchScoreBreakdown {
  originProximity: number;
  destinationProximity: number;
  timeOverlap: number;
  directionalSimilarity: number;
  ratingBonus: number;
  verifiedBonus: number;
  total: number;
}

export interface MatchCandidate {
  trip: Trip;
  profile: Profile;
  score: number;
  breakdown: MatchScoreBreakdown;
  detourMeters: number;
  walkToPickupMeters: number;
  timeOverlapMinutes: number;
}

export interface MatchRequest {
  id: string;
  riderTripId: string;
  driverTripId: string;
  riderId: string;
  driverId: string;
  status: RequestStatus;
  suggestedPickup?: LatLng;
  confirmedPickup?: LatLng;
  createdAt: string;
  updatedAt: string;
}

export interface Message {
  id: string;
  matchRequestId: string;
  senderId: string;
  body: string;
  createdAt: string;
}

export interface Rating {
  id: string;
  fromUserId: string;
  toUserId: string;
  tripId: string;
  stars: number;
  comment?: string;
  createdAt: string;
}

export interface Report {
  id: string;
  reporterId: string;
  reportedUserId: string;
  reason: string;
  createdAt: string;
}
