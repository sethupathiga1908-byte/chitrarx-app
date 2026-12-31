import { useEffect, useState } from 'react'
import {
  Bell,
  Phone,
  MessageCircle,
  Send,
  Pill,
  CheckCircle2,
  HeartPulse,
  Search
} from 'lucide-react'
import { read, write } from '../services/storage.js'
import {
  fetchMedicinesByPhone,
  fetchAlertsByPhone,
  sendAlertToDb
} from '../services/supabase.js'
import Layout from '../components/Layout.jsx'
import { BackButton } from '../components/ui.jsx'

export default function Caregiver() {
  const [patientPhone, setPatientPhone] = useState(() => read('user_phone', ''))
  const [patientName] = useState(() => read('user_name', 'Patient'))
  const [meds, setMeds] = useState([])
  const [alerts, setAlerts] = useState([])
  const [message, setMessage] = useState('')
  const [statusMsg, setStatusMsg] = useState('')
  const [loading, setLoading] = useState(false)

  const loadPatientData = async phoneToLoad => {
    const clean = (phoneToLoad || '').trim()
    if (!clean) return
    setLoading(true)
    setStatusMsg('')
    try {
      const [medList, alertList] = await Promise.all([
        fetchMedicinesByPhone(clean),
        fetchAlertsByPhone(clean)
      ])
      setMeds(medList)
      setAlerts(alertList)
      write('user_phone', clean)
    } catch {
      setStatusMsg('Could not sync patient data from Supabase.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (patientPhone) {
      loadPatientData(patientPhone)
    }
  }, [])

  const handleSendAlert = async e => {
    e.preventDefault()
    if (!patientPhone.trim() || !message.trim()) return
    setStatusMsg('')
    try {
      const saved = await sendAlertToDb(patientPhone.trim(), message.trim())
      setAlerts(prev => [saved, ...prev])
      setMessage('')
      setStatusMsg('✓ Reminder alert sent live to patient Dashboard!')
    } catch (err) {
      setStatusMsg(`Error sending alert: ${err.message}`)
    }
  }

  return (
    <Layout>
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <BackButton to="/" label="Back to Login" />
          <span className="text-xs font-bold px-3 py-1.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 inline-flex items-center gap-1.5">
            <HeartPulse size={14} /> Caregiver Monitor
          </span>
        </div>

        {/* Link Patient by Phone */}
        <div className="bento-card p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-xl font-extrabold text-indigoBg">Monitor Patient</h1>
              <p className="text-xs text-slate-500">
                Enter the patient's 10-digit mobile number to view live stock and send reminders.
              </p>
            </div>
            {patientPhone && (
              <div className="flex gap-2">
                <a href={`tel:+91${patientPhone}`} className="btn-indigo !min-h-[38px] text-xs px-4">
                  <Phone size={14} /> Call
                </a>
                <a
                  href={`https://wa.me/91${patientPhone}?text=${encodeURIComponent(`Hi ${patientName}, checking in on your medicines via ChitraRx.`)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-emerald !min-h-[38px] text-xs px-4"
                >
                  <MessageCircle size={14} /> WhatsApp
                </a>
              </div>
            )}
          </div>

          <form
            onSubmit={e => {
              e.preventDefault()
              loadPatientData(patientPhone)
            }}
            className="flex flex-wrap gap-2"
          >
            <input
              type="tel"
              maxLength={10}
              value={patientPhone}
              onChange={e => setPatientPhone(e.target.value.replace(/\D/g, ''))}
              placeholder="10-digit Patient Mobile Number"
              className="flex-1 min-w-[220px]"
            />
            <button type="submit" className="btn-indigo !min-h-[42px] text-xs px-6">
              <Search size={15} /> {loading ? 'Syncing...' : 'Sync Patient'}
            </button>
          </form>

          {statusMsg && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-800 flex items-center gap-2">
              <CheckCircle2 size={15} />
              <span>{statusMsg}</span>
            </div>
          )}
        </div>

        {/* Send Live Reminder Alert */}
        <form onSubmit={handleSendAlert} className="bento-card p-6 space-y-3">
          <div className="flex items-center gap-2 font-extrabold text-indigoBg">
            <Bell size={18} className="text-amberBg" />
            <h2>Send Reminder Alert to Patient</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            <input
              required
              value={message}
              onChange={e => setMessage(e.target.value)}
              placeholder="e.g. Please take your Metformin after dinner"
              className="flex-1 min-w-[220px]"
            />
            <button type="submit" className="btn-emerald !min-h-[42px] text-xs px-6">
              <Send size={15} /> Send Alert Now
            </button>
          </div>
        </form>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Stock Status */}
          <div className="bento-card p-6 space-y-3">
            <div className="flex items-center gap-2 font-extrabold text-indigoBg">
              <Pill size={18} />
              <h3>Live Medicine Stock ({meds.length})</h3>
            </div>
            {meds.length === 0 ? (
              <p className="text-xs text-slate-400 py-3">
                No medicines found for this mobile number yet.
              </p>
            ) : (
              <div className="space-y-2.5">
                {meds.map(m => {
                  const low = Number(m.stock) <= 5
                  return (
                    <div key={m.id} className="p-3 rounded-xl bg-alabaster border border-line flex items-center justify-between">
                      <div>
                        <div className="font-bold text-sm text-ink">{m.name}</div>
                        <div className="text-[11px] text-slate-500">{m.dose} • {m.food} food</div>
                      </div>
                      <span
                        className={`text-xs font-extrabold px-2.5 py-1 rounded-full ${
                          low ? 'bg-rose-50 text-rose-700' : 'bg-emerald-50 text-emerald-700'
                        }`}
                      >
                        {m.stock} left
                      </span>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          {/* Sent Alerts History */}
          <div className="bento-card p-6 space-y-3">
            <div className="flex items-center gap-2 font-extrabold text-indigoBg">
              <Bell size={18} />
              <h3>Recent Alerts Sent ({alerts.length})</h3>
            </div>
            {alerts.length === 0 ? (
              <p className="text-xs text-slate-400 py-3">No reminder alerts sent yet.</p>
            ) : (
              <div className="space-y-2.5 max-h-[280px] overflow-y-auto pr-1">
                {alerts.map(a => (
                  <div key={a.id} className="p-3 rounded-xl bg-amber-50/70 border border-amber-200 text-xs font-bold text-amber-950">
                    {a.message}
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