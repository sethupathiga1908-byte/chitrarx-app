import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { UserRound, LogOut, ShieldCheck, HeartPulse } from 'lucide-react'
import { read, write } from '../services/storage.js'
import Layout from '../components/Layout.jsx'

export default function Profile() {
  const go = useNavigate()
  const [role, setRole] = useState(() => read('role', 'patient'))
  const userName = read('user_name', 'Chitra')

  const switchRole = r => {
    setRole(r)
    write('role', r)
  }

  const logout = () => {
    write('role', '')
    go('/')
  }

  return (
    <Layout>
      <div className="max-w-xl mx-auto space-y-5">
        <div className="bento-card p-6 flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-indigoBg text-white flex items-center justify-center">
            <UserRound size={32} />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-ink">{userName}</h1>
            <p className="text-sm font-semibold text-emeraldBg capitalize">{role} Account</p>
          </div>
        </div>

        <div className="bento-card p-6 space-y-3">
          <h2 className="text-base font-extrabold text-indigoBg">Switch Role</h2>
          <div className="grid grid-cols-3 gap-2.5">
            {[
              ['patient', 'Patient', UserRound],
              ['pharmacist', 'Pharmacist', ShieldCheck],
              ['caregiver', 'Caregiver', HeartPulse]
            ].map(([id, label, Icon]) => (
              <button
                key={id}
                type="button"
                onClick={() => switchRole(id)}
                className={`p-3 rounded-2xl border-2 flex flex-col items-center gap-1.5 text-xs font-bold transition-all ${
                  role === id ? 'border-emeraldBg bg-emerald-50 text-emerald-800' : 'border-line bg-white text-slate-600'
                }`}
              >
                <Icon size={20} />
                {label}
              </button>
            ))}
          </div>
        </div>

        <button type="button" onClick={logout} className="btn-soft w-full text-rose-700 hover:bg-rose-50">
          <LogOut size={18} /> Logout & Return to Entry
        </button>
      </div>
    </Layout>
  )
}