import { NavLink, Link } from 'react-router-dom'
import {
  Home,
  Calendar,
  Pill,
  Bell,
  ShieldCheck,
  User,
  MessageCircle
} from 'lucide-react'

const navItems = [
  { to: '/home', label: 'Home', Icon: Home },
  { to: '/schedule', label: 'Schedule', Icon: Calendar },
  { to: '/meds', label: 'Meds', Icon: Pill },
  { to: '/caregiver', label: 'Alerts', Icon: Bell },
  { to: '/pharmacist', label: 'Rx Studio', Icon: ShieldCheck },
  { to: '/chat', label: 'Chat', Icon: MessageCircle },
  { to: '/profile', label: 'Profile', Icon: User }
]

const mobileItems = navItems.filter(i => !["/caregiver", "/pharmacist"].includes(i.to))

export default function Layout({ children, showNav = true }) {
  return (
    <div className="min-h-screen bg-alabaster text-ink flex flex-col">
      {/* Desktop Top Bar */}
      {showNav && (
        <header className="sticky top-0 z-40 bg-indigoBg text-white shadow-md">
          <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
            <Link to="/home" className="flex items-center gap-2.5 shrink-0">
              <div className="w-9 h-9 rounded-xl bg-emeraldBg text-white flex items-center justify-center">
                <Pill size={20} aria-hidden="true" />
              </div>
              <span className="font-extrabold text-lg tracking-tight">ChitraRx</span>
            </Link>

            <nav className="hidden md:flex items-center gap-1">
              {navItems.map(({ to, label, Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  className={({ isActive }) =>
                    `inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-bold transition-colors ${
                      isActive
                        ? 'bg-white/15 text-emerald-300'
                        : 'text-indigo-100 hover:bg-white/10 hover:text-white'
                    }`
                  }
                >
                  <Icon size={16} aria-hidden="true" />
                  <span>{label}</span>
                </NavLink>
              ))}
            </nav>

            <Link
              to="/"
              className="text-xs font-bold px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-indigo-100 transition-colors shrink-0"
            >
              Switch Role
            </Link>
          </div>
        </header>
      )}

      {/* Main Page Content */}
      <main className={`flex-1 w-full max-w-6xl mx-auto px-4 py-6 ${showNav ? 'pb-24 md:pb-8' : ''}`}>
        {children}
      </main>

      {/* Mobile Bottom Nav Bar */}
      {showNav && (
        <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white border-t border-line shadow-lg">
          <div className="grid grid-cols-5 h-16 pb-[env(safe-area-inset-bottom)]">
            {mobileItems.map(({ to, label, Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `relative flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold transition-colors ${
                    isActive ? 'text-indigoBg before:absolute before:top-0 before:h-1 before:w-8 before:rounded-b-full before:bg-emeraldBg' : 'text-slate-500'
                  }`
                }
              >
                <Icon size={18} aria-hidden="true" />
                <span className="truncate">{label}</span>
              </NavLink>
            ))}
          </div>
        </nav>
      )}
    </div>
  )
}