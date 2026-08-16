import { Routes, Route, Navigate } from 'react-router-dom'
import { useSyncExternalStore } from 'react'
import { subscribe, getState, getCurrentUser } from '@/lib/store'
import Layout from '@/components/Layout'
import Landing from '@/pages/Landing'
import Login from '@/pages/Login'
import Dashboard from '@/pages/Dashboard'
import PostTrip from '@/pages/PostTrip'
import Matches from '@/pages/Matches'
import TripDetail from '@/pages/TripDetail'
import Chat from '@/pages/Chat'
import ProfilePage from '@/pages/Profile'
import MyTrips from '@/pages/MyTrips'

function useStore() {
  return useSyncExternalStore(subscribe, getState, getState)
}

function Protected({ children }: { children: React.ReactNode }) {
  useStore()
  const user = getCurrentUser()
  if (!user) return <Navigate to="/login" replace />
  return <>{children}</>
}

export default function App() {
  useStore()
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/login" element={<Login />} />
      <Route
        element={
          <Protected>
            <Layout />
          </Protected>
        }
      >
        <Route path="/app" element={<Dashboard />} />
        <Route path="/app/post" element={<PostTrip />} />
        <Route path="/app/trips" element={<MyTrips />} />
        <Route path="/app/matches/:tripId" element={<Matches />} />
        <Route path="/app/trip/:tripId" element={<TripDetail />} />
        <Route path="/app/chat/:requestId" element={<Chat />} />
        <Route path="/app/profile" element={<ProfilePage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
