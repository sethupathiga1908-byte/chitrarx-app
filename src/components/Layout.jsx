import { Link, useLocation } from 'react-router-dom'
import { Home, CalendarDays, Pill, MessageCircle, UserRound } from 'lucide-react'
import { read } from '../services/storage.js'

const NAV = [
  { to: '/home', label: 'Home', ta: 'முகப்பு', icon: Home },
  { to: '/schedule', label: 'Schedule', ta: 'நேரம்', icon: CalendarDays },
  { to: '/meds', label: 'Meds', ta: 'மருந்துகள்', icon: Pill },
  { to: '/chat', label: 'Chat', ta: 'உதவி', icon: MessageCircle },
  { to: '/profile', label: 'Profile', ta: 'சுயவிவரம்', icon: UserRound }
]

export default function Layout({ children, rightHeader, showNav = true }) {
  const { pathname } = useLocation()
  const isTa = read('chitrarx_lang', 'en') === 'ta'

  return (
    <div className="min-h-screen flex flex-col bg-alabaster">
      {/* Desktop & Top Royal Indigo Header */}
      <header className="sticky top-0 z-40 bg-indigoBg text-white shadow-md">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <Link to="/home" className="flex items-center gap-2.5 font-extrabold text-xl tracking-tight shrink-0">
            <span className="w-9 h-9 rounded-xl bg-emeraldBg flex items-center justify-center text-white">
              <Pill size={20} aria-hidden="true" />
            </span>
            <span>ChitraRx</span>
          </Link>

          {showNav && (
            <nav aria-label="Desktop Navigation" className="hidden md:flex items-center gap-1">
              {NAV.map(({ to, label, ta }) => {
                const active = pathname.startsWith(to)
                return (
                  <Link
                    key={to}
                    to={to}
                    className={`px-3.5 py-2 rounded-xl text-sm font-bold transition-colors ${
                      active ? 'bg-white/15 text-emerald-300' : 'text-indigo-100 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    {isTa ? ta : label}
                  </Link>
                )
              })}
            </nav>
          )}

          <div className="flex items-center gap-2">{rightHeader}</div>
        </div>
      </header>

      {/* Main Content */}
      <main className={`flex-1 w-full max-w-6xl mx-auto px-4 py-6 ${showNav ? 'pb-24 md:pb-10' : 'pb-10'}`}>
        {children}
      </main>

      {/* Mobile Bottom Navigation Bar (5 Icons) */}
      {showNav && (
        <nav
          aria-label="Mobile Navigation"
          className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-line pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_16px_rgba(30,27,75,0.06)]"
        >
          <div className="grid grid-cols-5 h-16">
            {NAV.map(({ to, label, ta, icon: Icon }) => {
              const active = pathname.startsWith(to)
              return (
                <Link
                  key={to}
                  to={to}
                  className={`flex flex-col items-center justify-center gap-1 text-[11px] font-bold transition-colors ${
                    active ? 'text-emeraldBg' : 'text-slate-500 hover:text-indigoBg'
                  }`}
                >
                  <Icon size={21} strokeWidth={active ? 2.5 : 2} aria-hidden="true" />
                  <span>{isTa ? ta : label}</span>
                </Link>
              )
            })}
          </div>
        </nav>
      )}
    </div>
  )
}