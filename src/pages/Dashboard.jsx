import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, QrCode, Flame, RefreshCw, Sunrise, Sun, Moon } from 'lucide-react'
import { getMeds, status, read, SLOTS } from '../services/storage.js'
import { fetchMedicines } from '../services/supabase.js'
import Layout from '../components/Layout.jsx'
import { ProgressRing, StatusBadge } from '../components/ui.jsx'

export default function Dashboard() {
  const [meds, setMeds] = useState(() => getMeds())
  const userName = read('user_name', 'Chitra')
  const role = read('role', 'patient')

  useEffect(() => {
    fetchMedicines()
      .then(list => {
        if (list && list.length > 0) setMeds(list)
      })
      .catch(() => {})
  }, [])

  const doses = meds.flatMap(m =>
    (Array.isArray(m.slots) ? m.slots : []).map(s => ({
      m,
      s,
      st: status(m.id, s)
    }))
  )
  const takenCount = doses.filter(d => d.st === 'Taken').length
  const totalCount = doses.length || 1
  const pct = Math.round((takenCount / totalCount) * 100)

  const iconFor = slot =>
    slot === 'morning' ? (
      <Sunrise size={18} className="text-amberBg" />
    ) : slot === 'noon' ? (
      <Sun size={18} className="text-blue-500" />
    ) : (
      <Moon size={18} className="text-indigoBg" />
    )

  return (
    <Layout>
      <div className="space-y-6">
        {/* Welcome Banner */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-indigoBg">Hello, {userName}</h1>
            <p className="text-sm text-slate-500 capitalize">
              {role} Portal • {takenCount} of {doses.length} doses taken today
            </p>
          </div>
          <div className="flex gap-2.5">
            <Link to="/scan" className="btn-indigo">
              <QrCode size={18} aria-hidden="true" /> Scan QR
            </Link>
            <Link to="/meds" className="btn-emerald">
              <Plus size={18} aria-hidden="true" /> Add Med
            </Link>
          </div>
        </div>

        {/* Multi-column Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Card 1: Progress Ring */}
          <div className="bento-card p-6 flex flex-col items-center justify-center text-center space-y-3">
            <h2 className="text-sm font-extrabold text-slate-600 uppercase tracking-wider">Medication Adherence</h2>
            <ProgressRing value={takenCount} max={totalCount} size={136} stroke={12} label="Doses Taken" />
            <div className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
              <Flame size={14} className="text-amberBg" aria-hidden="true" />
              Adherence Streak: 12 Days ({pct}% Today)
            </div>
          </div>

          {/* Card 2: Today's Daily Schedule Preview */}
          <div className="bento-card p-6 md:col-span-2 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-indigoBg">Daily Medication Schedule</h2>
              <Link to="/schedule" className="text-xs font-bold text-emeraldBg hover:underline">
                View Full Schedule →
              </Link>
            </div>
            <div className="divide-y divide-line">
              {doses.slice(0, 4).map(({ m, s, st }) => (
                <div key={`${m.id}-${s}`} className="flex items-center justify-between py-3 gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center shrink-0">
                      {iconFor(s)}
                    </div>
                    <div className="min-w-0">
                      <div className="font-bold text-ink text-sm truncate">{m.name}</div>
                      <div className="text-xs text-slate-500 capitalize">
                        {SLOTS[s]?.en} • {m.dose}
                      </div>
                    </div>
                  </div>
                  <StatusBadge status={st} />
                </div>
              ))}
            </div>
          </div>

          {/* Card 3: Quick Actions */}
          <div className="bento-card p-6 md:col-span-3 grid grid-cols-2 sm:grid-cols-4 gap-3">
            <Link to="/meds" className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 transition-colors">
              <Plus size={20} className="text-emeraldBg mb-2" />
              <div className="font-bold text-sm text-ink">Add Medication</div>
              <div className="text-[11px] text-slate-600">Create QR sticker</div>
            </Link>
            <Link to="/schedule" className="p-4 rounded-2xl bg-amber-50 border border-amber-200 hover:bg-amber-100 transition-colors">
              <Sunrise size={20} className="text-amberBg mb-2" />
              <div className="font-bold text-sm text-ink">Track Schedule</div>
              <div className="text-[11px] text-slate-600">Morning / Noon / Night</div>
            </Link>
            <Link to="/caregiver" className="p-4 rounded-2xl bg-indigo-50 border border-indigo-200 hover:bg-indigo-100 transition-colors">
              <RefreshCw size={20} className="text-indigoBg mb-2" />
              <div className="font-bold text-sm text-ink">Caregiver Live</div>
              <div className="text-[11px] text-slate-600">Stock & refills</div>
            </Link>
            <Link to="/chat" className="p-4 rounded-2xl bg-slate-100 border border-line hover:bg-slate-200 transition-colors">
              <QrCode size={20} className="text-slate-700 mb-2" />
              <div className="font-bold text-sm text-ink">AI Care Chat</div>
              <div className="text-[11px] text-slate-600">Ask dosage doubts</div>
            </Link>
          </div>
        </div>
      </div>
    </Layout>
  )
}