import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Bell,
  Send,
  Phone,
  MessageCircle,
  CheckCircle2,
  Users,
  Pill
} from 'lucide-react'
import { read, getMeds, status } from '../services/storage.js'
import { fetchAlertsByPhone, sendAlert } from '../services/supabase.js'
import { RoleArt } from '../components/art.jsx'
import Layout from '../components/Layout.jsx'
import { BackButton, ProgressRing } from '../components/ui.jsx'

export default function Caregiver() {
  const patientName = read('user_name', 'Chitra')
  const patientPhone = read('user_phone', '')
  const meds = getMeds()

  const doseCards = meds.flatMap(m =>
    (Array.isArray(m.slots) ? m.slots : ['morning']).map(slot => ({
      id: m.id,
      slot
    }))
  )
  const takenCount = doseCards.filter(d => status(d.id, d.slot) === 'Taken').length
  const totalCount = doseCards.length || 1

  const [alerts, setAlerts] = useState([])
  const [message, setMessage] = useState('')
  const [sending, setSending] = useState(false)
  const [feedback, setFeedback] = useState('')

  useEffect(() => {
    if (!patientPhone) return
    fetchAlertsByPhone(patientPhone)
      .then(setAlerts)
      .catch(() => {})
  }, [patientPhone])

  const handleSend = async e => {
    e.preventDefault()
    const clean = message.trim()
    if (!clean) return
    if (!patientPhone) {
      setFeedback('Add patient phone number in Login/Profile first.')
      return
    }
    setSending(true)
    setFeedback('')
    try {
      const saved = await sendAlert({ patient_phone: patientPhone, message: clean })
      setAlerts(prev => [saved || { id: Date.now(), message: clean }, ...prev])
      setMessage('')
      setFeedback('✓ Reminder sent to patient dashboard!')
    } catch {
      setAlerts(prev => [{ id: Date.now(), message: clean }, ...prev])
      setMessage('')
      setFeedback('Saved locally (could not sync to Supabase right now).')
    } finally {
      setSending(false)
    }
  }

  return (
    <Layout>
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <BackButton to="/" label="Back to Login" />
          <span className="text-xs font-bold px-3 py-1.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
            Caregiver Portal
          </span>
        </div>

        {/* Role Tabs */}
        <nav className="grid grid-cols-3 gap-1 rounded-full bg-slate-200/70 p-1 text-center text-sm font-bold">
          <Link to="/home" className="py-2 text-slate-600">Patient</Link>
          <Link to="/pharmacist" className="py-2 text-slate-600">Pharmacist</Link>
          <span className="rounded-full bg-amber-500 text-white py-2">Caregiver</span>
        </nav>

        {/* Top Patient Overview */}
        <div className="bento-card p-6 bg-indigoBg text-white border-none flex flex-wrap items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <RoleArt role="caregiver" />
            <div>
              <p className="text-xs font-bold text-amber-300 uppercase tracking-wider">Monitoring Loved One</p>
              <h1 className="text-2xl font-extrabold">{patientName}</h1>
              <p className="text-xs text-indigo-200 mt-0.5">
                {patientPhone ? `+91 ${patientPhone}` : 'No phone linked yet'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {patientPhone && (
              <>
                <a href={`tel:+91${patientPhone}`} className="btn-soft !bg-white/10 !text-white !min-h-[42px] text-xs">
                  <Phone size={15} /> Call
                </a>
                <a
                  href={`https://wa.me/91${patientPhone}?text=${encodeURIComponent(`Hi ${patientName}, did you take your ChitraRx medicines today?`)}`}
                  target="_blank"
                  rel="noreferrer"
                  className="btn-emerald !min-h-[42px] text-xs"
                >
                  <MessageCircle size={15} /> WhatsApp
                </a>
              </>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Adherence Summary */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bento-card p-6 flex items-center justify-between gap-4">
              <div>
                <h2 className="font-extrabold text-indigoBg text-lg flex items-center gap-2">
                  <Users size={18} /> Today&apos;s Adherence
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  {takenCount} of {doseCards.length} doses completed today
                </p>
                <div className="mt-3 flex items-center gap-1.5 text-xs font-bold text-emeraldBg">
                  <Pill size={14} /> {meds.length} Active Medicines
                </div>
              </div>
              <ProgressRing value={takenCount} max={totalCount} size={108} label="Taken" />
            </div>
          </div>

          {/* Right: Send Live Reminder Alert */}
          <div className="lg:col-span-7 space-y-4">
            <form onSubmit={handleSend} className="bento-card p-6 space-y-4">
              <div className="flex items-center gap-2 font-extrabold text-indigoBg">
                <Bell size={18} className="text-amber-500" />
                <h2>Send Reminder Alert to {patientName}</h2>
              </div>

              <div className="flex flex-wrap gap-2">
                {['Please take your morning medicine after food.', 'Time for your night dose!'].map(q => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => setMessage(q)}
                    className="text-xs font-bold px-3 py-1.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100"
                  >
                    {q}
                  </button>
                ))}
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={message}
                  onChange={e => setMessage(e.target.value)}
                  placeholder="Type a friendly reminder..."
                  className="flex-1"
                />
                <button type="submit" disabled={sending} className="btn-emerald shrink-0">
                  <Send size={16} /> {sending ? '...' : 'Send'}
                </button>
              </div>

              {feedback && (
                <div className="text-xs font-bold text-emerald-700 flex items-center gap-1.5">
                  <CheckCircle2 size={14} /> {feedback}
                </div>
              )}
            </form>

            <div className="bento-card p-6 space-y-3">
              <h3 className="text-sm font-extrabold text-slate-600 uppercase tracking-wider">Recent Alerts</h3>
              {alerts.length === 0 ? (
                <p className="text-xs text-slate-400 py-3">No reminders sent yet.</p>
              ) : (
                <div className="space-y-2">
                  {alerts.map(a => (
                    <div key={a.id} className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-sm font-bold text-amber-950">
                      • {a.message}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  )
}