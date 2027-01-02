import { Link } from 'react-router-dom'
import { ChevronLeft, CheckCircle2, Clock, AlertTriangle, Volume2, Pill } from 'lucide-react'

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

export function PrimaryButton({ children, className = '', ...props }) {
  return (
    <button type="button" className={`btn-emerald ${className}`} {...props}>
      {children}
    </button>
  )
}

export function SecondaryButton({ children, className = '', ...props }) {
  return (
    <button type="button" className={`btn-soft ${className}`} {...props}>
      {children}
    </button>
  )
}

export function VoiceButton({ onClick, label = 'Listen', className = '', ...props }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`btn-indigo ${className}`}
      {...props}
    >
      <Volume2 size={18} aria-hidden="true" />
      <span>{label}</span>
    </button>
  )
}

export function EmptyState({ icon: Icon = Pill, title = 'Nothing here yet', description = '', action }) {
  return (
    <div className="bento-card p-8 text-center flex flex-col items-center gap-3">
      <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center">
        <Icon size={24} aria-hidden="true" />
      </div>
      <div className="font-extrabold text-ink text-base">{title}</div>
      {description && <p className="text-xs text-slate-500 max-w-xs">{description}</p>}
      {action && <div className="pt-1">{action}</div>}
    </div>
  )
}

export function MedicineCard({ name, dose, food, symbol, color = '#10B981', badge, children, className = '' }) {
  return (
    <div className={`bento-card p-5 space-y-3 ${className}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          {symbol && (
            <span className="text-3xl leading-none shrink-0" style={{ color }} aria-hidden="true">
              {symbol}
            </span>
          )}
          <div className="min-w-0">
            <h3 className="font-extrabold text-ink text-lg leading-tight truncate">{name}</h3>
            {(dose || food) && (
              <p className="text-xs text-slate-500 mt-0.5">
                {[dose, food].filter(Boolean).join(' • ')}
              </p>
            )}
          </div>
        </div>
        {badge}
      </div>
      {children}
    </div>
  )
}

export function StepIndicator({ steps = [], current = 0 }) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-xs font-bold text-slate-500">
        <span>Step {current + 1} of {steps.length}</span>
        <span className="text-indigoBg">{steps[current]}</span>
      </div>
      <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${steps.length || 1}, minmax(0, 1fr))` }}>
        {steps.map((s, i) => (
          <div
            key={s}
            className={`h-2 rounded-full transition-colors ${
              i < current ? 'bg-emeraldBg' : i === current ? 'bg-indigoBg' : 'bg-slate-200'
            }`}
          />
        ))}
      </div>
    </div>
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
      {status === 'Pending' ? 'Upcoming' : status}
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
export function ProgressBar({ value = 0, max = 100, className = '' }) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0
  return (
    <div className={`w-full h-2.5 rounded-full bg-slate-200 overflow-hidden ${className}`}>
      <div
        className="h-full rounded-full bg-emeraldBg transition-all duration-300"
        style={{ width: `${pct}%` }}
      />
    </div>
  )
}
// Picks an illustration from the medicine's name and dose text
export function PillArt({ med }) {
  const text = `${med.name} ${med.dose}`.toLowerCase()
  const kind = /drops?\b/.test(text) ? 'drops' : /syrup|\bml\b/.test(text) ? 'syrup' : /capsule|\bcap\b/.test(text) ? 'capsule' : 'tablet'
  return (
    <span className="w-11 h-11 shrink-0 rounded-full bg-indigo-50 flex items-center justify-center">
      <svg width="30" height="30" viewBox="0 0 32 32" role="img" aria-label={kind}>
        {kind === 'drops' && <path d="M16 4C16 4 7 15 7 20a9 9 0 0 0 18 0C25 15 16 4 16 4z" fill="#3B82F6" />}
        {kind === 'syrup' && (<><rect x="12" y="3" width="8" height="5" rx="1" fill="#1E1B4B" /><rect x="8" y="8" width="16" height="21" rx="4" fill="#B45309" /><rect x="10" y="15" width="12" height="8" rx="1" fill="#fff" /></>)}
        {kind === 'capsule' && (<g transform="rotate(45 16 16)"><rect x="10" y="3" width="12" height="26" rx="6" fill="#E2E8F0" /><path d="M10 16V9a6 6 0 0 1 12 0v7z" fill="#3B82F6" /></g>)}
        {kind === 'tablet' && (<><circle cx="16" cy="16" r="11" fill="#fff" stroke="#10B981" strokeWidth="2.5" /><path d="M9 23 23 9" stroke="#10B981" strokeWidth="2.5" /></>)}
      </svg>
    </span>
  )
}