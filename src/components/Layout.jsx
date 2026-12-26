import { Link, useLocation } from 'react-router-dom'
import { Home, QrCode, HeartPulse, ShieldCheck } from 'lucide-react'
import { AppHeader } from './ui.jsx'

const NAV_ITEMS = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/scan', label: 'Scan', icon: QrCode },
  { to: '/caregiver', label: 'Caregiver', icon: HeartPulse },
  { to: '/pharmacist', label: 'Pharmacist', icon: ShieldCheck }
]

export default function Layout({ children, rightHeader, showBottomNav = true }) {
  const { pathname } = useLocation()

  const desktopNav = (
    <nav aria-label="Desktop navigation" className="flex items-center gap-1">
      {NAV_ITEMS.map(({ to, label }) => {
        const active = to === '/' ? pathname === '/' : pathname.startsWith(to)
        return (
          <Link
            key={to}
            to={to}
            className={`px-3 py-2 rounded-xl text-sm font-semibold transition-colors ${
              active
                ? 'bg-[#e6f4f1] text-[#0f766e]'
                : 'text-slate-600 hover:text-slate-900 hover:bg-[#f3f1ec]'
            }`}
          >
            {label}
          </Link>
        )
      })}
    </nav>
  )

  return (
    <div className="min-h-screen flex flex-col bg-[#faf8f4]">
      <AppHeader center={desktopNav} right={rightHeader} />

      <main
        className={`flex-1 w-full max-w-4xl mx-auto px-4 py-5 page-enter ${
          showBottomNav ? 'pb-24 sm:pb-10' : 'pb-10'
        }`}
      >
        {children}
      </main>

      {showBottomNav && (
        <nav
          aria-label="Mobile navigation"
          className="sm:hidden fixed bottom-0 inset-x-0 z-30 border-t border-[#e5e2dc] bg-white/95 backdrop-blur-sm pb-[env(safe-area-inset-bottom)]"
        >
          <div className="grid grid-cols-4 h-16">
            {NAV_ITEMS.map(({ to, label, icon: Icon }) => {
              const active = to === '/' ? pathname === '/' : pathname.startsWith(to)
              return (
                <Link
                  key={to}
                  to={to}
                  className={`flex flex-col items-center justify-center gap-1 text-[11px] font-bold transition-colors ${
                    active ? 'text-[#0f766e]' : 'text-slate-500 hover:text-slate-800'
                  }`}
                >
                  <Icon size={20} aria-hidden="true" />
                  <span>{label}</span>
                </Link>
              )
            })}
          </div>
        </nav>
      )}
    </div>
  )
}