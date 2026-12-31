import { Link, useLocation } from 'react-router-dom'
import { Home, QrCode, HeartPulse, ShieldCheck } from 'lucide-react'
import { AppHeader } from './ui.jsx'
import { read } from '../services/storage.js'

const TA = { Home: 'முகப்பு', Scan: 'ஸ்கேன்', Caregiver: 'பராமரிப்பு', Pharmacist: 'மருந்தாளர்' }

const NAV_ITEMS = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/scan', label: 'Scan', icon: QrCode },
  { to: '/caregiver', label: 'Caregiver', icon: HeartPulse },
  { to: '/pharmacist', label: 'Pharmacist', icon: ShieldCheck }
]

export default function Layout({ children, rightHeader, showBottomNav = true }) {
  const { pathname } = useLocation()
  const text = label => (read('chitrarx_lang', 'en') === 'ta' ? TA[label] : label)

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
                ? 'bg-teal-50 text-teal'
                : 'text-slate-600 hover:text-slate-900 hover:bg-[#f3f1ec]'
            }`}
          >
            {text(label)}
          </Link>
        )
      })}
    </nav>
  )

  return (
    <div className="min-h-screen flex flex-col bg-paper">
      <AppHeader center={desktopNav} right={rightHeader} />

      <main
        className={`flex-1 w-full max-w-4xl mx-auto px-4 py-5 page-enter ${
          showBottomNav ? 'pb-28 sm:pb-10' : 'pb-10'
        }`}
      >
        {children}
      </main>

      {showBottomNav && (
        <nav
          aria-label="Mobile navigation"
          className="sm:hidden fixed bottom-0 inset-x-0 z-30 border-t border-line bg-white/95 backdrop-blur-sm pb-[env(safe-area-inset-bottom)]"
        >
          <div className="grid grid-cols-4 h-16">
            {NAV_ITEMS.map(({ to, label, icon: Icon }) => {
              const active = to === '/' ? pathname === '/' : pathname.startsWith(to)
              return (
                <Link
                  key={to}
                  to={to}
                  className={`flex flex-col items-center justify-center gap-1 text-xs font-bold transition-colors ${
                    active ? 'text-teal' : 'text-slate-700 hover:text-slate-900'
                  }`}
                >
                  <Icon size={24} aria-hidden="true" />
                  <span className="leading-tight text-center">{text(label)}</span>
                </Link>
              )
            })}
          </div>
        </nav>
      )}
    </div>
  )
}