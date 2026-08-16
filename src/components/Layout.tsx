import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  Car,
  PlusCircle,
  List,
  User,
  LogOut,
  LayoutDashboard,
} from 'lucide-react'
import { getCurrentUser, logout } from '@/lib/store'
import clsx from 'clsx'

const nav = [
  { to: '/app', icon: LayoutDashboard, label: 'Home' },
  { to: '/app/post', icon: PlusCircle, label: 'Post trip' },
  { to: '/app/trips', icon: List, label: 'My trips' },
  { to: '/app/profile', icon: User, label: 'Profile' },
]

export default function Layout() {
  const user = getCurrentUser()
  const loc = useLocation()
  const navigate = useNavigate()

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-40 border-b border-slate-800 bg-slate-950/90 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
          <Link to="/app" className="flex items-center gap-2 font-display font-bold text-lg">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-signal-500 text-white">
              <Car className="h-4 w-4" />
            </span>
            <span className="hidden sm:inline">Campus Carpool</span>
          </Link>
          <nav className="flex items-center gap-1">
            {nav.map(({ to, icon: Icon, label }) => (
              <Link
                key={to}
                to={to}
                className={clsx(
                  'flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition',
                  loc.pathname === to || (to !== '/app' && loc.pathname.startsWith(to))
                    ? 'bg-slate-800 text-signal-400'
                    : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'
                )}
              >
                <Icon className="h-4 w-4" />
                <span className="hidden md:inline">{label}</span>
              </Link>
            ))}
            <button
              onClick={() => {
                logout()
                navigate('/')
              }}
              className="ml-1 flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm text-slate-500 hover:bg-slate-900 hover:text-slate-300"
              title="Log out"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </nav>
        </div>
      </header>
      <main className="flex-1 mx-auto w-full max-w-5xl px-4 py-6">
        <Outlet />
      </main>
      <footer className="border-t border-slate-800 py-4 text-center text-xs text-slate-600">
        Campus Carpool MVP · Free maps (OSM) · Demo data seeded for jury
      </footer>
    </div>
  )
}
