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
  return (
    <div className="min-h-screen flex flex-col bg-[#faf8f4]">
      <AppHeader right={rightHeader} />
      <main className={`flex-1 w-full max-w-3xl mx-auto px-4 py-5 ${showBottomNav ? 'pb-24 sm:pb-10' : 'pb-10'}`}>
        {children}
      </main>
      {showBottomNav && (
        <nav
          aria-label="Primary navigation"
          className="sm:hidden fixed bottom-0 inset-x-0 z-30 border-t border-[#e5e2dc] bg-white/95 backdrop-blur-sm"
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
                  <Icon size={20} />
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