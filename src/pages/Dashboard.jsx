import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Sunrise,
  Sun,
  Moon,
  CheckCircle2,
  Phone,
  MessageCircle,
  Plus,
  QrCode,
  ShieldCheck,
  Bell
} from 'lucide-react'
import { getMeds, read, write } from '../services/storage.js'
import { fetchMedicinesByPhone, fetchAlertsByPhone } from '../services/supabase.js'
import Layout from '../components/Layout.jsx'
import { ProgressRing, StatusBadge, PillArt } from '../components/ui.jsx'
 
const SLOT_META = {
  morning: { label: 'Morning', time: '8:00 AM', Icon: Sunrise, bg: 'bg-amber-50', color: 'text-amber-600' },
  noon: { label: 'Afternoon', time: '1:00 PM', Icon: Sun, bg: 'bg-sky-50', color: 'text-sky-600' },
  night: { label: 'Night', time: '9:00 PM', Icon: Moon, bg: 'bg-indigo-50', color: 'text-indigo-600' }
}
 
export default function Dashboard() {
  const userName = read('user_name', 'Patient')
  const userPhone = read('user_phone', '')
  const [pharmPhone, setPharmPhone] = useState(() => read('pharmacist_phone', ''))
  const [editingPharm, setEditingPharm] = useState(false)
 
  const [meds, setMeds] = useState(() => getMeds())
  const [alerts, setAlerts] = useState([])
  const [synced, setSynced] = useState(false)
  const [takenMap, setTakenMap] = useState(() => read('taken_today_map', {}))
 
  useEffect(() => {
    if (!userPhone) return
    fetchMedicinesByPhone(userPhone)
      .then(list => {
        if (list.length > 0) {
          setMeds(list)
          setSynced(true)
        }
      })
      .catch(() => {})
 
    fetchAlertsByPhone(userPhone)
      .then(list => setAlerts(list.slice(0, 3)))
      .catch(() => {})
  }, [userPhone])
 
  const doseCards = meds.flatMap(m =>
    (Array.isArray(m.slots) ? m.slots : ['morning']).map(slot => ({
      key: `${m.id}_${slot}`,
      med: m,
      slot,
      meta: SLOT_META[slot] || SLOT_META.morning
    }))
  )
 
  const takenCount = doseCards.filter(d => takenMap[d.key]).length
  const totalCount = doseCards.length || 1
 
  const markTaken = key => {
    const next = { ...takenMap, [key]: true }
    setTakenMap(next)
    write('taken_today_map', next)
  }
 
  const savePharm = e => {
    e.preventDefault()
    write('pharmacist_phone', pharmPhone.trim())
    setEditingPharm(false)
  }
 
  return (
    <Layout>
      <div className="space-y-6">
        {/* Greeting header */}
        <div className="rounded-3xl bg-indigoBg text-white p-6 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold">Hello, {userName}</h1>
              <p className="text-sm text-indigo-200">{synced ? 'Live cloud synced' : 'Daily overview'}</p>
            </div>
            <div
              className="w-20 h-20 shrink-0 rounded-full p-1.5"
              style={{ background: `conic-gradient(#10B981 ${(takenCount / totalCount) * 360}deg, rgba(255,255,255,.15) 0)` }}
            >
              <div className="w-full h-full rounded-full bg-indigoBg flex flex-col items-center justify-center text-xs font-bold">
                <span>{takenCount} of {doseCards.length}</span>
                <span className="text-indigo-200">Doses</span>
              </div>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link to="/scan" className="btn-emerald"><QrCode size={16} /> Scan QR</Link>
            <Link to="/meds" className="btn-soft !bg-white/10 !text-white"><Plus size={16} /> Add Med</Link>
            <Link to="/" className="btn-soft !bg-transparent !text-indigo-200">Back to Login</Link>
          </div>
        </div>
 
        {/* Role tabs */}
        <nav className="grid grid-cols-3 gap-1 rounded-full bg-slate-200/70 p-1 text-center text-sm font-bold">
          <span className="rounded-full bg-emeraldBg text-white py-2">Patient</span>
          <Link to="/pharmacist" className="py-2 text-slate-600">Pharmacist</Link>
          <Link to="/caregiver" className="py-2 text-slate-600">Caregiver</Link>
        </nav>
 
        {/* 5-day strip, today in the middle (display only) */}
        <div className="grid grid-cols-5 gap-2 text-center">
          {[-2, -1, 0, 1, 2].map(n => {
            const d = new Date()
            d.setDate(d.getDate() + n)
            return (
              <div key={n} className={`rounded-full py-2 ${n === 0 ? 'bg-emeraldBg text-white' : 'text-slate-500'}`}>
                <div className="text-xs">{d.toLocaleDateString('en-US', { weekday: 'short' })}</div>
                <div className="text-lg font-extrabold">{d.getDate()}</div>
              </div>
            )
          })}
        </div>
 
        {/* Live Caregiver Alerts Banner */}
        {alerts.length > 0 && (
          <div className="bento-card p-4 bg-amber-50 border-amber-200 space-y-2">
            <div className="flex items-center gap-2 text-xs font-extrabold text-amber-800 uppercase tracking-wider">
              <Bell size={15} /> Caregiver Reminders
            </div>
            {alerts.map(a => (
              <div key={a.id} className="text-sm font-bold text-amber-950">
                • {a.message}
              </div>
            ))}
          </div>
        )}
 
        {/* Bento Grid: Adherence + Pharmacist Doubt + Daily Schedule */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bento-card p-6 flex items-center justify-between gap-4">
              <div>
                <h2 className="font-extrabold text-indigoBg text-lg">Medication Adherence</h2>
                <p className="text-xs text-slate-500 mt-1">
                  {takenCount} of {doseCards.length} doses taken today
                </p>
                <div className="mt-3 text-xs font-bold text-emeraldBg">
                  ● Adherence Streak: 12 Days
                </div>
              </div>
              <ProgressRing value={takenCount} max={totalCount} size={108} label="Today" />
            </div>
 
            <div className="bento-card p-6 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 font-extrabold text-indigoBg">
                  <ShieldCheck size={18} className="text-emeraldBg" />
                  <span>Ask Pharmacist</span>
                </div>
                <button
                  type="button"
                  onClick={() => setEditingPharm(s => !s)}
                  className="text-xs font-bold text-indigoBg hover:underline"
                >
                  {editingPharm ? 'Cancel' : pharmPhone ? 'Edit' : 'Add Number'}
                </button>
              </div>
 
              {editingPharm ? (
                <form onSubmit={savePharm} className="flex gap-2">
                  <input
                    type="tel"
                    maxLength={10}
                    value={pharmPhone}
                    onChange={e => setPharmPhone(e.target.value.replace(/\D/g, ''))}
                    placeholder="10-digit phone"
                    className="flex-1"
                  />
                  <button type="submit" className="btn-emerald !min-h-[40px] text-xs px-4">
                    Save
                  </button>
                </form>
              ) : pharmPhone ? (
                <div className="space-y-3">
                  <div className="text-sm font-mono font-bold text-slate-700">+91 {pharmPhone}</div>
                  <div className="grid grid-cols-2 gap-2">
                    <a href={`tel:+91${pharmPhone}`} className="btn-indigo !min-h-[40px] text-xs">
                      <Phone size={14} /> Call
                    </a>
                    <a
                      href={`https://wa.me/91${pharmPhone}?text=${encodeURIComponent(`Hi, I am ${userName}. I have a doubt about my medicine schedule on ChitraRx.`)}`}
                      target="_blank"
                      rel="noreferrer"
                      className="btn-emerald !min-h-[40px] text-xs"
                    >
                      <MessageCircle size={14} /> WhatsApp
                    </a>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-slate-500">
                  Add your checking pharmacist's phone number to ask doubts directly via Call or WhatsApp.
                </p>
              )}
            </div>
          </div>
 
          {/* Right Column: Daily Medication Schedule */}
          <div className="lg:col-span-8 space-y-4">
            <h2 className="text-lg font-extrabold text-indigoBg">Daily Medication Schedule</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {['morning', 'noon', 'night'].map(slotKey => {
                const meta = SLOT_META[slotKey]
                const Icon = meta.Icon
                const items = doseCards.filter(d => d.slot === slotKey)
                return (
                  <div key={slotKey} className="bento-card p-5 space-y-3">
                    <div className="flex items-center gap-2.5 pb-2 border-b border-line">
                      <div className={`w-9 h-9 rounded-xl ${meta.bg} ${meta.color} flex items-center justify-center`}>
                        <Icon size={20} aria-hidden="true" />
                      </div>
                      <div>
                        <div className="font-extrabold text-ink text-sm">{meta.label}</div>
                        <div className="text-[11px] text-slate-500">{meta.time}</div>
                      </div>
                    </div>
 
                    {items.length === 0 ? (
                      <p className="text-xs text-slate-400 py-4 text-center">No doses scheduled</p>
                    ) : (
                      <div className="space-y-3">
                        {items.map(({ key, med }) => {
                          const isTaken = Boolean(takenMap[key])
                          return (
                            <div key={key} className="p-3 rounded-xl bg-alabaster border border-line space-y-2">
                              <div className="flex flex-wrap items-center gap-2">
                                <PillArt med={med} />
                                <div className="flex-1 min-w-0">
                                  <div className="font-bold text-ink text-sm leading-tight">{med.name}</div>
                                  <div className="text-[11px] text-slate-500">{med.dose} • {med.food} food</div>
                                </div>
                                <StatusBadge status={isTaken ? 'Taken' : 'Pending'} />
                              </div>
                              {!isTaken ? (
                                <button
                                  type="button"
                                  onClick={() => markTaken(key)}
                                  className="btn-emerald w-full !min-h-[44px] text-xs"
                                >
                                  <CheckCircle2 size={14} /> Mark as Taken
                                </button>
                              ) : (
                                <div className="text-[11px] font-bold text-emerald-700 text-center">
                                  ✓ Completed today
                                </div>
                              )}
                            </div>
                          )
                        })}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      </div>
      <Link to="/meds" aria-label="Add medicine" className="md:hidden fixed right-4 bottom-20 z-40 w-14 h-14 rounded-full bg-emeraldBg text-white shadow-lg flex items-center justify-center">
        <Plus size={26} />
      </Link>
    </Layout>
  )
}
export function PillArt({ med }) {
  const name = (med?.name || '').toLowerCase()
  const isLiquid = name.includes('syrup') || name.includes('ml') || name.includes('drop')
  const bg = isLiquid
    ? 'bg-sky-100 text-sky-700 border-sky-200'
    : 'bg-emerald-100 text-emerald-700 border-emerald-200'

  return (
    <div
      className={`w-9 h-9 shrink-0 rounded-xl border flex items-center justify-center font-extrabold text-xs ${bg}`}
      aria-hidden="true"
    >
      {isLiquid ? '💧' : '💊'}
    </div>
  )
}