import type { Profile, Trip, MatchRequest, Message } from '@/types';
import { toCell, fuzzLocation } from '@/lib/geo';

// Approx Berkeley / Bay Area campus-ish coords for demo
const CAMPUS = { lat: 37.8719, lng: -122.2585 }; // UC Berkeley
const DOWNTOWN = { lat: 37.8715, lng: -122.2730 };
const NORTHSIDE = { lat: 37.8800, lng: -122.2600 };
const SOUTHSIDE = { lat: 37.8620, lng: -122.2550 };
const BART = { lat: 37.8700, lng: -122.2680 };
const HOUSING_A = { lat: 37.8755, lng: -122.2520 };
const HOUSING_B = { lat: 37.8680, lng: -122.2480 };
const LAB = { lat: 37.8735, lng: -122.2650 };

function makeTrip(
  id: string,
  userId: string,
  role: 'driver' | 'rider',
  origin: { lat: number; lng: number },
  originLabel: string,
  dest: { lat: number; lng: number },
  destLabel: string,
  windowStart: string,
  windowEnd: string,
  seats: number,
  date = '2026-08-17'
): Trip {
  return {
    id,
    userId,
    role,
    origin,
    originLabel,
    destination: dest,
    destinationLabel: destLabel,
    originCell: toCell(origin),
    destinationCell: toCell(dest),
    windowStart,
    windowEnd,
    seats,
    seatsAvailable: seats,
    days: 'one-off',
    date,
    status: 'open',
    createdAt: new Date().toISOString(),
    originFuzzed: role === 'rider' ? fuzzLocation(origin) : undefined,
  };
}

export const SEED_PROFILES: Profile[] = [
  {
    id: 'u1',
    email: 'alex.chen@berkeley.edu',
    name: 'Alex Chen',
    phone: '+1-555-0101',
    photoUrl: 'https://api.dicebear.com/9.x/avataaars/svg?seed=Alex',
    collegeDomain: 'berkeley.edu',
    verified: true,
    rating: 4.8,
    completedTrips: 24,
    createdAt: '2026-01-10T00:00:00Z',
  },
  {
    id: 'u2',
    email: 'jordan.lee@berkeley.edu',
    name: 'Jordan Lee',
    phone: '+1-555-0102',
    photoUrl: 'https://api.dicebear.com/9.x/avataaars/svg?seed=Jordan',
    collegeDomain: 'berkeley.edu',
    verified: true,
    rating: 4.6,
    completedTrips: 12,
    createdAt: '2026-02-15T00:00:00Z',
  },
  {
    id: 'u3',
    email: 'sam.patel@berkeley.edu',
    name: 'Sam Patel',
    phone: '+1-555-0103',
    photoUrl: 'https://api.dicebear.com/9.x/avataaars/svg?seed=Sam',
    collegeDomain: 'berkeley.edu',
    verified: true,
    rating: 4.9,
    completedTrips: 41,
    createdAt: '2025-11-01T00:00:00Z',
  },
  {
    id: 'u4',
    email: 'taylor.kim@berkeley.edu',
    name: 'Taylor Kim',
    phone: '+1-555-0104',
    photoUrl: 'https://api.dicebear.com/9.x/avataaars/svg?seed=Taylor',
    collegeDomain: 'berkeley.edu',
    verified: false,
    rating: 4.2,
    completedTrips: 3,
    createdAt: '2026-07-20T00:00:00Z',
  },
  {
    id: 'u5',
    email: 'morgan.rivera@berkeley.edu',
    name: 'Morgan Rivera',
    phone: '+1-555-0105',
    photoUrl: 'https://api.dicebear.com/9.x/avataaars/svg?seed=Morgan',
    collegeDomain: 'berkeley.edu',
    verified: true,
    rating: 4.7,
    completedTrips: 18,
    createdAt: '2026-03-05T00:00:00Z',
  },
  {
    id: 'u6',
    email: 'casey.wong@berkeley.edu',
    name: 'Casey Wong',
    phone: '+1-555-0106',
    photoUrl: 'https://api.dicebear.com/9.x/avataaars/svg?seed=Casey',
    collegeDomain: 'berkeley.edu',
    verified: true,
    rating: 4.5,
    completedTrips: 9,
    createdAt: '2026-04-12T00:00:00Z',
  },
  {
    id: 'demo',
    email: 'you@berkeley.edu',
    name: 'You (Demo)',
    phone: '+1-555-9999',
    photoUrl: 'https://api.dicebear.com/9.x/avataaars/svg?seed=Demo',
    collegeDomain: 'berkeley.edu',
    verified: true,
    rating: 5.0,
    completedTrips: 0,
    createdAt: new Date().toISOString(),
  },
];

export const SEED_TRIPS: Trip[] = [
  // Drivers heading to campus morning
  makeTrip(
    't1',
    'u1',
    'driver',
    HOUSING_A,
    'Northside Housing',
    CAMPUS,
    'UC Berkeley Campus',
    '2026-08-17T08:15:00',
    '2026-08-17T08:45:00',
    3
  ),
  makeTrip(
    't2',
    'u3',
    'driver',
    DOWNTOWN,
    'Downtown Berkeley',
    CAMPUS,
    'UC Berkeley Campus',
    '2026-08-17T08:20:00',
    '2026-08-17T08:50:00',
    2
  ),
  makeTrip(
    't3',
    'u5',
    'driver',
    BART,
    'Downtown BART',
    LAB,
    'Labs / Research',
    '2026-08-17T08:30:00',
    '2026-08-17T09:00:00',
    1
  ),
  // Riders needing rides
  makeTrip(
    't4',
    'u2',
    'rider',
    HOUSING_B,
    'Southside Apts',
    CAMPUS,
    'UC Berkeley Campus',
    '2026-08-17T08:25:00',
    '2026-08-17T08:55:00',
    1
  ),
  makeTrip(
    't5',
    'u4',
    'rider',
    NORTHSIDE,
    'North Berkeley',
    CAMPUS,
    'UC Berkeley Campus',
    '2026-08-17T08:10:00',
    '2026-08-17T08:40:00',
    1
  ),
  makeTrip(
    't6',
    'u6',
    'rider',
    SOUTHSIDE,
    'Telegraph Ave',
    LAB,
    'Labs / Research',
    '2026-08-17T08:35:00',
    '2026-08-17T09:05:00',
    1
  ),
  // Afternoon return trips
  makeTrip(
    't7',
    'u1',
    'driver',
    CAMPUS,
    'UC Berkeley Campus',
    HOUSING_A,
    'Northside Housing',
    '2026-08-17T17:00:00',
    '2026-08-17T17:30:00',
    3
  ),
  makeTrip(
    't8',
    'u2',
    'rider',
    CAMPUS,
    'UC Berkeley Campus',
    HOUSING_B,
    'Southside Apts',
    '2026-08-17T16:45:00',
    '2026-08-17T17:15:00',
    1
  ),
];

export const SEED_REQUESTS: MatchRequest[] = [];
export const SEED_MESSAGES: Message[] = [];

export const ALLOWED_DOMAINS = [
  'berkeley.edu',
  'stanford.edu',
  'mit.edu',
  'harvard.edu',
  'ucla.edu',
  'umich.edu',
  'college.edu', // for testing
];
