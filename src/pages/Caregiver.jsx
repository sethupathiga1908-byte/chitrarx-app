import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { BellRing, Send, PackageCheck, HeartPulse } from 'lucide-react'
import { getMeds, status, read, write, today, SLOTS } from '../services/storage.js'
import Layout from '../components/Layout.jsx'
import { BackButton, PrimaryButton, SecondaryButton, StatusBadge, ProgressBar, EmptyState } from '../components/ui.jsx'

export default function Caregiver() {
  const [, refresh] = useState(0)

  useEffect(() => {
    const bump = () => refresh(n => n + 1)
    const timer = setInterval(bump, 30000)
    window.addEventListener('storage', bump)
    return () => {
      clearInterval(timer)
      window.removeEventListener('storage', bump)
    }
  }, [])

  if (read('role') !== 'caregiver') return <Navigate to="/" />

  const meds = getMeds()
  const alerts = read('alerts', [])
  const doses = meds.flatMap(m => m.slots.map(s => ({ m, s, st: status(m.id, s) })))
  const counts = {
    Taken: doses.filter(d => d.st === 'Taken').length,
    Pending: doses.filter(d => d.st === 'Pending').length,
    Missed: doses.filter(d => d.st === 'Missed').length
  }

  const send = text => {
    write('alerts', [`${new Date().toLocaleString()}: ${text} (simulated, nothing sent)`, ...alerts].slice(0, 20))
    refresh(n => n + 1)
  }

  return (
    <Layout>
      <div className="space-y-5">
        <div className="flex items-center justify-between gap-2">
          <BackButton to="/" label="Home" />
          <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full bg-[#e6f4f1] text-[#0f766e] border border-[#0f766e]/15">
            <HeartPulse size={14} aria-hidden="true" /> Caregiver Dashboard
          </span>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="surface-card p-4 text-center">
            <div className="text-2xl font-extrabold text-emerald-700">{counts.Taken}</div>
            <div className="text-xs font-bold text-slate-600">Taken</div>
          </div>
          <div className="surface-card p-4 text-center">
            <div className="text-2xl font-extrabold text-amber-700">{counts.Pending}</div>
            <div className="text-xs font-bold text-slate-600">Pending</div>
          </div>
          <div className="surface-card p-4 text-center">
            <div className="text-2xl font-extrabold text-rose-700">{counts.Missed}</div>
            <div className="text-xs font-bold text-slate-600">Missed</div>
          </div>
        </div>

        <section className="surface-card p-5 space-y-3">
          <div>
            <h1 className="text-xl font-extrabold text-slate-900">Today’s Medicine Schedule</h1>
            <p className="text-xs text-slate-500">Live status based on doses saved on this device.</p>
          </div>
          {doses.length === 0 ? (
            <EmptyState
              title="No medicines scheduled"
              description="Add a medicine in the Pharmacist workspace to start tracking."
            />
          ) : (
            <div className="divide-y divide-[#e5e2dc]">
              {doses.map(({ m, s, st }) => (
                <div key={m.id + s} className="flex items-center justify-between py-3 gap-3">
                  <div>
                    <div className="font-bold text-slate-900 text-sm">{m.name}</div>
                    <div className="text-xs text-slate-500">{SLOTS[s].en} dose</div>
                  </div>
                  <StatusBadge status={st} />
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="surface-card p-5 space-y-4">
          <div className="flex items-center gap-2">
            <BellRing size={20} className="text-[#0f766e]" aria-hidden="true" />
            <h2 className="text-lg font-extrabold text-slate-900">WhatsApp / SMS Alerts</h2>
          </div>
          <p className="text-xs text-slate-500">
            Demo mode: alerts are logged locally on this device and are not sent to external phones.
          </p>
          <div className="flex gap-2.5 flex-wrap">
            <PrimaryButton onClick={() => send('Test alert')}>
              <Send size={16} aria-hidden="true" /> Send Test Alert
            </PrimaryButton>
            <SecondaryButton
              disabled={counts.Missed === 0}
              onClick={() => send('Missed: ' + doses.filter(d => d.st === 'Missed').map(d => d.m.name).join(', '))}
            >
              Alert Missed Doses
            </SecondaryButton>
          </div>
          {alerts.length > 0 && (
            <div className="space-y-1.5 pt-2 border-t border-[#e5e2dc]">
              {alerts.map((a, i) => (
                <p key={i} className="text-xs text-slate-600 bg-[#faf8f4] px-3 py-2 rounded-xl border border-[#e5e2dc]">
                  {a}
                </p>
              ))}
            </div>
          )}
        </section>

        <section className="surface-card p-5 space-y-4">
          <div className="flex items-center gap-2">
            <PackageCheck size={20} className="text-[#0f766e]" aria-hidden="true" />
            <h2 className="text-lg font-extrabold text-slate-900">Refill & Expiry Tracker</h2>
          </div>
          <div className="space-y-4">
            {meds.map(m => {
              const days = Math.ceil((new Date(m.expiry) - new Date(today())) / 86400000)
              const low = m.stock <= m.slots.length * 7
              return (
                <div key={m.id} className="space-y-1.5">
                  <div className="flex justify-between text-sm">
                    <span className="font-bold text-slate-900">{m.name}</span>
                    <span className="text-slate-600 font-medium">
                      {m.stock} / {m.total} tablets
                    </span>
                  </div>
                  <ProgressBar value={m.stock} max={m.total} warning={low} label={`${m.name} remaining tablets`} />
                  <div className="flex items-center gap-3 text-xs font-bold">
                    {low && <span className="text-rose-700">Low stock</span>}
                    <span className={days <= 30 ? 'text-rose-700' : 'text-slate-500'}>
                      {days < 0 ? 'Expired' : `Expires in ${days} days`}
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        </section>

        <p className="text-xs text-center text-slate-500">
          Saved for offline use on this device{' '}
          {'serviceWorker' in navigator && navigator.serviceWorker.controller
            ? '✓'
            : '(after next reload, on the deployed site)'}
        </p>
      </div>
    </Layout>
  )
}