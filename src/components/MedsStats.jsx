import { read } from '../services/storage.js'
import { PillArt } from './ui.jsx'

export default function MedsStats({ meds = [] }) {
  const log = read('log', {})
  const slotsOf = m => (Array.isArray(m.slots) ? m.slots : ['morning'])

  const days = [6, 5, 4, 3, 2, 1, 0].map(n => {
    const d = new Date()
    d.setDate(d.getDate() - n)
    const key = d.toLocaleDateString('en-CA')
    const doses = meds.flatMap(m => slotsOf(m).map(s => `${key}|${m.id}|${s}`))
    const taken = doses.filter(k => log[k]).length
    return {
      label: d.toLocaleDateString('en-US', { weekday: 'short' }),
      taken,
      total: doses.length,
      pct: doses.length ? Math.round((taken / doses.length) * 100) : 0
    }
  })

  const total = days.reduce((a, d) => a + d.total, 0)
  const taken = days.reduce((a, d) => a + d.taken, 0)
  const week = total ? Math.round((taken / total) * 100) : 0
  const phone = read('pharmacist_phone', '')

  return (
    <div className="space-y-4 w-full max-w-3xl mx-auto">
      <div className="bento-card p-5 space-y-4">
        <h2 className="font-extrabold text-ink">Weekly Adherence</h2>
        <div className="flex items-center gap-4">
          <div
            className="w-24 h-24 rounded-full p-2 shrink-0"
            style={{ background: `conic-gradient(#10B981 ${week * 3.6}deg, #E2E8F0 0)` }}
          >
            <div className="w-full h-full rounded-full bg-white flex items-center justify-center text-xl font-extrabold text-emeraldBg">
              {week}%
            </div>
          </div>
          <p className="text-sm text-slate-500">
            {taken ? `${taken} of ${total} doses in the last 7 days` : 'Last 7 days, from doses marked on this device'}
          </p>
        </div>

        <div className="grid grid-cols-7 gap-2 text-center" aria-label="Daily adherence for the last 7 days">
          {days.map((d, i) => (
            <div key={i} className="space-y-1">
              <div className="h-24 rounded-lg bg-slate-100 flex items-end overflow-hidden">
                <div className="w-full bg-emeraldBg" style={{ height: `${d.pct}%` }} />
              </div>
              <div className="text-xs text-slate-500">{d.label}</div>
            </div>
          ))}
        </div>
      </div>

      <h2 className="font-extrabold text-ink">Medication Inventory</h2>
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
        {meds.map(m => {
          const stock = Number(m.stock) || 0
          const left = Math.floor(stock / Math.max(1, slotsOf(m).length))
          const fill = Math.min(100, (stock / (m.total || stock || 1)) * 100)
          return (
            <div key={m.id} className="bento-card p-4 space-y-2">
              <PillArt med={m} />
              <div className="font-bold text-sm text-ink">{m.name}</div>
              <div className={`text-xs ${left <= 5 ? 'font-bold text-rose-600' : 'text-slate-500'}`}>
                {left} days remaining
              </div>
              <div className="h-1.5 rounded-full bg-slate-200">
                <div className="h-full rounded-full bg-emeraldBg" style={{ width: `${fill}%` }} />
              </div>
              {phone && (
                <a href={`tel:+91${phone}`} className="btn-soft w-full text-xs">Request Refill</a>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}