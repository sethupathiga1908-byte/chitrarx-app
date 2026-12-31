import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Phone,
  Stethoscope,
  FlaskConical,
  Users,
  Pill,
  ArrowRight,
  Sunrise,
  Sun,
  Moon
} from 'lucide-react'
import { read, write, getMeds } from '../services/storage.js'
import Layout from '../components/Layout.jsx'

export function Home() {
  const go = useNavigate()
  const [role, setRole] = useState(() => read('role', 'patient'))
  const [name, setName] = useState(() => read('user_name', 'Chitra'))
  const [phone, setPhone] = useState(() => read('user_phone', ''))
  const [pharmPhone, setPharmPhone] = useState(() => read('pharmacist_phone', ''))
  const medCount = getMeds().length

  const continueApp = e => {
    e.preventDefault()
    write('role', role)
    write('user_name', name.trim() || 'Chitra')
    write('user_phone', phone.trim())
    if (pharmPhone.trim()) write('pharmacist_phone', pharmPhone.trim())
    go('/home')
  }

  return (
    <Layout showNav={false}>
      <div className="max-w-5xl mx-auto py-4 md:py-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Phone Login + Select Portal Role (Patient First) */}
        <form onSubmit={continueApp} className="lg:col-span-6 bento-card p-6 sm:p-8 space-y-5 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-emeraldBg text-white flex items-center justify-center shrink-0">
                <Pill size={24} aria-hidden="true" />
              </div>
              <div>
                <h1 className="text-2xl font-extrabold text-indigoBg leading-tight">ChitraRx</h1>
                <p className="text-xs text-slate-500">Patient-First Medicine & Voice Guide</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block space-y-1">
                <span className="text-xs font-bold text-slate-700">Your Name</span>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder="e.g. Chitra"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-bold text-slate-700 flex items-center gap-1">
                  <Phone size={12} className="text-emeraldBg" /> Mobile Number
                </span>
                <input
                  type="tel"
                  required
                  pattern="[0-9]{10}"
                  maxLength={10}
                  value={phone}
                  onChange={e => setPhone(e.target.value.replace(/\D/g, ''))}
                  placeholder="10-digit number"
                />
              </label>
            </div>

            <label className="block space-y-1">
              <span className="text-xs font-bold text-slate-700">Pharmacist Phone Number (for doubts)</span>
              <input
                type="tel"
                maxLength={10}
                value={pharmPhone}
                onChange={e => setPharmPhone(e.target.value.replace(/\D/g, ''))}
                placeholder="Optional: e.g. 9876543210"
              />
            </label>

            <div className="space-y-2.5 pt-1">
              <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                Select Portal Role
              </div>

              {/* Patient Card (Highlighted First) */}
              <button
                type="button"
                onClick={() => setRole('patient')}
                className={`w-full text-left p-4 rounded-2xl border-2 transition-all flex items-center gap-4 ${
                  role === 'patient'
                    ? 'border-emeraldBg bg-emerald-50/70 shadow-sm'
                    : 'border-line bg-white hover:border-indigoBg/30'
                }`}
              >
                <div className="w-12 h-12 rounded-2xl bg-emeraldBg text-white flex items-center justify-center shrink-0">
                  <Stethoscope size={24} aria-hidden="true" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-extrabold text-ink text-base">Patient</div>
                  <div className="text-xs text-slate-600">Manage My Treatment & Voice Guide</div>
                  <span className="inline-block mt-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-white text-emerald-700 border border-emerald-200">
                    {medCount} Active Meds
                  </span>
                </div>
              </button>

              {/* Pharmacist Card */}
              <button
                type="button"
                onClick={() => setRole('pharmacist')}
                className={`w-full text-left p-4 rounded-2xl border-2 transition-all flex items-center gap-4 ${
                  role === 'pharmacist'
                    ? 'border-indigoBg bg-indigo-50/70 shadow-sm'
                    : 'border-line bg-white hover:border-indigoBg/30'
                }`}
              >
                <div className="w-12 h-12 rounded-2xl bg-indigoBg text-white flex items-center justify-center shrink-0">
                  <FlaskConical size={24} aria-hidden="true" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-extrabold text-ink text-base">Pharmacist</div>
                  <div className="text-xs text-slate-600">Dispense, Verify & Print QR Stickers</div>
                  <span className="inline-block mt-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                    Prescription Studio
                  </span>
                </div>
              </button>

              {/* Caregiver Card */}
              <button
                type="button"
                onClick={() => setRole('caregiver')}
                className={`w-full text-left p-4 rounded-2xl border-2 transition-all flex items-center gap-4 ${
                  role === 'caregiver'
                    ? 'border-amberBg bg-amber-50/70 shadow-sm'
                    : 'border-line bg-white hover:border-indigoBg/30'
                }`}
              >
                <div className="w-12 h-12 rounded-2xl bg-amberBg text-white flex items-center justify-center shrink-0">
                  <Users size={24} aria-hidden="true" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="font-extrabold text-ink text-base">Caregiver</div>
                  <div className="text-xs text-slate-600">Track Loved Ones & Missed Alerts</div>
                  <span className="inline-block mt-1 text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                    Live Sync
                  </span>
                </div>
              </button>
            </div>
          </div>

          <button type="submit" className="btn-emerald w-full text-base">
            <span>Login & Continue as {role.charAt(0).toUpperCase() + role.slice(1)}</span>
            <ArrowRight size={18} aria-hidden="true" />
          </button>
        </form>

        {/* Right: Preview of Daily Schedule with Sun & Moon */}
        <div className="lg:col-span-6 bento-card p-6 sm:p-8 bg-indigoBg text-white border-none flex flex-col justify-between space-y-6">
          <div className="space-y-2">
            <span className="inline-block text-[11px] font-bold px-3 py-1 rounded-full bg-white/10 text-emerald-300">
              ● Smart Daily Schedule
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold leading-tight">
              Never Miss a Morning, Afternoon, or Night Dose
            </h2>
            <p className="text-indigo-200 text-sm">
              Visual sun & moon cards, Tamil/English audio instructions, and one-tap Pharmacist doubt support.
            </p>
          </div>

          <div className="space-y-3">
            <div className="p-4 rounded-2xl bg-white/10 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-400/20 text-amber-300 flex items-center justify-center">
                  <Sunrise size={20} />
                </div>
                <div>
                  <div className="font-bold text-sm">Morning • 8:00 AM</div>
                  <div className="text-xs text-indigo-200">Metformin 500mg</div>
                </div>
              </div>
              <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300">Taken</span>
            </div>

            <div className="p-4 rounded-2xl bg-white/10 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-sky-400/20 text-sky-300 flex items-center justify-center">
                  <Sun size={20} />
                </div>
                <div>
                  <div className="font-bold text-sm">Afternoon • 1:00 PM</div>
                  <div className="text-xs text-indigo-200">Atorvastatin 20mg</div>
                </div>
              </div>
              <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-300">Pending</span>
            </div>

            <div className="p-4 rounded-2xl bg-white/10 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-400/20 text-indigo-200 flex items-center justify-center">
                  <Moon size={20} />
                </div>
                <div>
                  <div className="font-bold text-sm">Night • 9:00 PM</div>
                  <div className="text-xs text-indigo-200">Lisinopril 10mg</div>
                </div>
              </div>
              <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-white/15 text-white">Upcoming</span>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  )
}