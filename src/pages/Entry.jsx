import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { UserRound, ShieldCheck, HeartPulse, Pill, ArrowRight } from 'lucide-react'
import { read, write, getMeds } from '../services/storage.js'
import Layout from '../components/Layout.jsx'
import { RoleCard } from '../components/ui.jsx'

export function Home() {
  const go = useNavigate()
  const [role, setRole] = useState(() => read('role', 'patient'))
  const [name, setName] = useState(() => read('user_name', 'Chitra'))
  const medCount = getMeds().length

  const continueApp = e => {
    e.preventDefault()
    write('role', role)
    write('user_name', name.trim() || 'Chitra')
    go('/home')
  }

  return (
    <Layout showNav={false}>
      <div className="max-w-4xl mx-auto py-4 md:py-10 grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
        {/* Left Brand Panel */}
        <div className="bento-card p-8 bg-indigoBg text-white border-none space-y-5">
          <div className="w-14 h-14 rounded-2xl bg-emeraldBg flex items-center justify-center">
            <Pill size={32} aria-hidden="true" />
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold leading-tight">
            Smart Medicine Guidance for Everyone
          </h1>
          <p className="text-indigo-200 text-sm leading-relaxed">
            Scan QR stickers, track daily schedules, get Tamil & English voice guidance, and stay connected with your pharmacist and caregiver.
          </p>
          <div className="flex gap-3 pt-2">
            <span className="text-xs font-bold px-3 py-1.5 rounded-full bg-white/10 text-emerald-300">
              ● Live Supabase Sync
            </span>
            <span className="text-xs font-bold px-3 py-1.5 rounded-full bg-white/10 text-amber-300">
              தமிழ் & English
            </span>
          </div>
        </div>

        {/* Right Login & Role Picker */}
        <form onSubmit={continueApp} className="bento-card p-6 sm:p-8 space-y-5">
          <div>
            <h2 className="text-2xl font-extrabold text-indigoBg">Select Portal Role</h2>
            <p className="text-xs text-slate-500 mt-0.5">Enter your name and choose how you want to use ChitraRx.</p>
          </div>

          <label className="block space-y-1.5">
            <span className="text-xs font-bold text-slate-700">Your Name</span>
            <input
              type="text"
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="e.g. Chitra"
            />
          </label>

          <div className="space-y-2.5">
            <RoleCard
              icon={UserRound}
              title="Patient"
              description="Manage my daily medicines & voice guide"
              badge={`${medCount} Active Meds`}
              active={role === 'patient'}
              onClick={() => setRole('patient')}
            />
            <RoleCard
              icon={ShieldCheck}
              title="Pharmacist"
              description="Add verified prescriptions & QR stickers"
              badge="Prescription Studio"
              active={role === 'pharmacist'}
              onClick={() => setRole('pharmacist')}
            />
            <RoleCard
              icon={HeartPulse}
              title="Caregiver"
              description="Track loved ones, stock & missed alerts"
              badge="Live Monitoring"
              active={role === 'caregiver'}
              onClick={() => setRole('caregiver')}
            />
          </div>

          <button type="submit" className="btn-emerald w-full text-base">
            <span>Continue as {role.charAt(0).toUpperCase() + role.slice(1)}</span>
            <ArrowRight size={18} aria-hidden="true" />
          </button>
        </form>
      </div>
    </Layout>
  )
}