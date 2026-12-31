import { Link } from 'react-router-dom'
import { ChevronLeft, CheckCircle2, Clock, AlertTriangle } from 'lucide-react'

export function BackButton({ to, label = 'Back', onClick }) {
  const cls = 'inline-flex items-center gap-1.5 text-sm font-bold text-slate-600 hover:text-indigoBg py-2 px-3 rounded-xl hover:bg-slate-100 transition-colors min-h-[44px]'
  if (onClick) {
    return (
      <button type="button" onClick={onClick} className={cls}>
        <ChevronLeft size={18} aria-hidden="true" />
        <span>{label}</span>
      </button>
    )
  }
  return (
    <Link to={to || '/'} className={cls}>
      <ChevronLeft size={18} aria-hidden="true" />
      <span>{label}</span>
    </Link>
  )
}

export function ProgressRing({ value = 0, max = 100, size = 112, stroke = 10, label = 'Doses Taken' }) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const offset = c - (pct / 100) * c

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#E2E8F0" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="#10B981"
          strokeWidth={stroke}
          strokeDasharray={c}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className="transition-all duration-500"
        />
      </svg>
      <div className="absolute text-center">
        <div className="text-2xl font-extrabold text-indigoBg leading-none">{pct}%</div>
        <div className="text-[10px] font-bold text-slate-500 mt-1">{label}</div>
      </div>
    </div>
  )
}

export function StatusBadge({ status }) {
  const map = {
    Taken: [CheckCircle2, 'bg-emerald-50 text-emerald-700 border-emerald-200'],
    Pending: [Clock, 'bg-amber-50 text-amber-700 border-amber-200'],
    Missed: [AlertTriangle, 'bg-rose-50 text-rose-700 border-rose-200']
  }
  const [Icon, cls] = map[status] || map.Pending
  return (
    <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold border ${cls}`}>
      <Icon size={13} aria-hidden="true" />
      {status}
    </span>
  )
}

export function RoleCard({ icon: Icon, title, description, badge, active, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full text-left p-4 rounded-2xl border-2 transition-all flex items-center gap-4 min-h-[82px] ${
        active
          ? 'border-emeraldBg bg-emerald-50/50 shadow-sm'
          : 'border-line bg-white hover:border-indigoBg/30'
      }`}
    >
      <div
        className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
          active ? 'bg-emeraldBg text-white' : 'bg-indigoBg/10 text-indigoBg'
        }`}
      >
        <Icon size={24} aria-hidden="true" />
      </div>
      <div className="min-w-0 flex-1">
        <div className="font-extrabold text-ink text-base">{title}</div>
        <div className="text-xs text-slate-600 line-clamp-1">{description}</div>
        {badge && (
          <span className="inline-block mt-1.5 text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
            {badge}
          </span>
        )}
      </div>
    </button>
  )
}