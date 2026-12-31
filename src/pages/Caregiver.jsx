import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Bell, Phone, MessageCircle, AlertTriangle, CheckCircle2, UserRound } from 'lucide-react'
import { getMeds, read, write } from '../services/storage.js'
import Layout from '../components/Layout.jsx'
import { BackButton, ProgressBar } from '../components/ui.jsx'

export default function Caregiver() {
  const [patientName, setPatientName] = useState(() => read('user_name', 'Chitra'))
  const [patientPhone, setPatientPhone] = useState(() => read('user_phone', ''))
  const [alerts, setAlerts] = useState(() => read('caregiver_alerts', []))
  const [msg, setMsg] = useState('')
  const [sentOk, setSentOk] = useState(false)

  const meds = getMeds()
  const takenMap = read('taken_today_map', {})
  const totalDoses = meds.reduce((acc, m) => acc + (Array.isArray(m.slots) ? m.slots.length : 1), 0) || 1
  const takenCount = Object.values(takenMap).filter(Boolean).length
  const pct = Math.min(100, Math.round((takenCount / totalDoses) * 100))

  const sendAlert = e => {
    e.preventDefault()
    const text = msg.trim() || `Reminder for ${patientName}: Please take your scheduled medicine on time.`
    const next = [{ id: Date.now(), text, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }, ...alerts]
    setAlerts(next)
    write('caregiver_alerts', next)
    setMsg('')
    setSentOk(true)
    setTimeout(() => setSentOk(false), 3000)
  }

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <BackButton to="/" label="Back to Login" />
          <span className="text-xs font-bold px-3 py-1.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
            Caregiver Portal
          </span>
        </div>

        {/* Linked Patient Card */}
        <div className="bento-card p-6 bg-indigoBg text-white border-none flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-amberBg flex items-center justify-center shrink-0">
              <UserRound size={24} />
            </div>
            <div>
              <div className="text-xs text-indigo-200 font-semibold">Tracking Patient</div>
              <h1 className="text-2xl font-extrabold">{patientName}</h1>
              <div className="text-xs font-mono text-indigo-200">{patientPhone ? `+91 ${patientPhone}` : 'No phone linked'}</div>
            </div>
          </div>

          {patientPhone && (
            <div className="flex gap-2">
              <a href={`tel:+91${patientPhone}`} className="btn-soft !min-h-[40px] text-xs bg-white/10 text-white border-white/20">
                <Phone size={14} /> Call Patient
              </a>
              <a
                href={`https://wa.me/91${patientPhone}?text=${encodeURIComponent(`Hi ${patientName}, gentle reminder to take your ChitraRx medicines today!`)}`}
                target="_blank"
                rel="noreferrer"
                className="btn-emerald !min-h-[40px] text-xs"
              >
                <MessageCircle size={14} /> WhatsApp
              </a>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Adherence & Stock Alerts */}
          <div className="lg:col-span-6 space-y-4">
            <div className="bento-card p-6 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-extrabold text-indigoBg">Today's Adherence</h2>
                <span className="font-extrabold text-emeraldBg">{pct}%</span>
              </div>
              <ProgressBar value={takenCount} max={totalDoses} />
              <p className="text-xs text-slate-500">{takenCount} of {totalDoses} doses marked as taken today.</p>
            </div>

            <div className="bento-card p-6 space-y-3">
              <h2 className="font-extrabold text-indigoBg">Stock & Refill Status</h2>
              <div className="space-y-2.5">
                {meds.map(m => {
                  const low = Number(m.stock) <= 10
                  return (
                    <div key={m.id} className="p-3 rounded-xl bg-alabaster border border-line flex items-center justify-between gap-2">
                      <div>
                        <div className="font-bold text-sm text-ink">{m.name}</div>
                        <div className="text-xs text-slate-500">{m.stock} tablets left • Exp: {m.expiry || 'N/A'}</div>
                      </div>
                      {low ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200">
                          <AlertTriangle size={12} /> Low Stock
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <CheckCircle2 size={12} /> OK
                        </span>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          </div>

          {/* Right: Send Alert Box */}
          <div className="lg:col-span-6 space-y-4">
            <form onSubmit={sendAlert} className="bento-card p-6 space-y-4">
              <div className="flex items-center gap-2 font-extrabold text-indigoBg">
                <Bell size={18} className="text-amberBg" />
                <h2>Send Reminder Alert to Patient</h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="block space-y-1 text-xs font-bold text-slate-700">
                  Patient Name
                  <input value={patientName} onChange={e => setPatientName(e.target.value)} />
                </label>
                <label className="block space-y-1 text-xs font-bold text-slate-700">
                  Patient Phone
                  <input
                    type="tel"
                    maxLength={10}
                    value={patientPhone}
                    onChange={e => setPatientPhone(e.target.value.replace(/\D/g, ''))}
                    placeholder="10-digit number"
                  />
                </label>
              </div>

              <label className="block space-y-1 text-xs font-bold text-slate-700">
                Custom Alert Message
                <textarea
                  rows={3}
                  value={msg}
                  onChange={e => setMsg(e.target.value)}
                  placeholder="e.g. Amma, please take your night tablet after dinner!"
                  className="w-full rounded-xl border border-line p-3 text-sm"
                />
              </label>

              <button type="submit" className="btn-emerald w-full">
                <Bell size={18} /> Send Alert Now
              </button>

              {sentOk && (
                <p className="text-xs font-bold text-emerald-700 text-center">
                  ✓ Alert sent and logged successfully!
                </p>
              )}
            </form>

            {alerts.length > 0 && (
              <div className="bento-card p-5 space-y-2.5">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-500">Sent Alerts History</h3>
                {alerts.slice(0, 5).map(a => (
                  <div key={a.id} className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs flex justify-between gap-2">
                    <span className="font-semibold text-amber-900">{a.text}</span>
                    <span className="text-amber-700 shrink-0 font-mono">{a.time}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  )
}