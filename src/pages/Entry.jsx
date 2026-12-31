import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { UserRound, ShieldCheck, HeartPulse, Pill, ArrowRight, QrCode, Search } from 'lucide-react'
import { read, write, getMeds } from '../services/storage.js'
import { fetchMedicines } from '../services/supabase.js'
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
          <div className="flex flex-wrap gap-3 pt-2">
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

export function Scan() {
  const go = useNavigate()
  const [medId, setMedId] = useState('')
  const [err, setErr] = useState('')
  const [loading, setLoading] = useState(false)
  const meds = getMeds()

  const openById = async e => {
    e.preventDefault()
    const clean = medId.trim()
    if (!clean) return
    setErr('')
    setLoading(true)

    const local = meds.find(m => m.id === clean)
    if (local) {
      go(`/patient/${local.id}`)
      return
    }

    try {
      const remote = await fetchMedicines()
      const found = remote?.find(m => m.id === clean)
      if (found) {
        go(`/patient/${found.id}`)
        return
      }
      setErr('Medicine ID not found. Check the QR sticker ID and try again.')
    } catch {
      setErr('Could not check Supabase right now. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Layout>
      <div className="max-w-xl mx-auto space-y-5">
        <div className="bento-card p-6 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-indigoBg text-white flex items-center justify-center shrink-0">
              <QrCode size={24} aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-indigoBg">Scan Medicine QR</h1>
              <p className="text-xs text-slate-500">Enter the QR code ID or pick a medicine below.</p>
            </div>
          </div>

          <form onSubmit={openById} className="flex gap-2">
            <input
              type="text"
              value={medId}
              onChange={e => setMedId(e.target.value)}
              placeholder="e.g. chitra-rx-1234abcd"
              className="flex-1"
            />
            <button type="submit" disabled={loading} className="btn-emerald shrink-0">
              <Search size={18} aria-hidden="true" />
              {loading ? 'Checking...' : 'Open'}
            </button>
          </form>

          {err && <p className="text-xs font-bold text-rose-600">{err}</p>}
        </div>

        <div className="bento-card p-6 space-y-3">
          <h2 className="text-sm font-extrabold text-slate-600 uppercase tracking-wider">Quick Open from Your List</h2>
          <div className="space-y-2">
            {meds.map(m => (
              <button
                key={m.id}
                type="button"
                onClick={() => go(`/patient/${m.id}`)}
                className="w-full text-left p-3.5 rounded-2xl border border-line bg-alabaster hover:border-emeraldBg transition-colors flex items-center justify-between"
              >
                <div>
                  <div className="font-bold text-ink text-sm">{m.name}</div>
                  <div className="text-[11px] font-mono text-slate-500">{m.id}</div>
                </div>
                <span className="text-xs font-bold text-emeraldBg">Open →</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  )
}