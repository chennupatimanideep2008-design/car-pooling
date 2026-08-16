import { Link } from 'react-router-dom'
import { Car, MapPin, MessageCircle, Shield, Zap } from 'lucide-react'

export default function Landing() {
  return (
    <div className="min-h-screen bg-slate-950">
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-signal-500/20 via-slate-950 to-slate-950" />
        <header className="relative z-10 mx-auto flex max-w-5xl items-center justify-between px-4 py-6">
          <div className="flex items-center gap-2 font-display text-xl font-bold">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-signal-500 text-white shadow-lg shadow-signal-500/30">
              <Car className="h-5 w-5" />
            </span>
            Campus Carpool
          </div>
          <Link to="/login" className="btn-primary">
            Get started
          </Link>
        </header>

        <section className="relative z-10 mx-auto max-w-5xl px-4 pb-20 pt-12 text-center">
          <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-signal-500/30 bg-signal-500/10 px-3 py-1 text-xs font-medium text-signal-400">
            <Zap className="h-3.5 w-3.5" /> Real-time matching · Free maps
          </p>
          <h1 className="font-display text-4xl font-bold tracking-tight text-white sm:text-5xl md:text-6xl">
            Share the ride.
            <br />
            <span className="text-signal-400">Skip the parking lottery.</span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-400">
            Post a trip as a driver or rider, get ranked matches in seconds,
            confirm a pickup point, and chat — all with campus-only accounts and
            OpenStreetMap.
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Link to="/login" className="btn-primary text-base px-6 py-3">
              Sign up with college email
            </Link>
            <a href="#how" className="btn-secondary text-base px-6 py-3">
              How it works
            </a>
          </div>
        </section>
      </div>

      <section id="how" className="mx-auto max-w-5xl px-4 py-16">
        <h2 className="font-display text-2xl font-bold text-center mb-10">
          Built for campus commuters
        </h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: MapPin,
              title: 'Post a trip',
              desc: 'Pick origin & destination on the map, set a time window, seats, and role.',
            },
            {
              icon: Zap,
              title: 'Instant matches',
              desc: 'Ranked by proximity, time overlap, direction, and trust signals.',
            },
            {
              icon: MessageCircle,
              title: 'Coordinate & chat',
              desc: 'Suggested pickup on the driver’s corridor. In-app chat unlocks on accept.',
            },
            {
              icon: Shield,
              title: 'Campus trust',
              desc: 'College-email only, ratings, completed trips, report & block.',
            },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="card p-5">
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-signal-500/15 text-signal-400">
                <Icon className="h-5 w-5" />
              </div>
              <h3 className="font-semibold text-white">{title}</h3>
              <p className="mt-1.5 text-sm text-slate-400">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      <footer className="border-t border-slate-800 py-8 text-center text-sm text-slate-600">
        MVP demo · No paid maps · Matching runs in pure TypeScript under a second
      </footer>
    </div>
  )
}
