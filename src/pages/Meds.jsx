import { read } from '../services/storage.js'
import { PillArt } from '../components/ui.jsx'

export default function MedsStats({ meds = [] }) {
  const log = read('log', {})
  const days = [6, 5, 4, 3, 2, 1, 0].map(n => {
    const d = new Date()
    d.setDate(d.getDate() - n)
    const key = d.toLocaleDateString('en-CA')
    const doses = meds.flatMap(m => (Array.isArray(m.slots) ? m.slots : ['morning']).map(s => `${key}|${m.id}|${s}`))
    const taken = doses.filter(k => log[k]).length
    return {
      label: d.toLocaleDateString('en-US', { weekday: 'short' }),
      taken,
      total: doses.length,
      pct: doses.length ? Math.round((taken / doses.length) * 100) : 0
    }
  })
  const total = days.reduce((a, d) => a + d.total, 0)
  const week = total ? Math.round((days.reduce((a, d) => a + d.taken, 0) / total) * 100) : 0
  const points = days.map((d, i) => `${20 + i * 45},${90 - d.pct * 0.8}`).join(' ')
  const phone = read('pharmacist_phone', '')

  return (
    <div className="space-y-4">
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
          <p className="text-sm text-slate-500">Last 7 days, from doses marked on this device</p>
        </div>
        <svg viewBox="0 0 310 110" className="w-full" role="img" aria-label="Daily adherence for the last 7 days">
          <polygon points={`20,90 ${points} 290,90`} fill="#10B981" opacity="0.12" />
          <polyline points={points} fill="none" stroke="#10B981" strokeWidth="3" strokeLinejoin="round" />
          {days.map((d, i) => (
            <text key={i} x={20 + i * 45} y="106" fontSize="10" textAnchor="middle" fill="#64748B">
              {d.label}
            </text>
          ))}
        </svg>
      </div>

      <h2 className="font-extrabold text-ink">Medication Inventory</h2>
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
        {meds.map(m => {
          const stock = Number(m.stock) || 0
          const slotsCount = Math.max(1, (Array.isArray(m.slots) ? m.slots : ['morning']).length)
          const left = Math.floor(stock / slotsCount)
          const fill = Math.min(100, (stock / (m.total || stock || 1)) * 100)
          return (
            <div key={m.id} className="bento-card p-4 space-y-2">
              <PillArt med={m} />
              <div className="font-bold text-sm text-ink">{m.name}</div>
              <div className="text-xs text-slate-500">{left} days remaining</div>
              <div className="h-1.5 rounded-full bg-slate-200">
                <div className="h-full rounded-full bg-emeraldBg" style={{ width: `${fill}%` }} />
              </div>
              {phone && (
                <a href={`tel:${phone}`} className="btn-soft w-full text-xs">Request Refill</a>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}