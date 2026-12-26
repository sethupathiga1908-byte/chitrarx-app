import { ArrowLeft, Volume2, AlertTriangle, CheckCircle2, Clock, X } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

export function AppHeader({ brand = 'ChitraRx', center, right }) {
  return (
    <header
      className="sticky top-0 z-30 border-b border-[#e5e2dc] bg-[#faf8f4]/95 backdrop-blur-sm"
      style={{ minHeight: 'var(--header-height)' }}
    >
      <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 shrink-0">
          <div
            className="w-9 h-9 rounded-xl bg-[#0f766e] text-white flex items-center justify-center font-extrabold text-lg shadow-sm"
            aria-hidden="true"
          >
            C
          </div>
          <span className="font-extrabold text-lg tracking-tight text-slate-900">{brand}</span>
        </div>
        {center && <div className="hidden sm:flex items-center gap-1">{center}</div>}
        {right && <div className="shrink-0">{right}</div>}
      </div>
    </header>
  )
}

export function BackButton({ to, label = 'Back', onClick }) {
  const navigate = useNavigate()
  const handle = () => {
    if (onClick) return onClick()
    if (to) return navigate(to)
    navigate(-1)
  }
  return (
    <button
      type="button"
      onClick={handle}
      className="btn-secondary !py-2 !px-3.5 !min-h-[48px] text-sm"
      aria-label={label}
    >
      <ArrowLeft size={17} />
      <span>{label}</span>
    </button>
  )
}

export function PrimaryButton({ className = '', children, ...props }) {
  return (
    <button className={`btn-primary ${className}`} {...props}>
      {children}
    </button>
  )
}

export function SecondaryButton({ className = '', children, ...props }) {
  return (
    <button className={`btn-secondary ${className}`} {...props}>
      {children}
    </button>
  )
}

export function RoleCard({ icon: Icon, title, description, active, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`w-full text-left p-4 rounded-2xl border-2 transition-all min-h-[112px] flex flex-col justify-between ${
        active
          ? 'border-[#0f766e] bg-[#e6f4f1]/65 shadow-sm'
          : 'border-[#e5e2dc] bg-white hover:border-[#0f766e]/40'
      }`}
    >
      <div
        className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${
          active ? 'bg-[#0f766e] text-white' : 'bg-[#f3f1ec] text-slate-600'
        }`}
      >
        <Icon size={20} />
      </div>
      <div className="mt-3">
        <div className={`font-bold text-base ${active ? 'text-[#0f766e]' : 'text-slate-900'}`}>{title}</div>
        <div className="text-xs text-slate-600 mt-0.5 leading-snug">{description}</div>
      </div>
    </button>
  )
}

export function StatusBadge({ status }) {
  const styles = {
    Taken: { cls: 'bg-emerald-50 text-emerald-800 border-emerald-200', icon: CheckCircle2 },
    Confirmed: { cls: 'bg-emerald-50 text-emerald-800 border-emerald-200', icon: CheckCircle2 },
    Pending: { cls: 'bg-amber-50 text-amber-800 border-amber-200', icon: Clock },
    Overdue: { cls: 'bg-amber-100 text-amber-900 border-amber-300', icon: AlertTriangle },
    Missed: { cls: 'bg-rose-50 text-rose-800 border-rose-200', icon: AlertTriangle }
  }
  const s = styles[status] || styles.Pending
  const Icon = s.icon
  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border ${s.cls}`}>
      <Icon size={13} aria-hidden="true" />
      <span>{status}</span>
    </span>
  )
}

export function VoiceButton({ label, onClick, className = '' }) {
  return (
    <PrimaryButton type="button" onClick={onClick} className={`w-full text-lg !py-4 ${className}`}>
      <Volume2 size={22} aria-hidden="true" />
      <span>{label}</span>
    </PrimaryButton>
  )
}

export function ProgressBar({ value, max, warning = false, label }) {
  const pct = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0
  return (
    <div
      className="w-full h-3 rounded-full bg-slate-200/80 overflow-hidden"
      role="progressbar"
      aria-label={label}
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={max}
    >
      <div
        className={`h-full rounded-full transition-all duration-300 ${warning ? 'bg-rose-600' : 'bg-[#0f766e]'}`}
        style={{ width: `${pct}%` }}
      />
    </div>
  )
}

export function StepIndicator({ steps, current }) {
  return (
    <div className="space-y-2" aria-live="polite">
      <div className="flex items-center justify-between text-xs font-bold text-slate-600 gap-2">
        <span>Step {current + 1} of {steps.length}</span>
        <span className="text-[#0f766e] truncate">{steps[current]}</span>
      </div>
      <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${steps.length}, minmax(0, 1fr))` }}>
        {steps.map((label, i) => (
          <div
            key={label}
            title={label}
            className={`h-2 rounded-full transition-all ${
              i < current ? 'bg-[#0f766e]' : i === current ? 'bg-[#0f766e]/70' : 'bg-slate-200'
            }`}
          />
        ))}
      </div>
    </div>
  )
}

export function MedicineCard({ symbol, color, name, dose, route, children }) {
  return (
    <section className="surface-card overflow-hidden">
      <div className="p-6 text-center border-b border-[#e5e2dc]" style={{ backgroundColor: `${color}12` }}>
        <div
          className="w-20 h-20 rounded-3xl bg-white shadow-sm flex items-center justify-center text-6xl mx-auto mb-3 border border-[#e5e2dc]"
          style={{ color }}
          aria-hidden="true"
        >
          {symbol}
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">{name}</h1>
        {(dose || route) && (
          <p className="text-base font-medium text-slate-600 mt-1">
            {dose}{route ? ` • ${route}` : ''}
          </p>
        )}
      </div>
      <div className="p-5">{children}</div>
    </section>
  )
}

export function EmptyState({ icon: Icon, title, description, action }) {
  return (
    <div className="surface-card p-8 text-center space-y-3">
      {Icon && <Icon size={32} className="mx-auto text-slate-400" aria-hidden="true" />}
      <h2 className="text-lg font-bold text-slate-900">{title}</h2>
      <p className="text-sm text-slate-600 max-w-sm mx-auto">{description}</p>
      {action}
    </div>
  )
}

export function ErrorState({ message, onRetry }) {
  return (
    <div role="alert" className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-900 space-y-3">
      <div className="flex items-start gap-2.5 text-sm font-semibold">
        <AlertTriangle size={18} className="shrink-0 mt-0.5 text-rose-600" aria-hidden="true" />
        <span>{message}</span>
      </div>
      {onRetry && (
        <SecondaryButton type="button" onClick={onRetry} className="!py-2 !px-4 text-sm">
          Try Again
        </SecondaryButton>
      )}
    </div>
  )
}

export function LoadingSkeleton({ className = 'h-12 w-full' }) {
  return <div className={`animate-pulse rounded-2xl bg-slate-200/70 ${className}`} aria-hidden="true" />
}

export function AccessibleModal({ open, title, onClose, children }) {
  if (!open) return null
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-title"
    >
      <div className="surface-card w-full max-w-md p-6 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 id="modal-title" className="text-lg font-extrabold text-slate-900">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="w-10 h-10 rounded-xl flex items-center justify-center hover:bg-slate-100"
          >
            <X size={18} />
          </button>
        </div>
        {children}
      </div>
    </div>
  )
}