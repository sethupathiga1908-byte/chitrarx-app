import { useEffect, useState } from 'react'
import { Navigate, Link } from 'react-router-dom'
import { ArrowLeft, BellRing, Send, PackageCheck, HeartPulse } from 'lucide-react'
import { getMeds, status, read, write, today, SLOTS } from '../services/storage.js'

const BADGES = {
  Taken: 'bg-teal-50 text-[#0F766E] border-teal-200',
  Pending: 'bg-amber-50 text-amber-700 border-amber-200',
  Missed: 'bg-red-50 text-red-700 border-red-200'
}

export default function Caregiver() {
  const [, refresh] = useState(0)

  useEffect(() => {
    const bump = () => refresh(n => n + 1)
    const timer = setInterval(bump, 30000)
    window.addEventListener('storage', bump)
    return () => { clearInterval(timer); window.removeEventListener('storage', bump) }
  }, [])

  if (read('role') !== 'caregiver') return <Navigate to="/" />

  const meds = getMeds()
  const alerts = read('alerts', [])
  const doses = meds.flatMap(m => m.slots.map(s => ({ m, s, st: status(m.id, s) })))

  const send = text => {
    write('alerts', [`${new Date().toLocaleString()}: ${text} (simulated)`, ...alerts].slice(0, 20))
    refresh(n => n + 1)
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-4 space-y-5">
      <div className="flex items-center justify-between">
        <Link to="/" className="back-btn">
          <ArrowLeft size={16} /> Back
        </Link>
        <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full bg-teal-50 text-[#0F766E] border border-teal-200/70">
          <HeartPulse size={14} /> Caregiver Dashboard
        </span>
      </div>

      {/* Today's Schedule */}
      <div className="card space-y-3">
        <div>
          <h1 className="text-xl font-extrabold text-slate-900">Today’s Medication Status</h1>
          <p className="text-xs text-slate-500 mt-0.5">Live updates as doses are confirmed on the patient device.</p>
        </div>
        <div className="divide-y divide-slate-100">
          {doses.map(({ m, s, st }) => (
            <div key={m.id + s} className="flex items-center justify-between py-3">
              <div>
                <div className="font-bold text-slate-800 text-sm">{m.name}</div>
                <div className="text-xs text-slate-500">{SLOTS[s].en} dose</div>
              </div>
              <span className={`text-xs font-bold px-3 py-1 rounded-full border ${BADGES[st]}`}>
                {st}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Alerts */}
      <div className="card space-y-4">
        <div className="flex items-center gap-2">
          <BellRing size={20} className="text-[#0F766E]" />
          <h2 className="text-lg font-extrabold text-slate-900">Caregiver Reminders</h2>
        </div>
        <div className="flex gap-2 flex-wrap">
          <button className="btn" onClick={() => send('Test reminder sent')}>
            <Send size={16} /> Send Test Alert
          </button>
          <button
            className="btn2"
            disabled={!doses.some(d => d.st === 'Missed')}
            onClick={() => send('Missed: ' + doses.filter(d => d.st === 'Missed').map(d => d.m.name).join(', '))}
          >
            Send Missed-Dose Reminder
          </button>
        </div>
        {alerts.length > 0 && (
          <div className="space-y-1.5 pt-2 border-t border-slate-100">
            {alerts.map((a, i) => (
              <p key={i} className="text-xs text-slate-600 bg-slate-50 px-3 py-2 rounded-lg">{a}</p>
            ))}
          </div>
        )}
      </div>

      {/* Refill & Expiry */}
      <div className="card space-y-4">
        <div className="flex items-center gap-2">
          <PackageCheck size={20} className="text-[#0F766E]" />
          <h2 className="text-lg font-extrabold text-slate-900">Refill & Expiry Tracker</h2>
        </div>
        <div className="space-y-4">
          {meds.map(m => {
            const days = Math.ceil((new Date(m.expiry) - new Date(today())) / 86400000)
            const low = m.stock <= m.slots.length * 7
            return (
              <div key={m.id} className="space-y-1.5">
                <div className="flex justify-between text-sm">
                  <span className="font-bold text-slate-800">{m.name}</span>
                  <span className="text-slate-500 font-medium">{m.stock} / {m.total} tablets</span>
                </div>
                <progress className="w-full h-2.5 rounded-full accent-[#0F766E]" value={m.stock} max={m.total} />
                <div className="flex items-center gap-3 text-xs font-semibold">
                  {low && <span className="text-red-600 bg-red-50 px-2 py-0.5 rounded-md">Low stock — refill soon</span>}
                  <span className={days <= 30 ? 'text-red-600' : 'text-slate-500'}>
                    {days < 0 ? 'Expired' : `Expires in ${days} days`}
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      <p className="text-xs text-center text-slate-400">
        Offline cache {'serviceWorker' in navigator && navigator.serviceWorker.controller ? 'active ✓' : 'will activate after next reload'}
      </p>
    </div>
  )
}