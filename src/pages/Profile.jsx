import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  User,
  Phone,
  ShieldCheck,
  CheckCircle2,
  LogOut,
  HeartPulse,
  Stethoscope
} from 'lucide-react'
import { read, write, getMeds } from '../services/storage.js'
import { RoleArt } from '../components/art.jsx'
import Layout from '../components/Layout.jsx'
import { BackButton } from '../components/ui.jsx'

export default function Profile() {
  const role = read('role', 'patient')
  const [name, setName] = useState(() => read('user_name', 'Chitra'))
  const [phone, setPhone] = useState(() => read('user_phone', ''))
  const [pharmPhone, setPharmPhone] = useState(() => read('pharmacist_phone', ''))
  const [doctor, setDoctor] = useState(() => read('doctor_name', ''))
  const [condition, setCondition] = useState(() => read('user_condition', ''))
  const [saved, setSaved] = useState(false)

  const medsCount = getMeds().length

  const handleSave = e => {
    e.preventDefault()
    write('user_name', name.trim() || 'Chitra')
    write('user_phone', phone.trim())
    write('pharmacist_phone', pharmPhone.trim())
    write('doctor_name', doctor.trim())
    write('user_condition', condition.trim())
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  return (
    <Layout>
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center justify-between gap-3">
          <BackButton to="/home" label="Back to Home" />
          <span className="text-xs font-bold px-3 py-1.5 rounded-full bg-indigo-50 text-indigoBg border border-indigo-200 capitalize">
            {role} Profile
          </span>
        </div>

        {/* Profile Header Card */}
        <div className="bento-card p-6 bg-indigoBg text-white border-none flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <RoleArt role={role} />
            <div>
              <h1 className="text-2xl font-extrabold leading-tight">{name || 'Patient'}</h1>
              <p className="text-xs text-indigo-200 mt-0.5">
                {phone ? `+91 ${phone}` : 'Add your mobile number'}
              </p>
              <span className="inline-block mt-2 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-white/15 text-emerald-300">
                {medsCount} Active Medicines
              </span>
            </div>
          </div>
          <Link to="/" className="btn-soft !bg-white/10 !text-white !min-h-[40px] text-xs">
            <LogOut size={15} /> Switch Role
          </Link>
        </div>

        {saved && (
          <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-800 flex items-center gap-2">
            <CheckCircle2 size={16} />
            <span>Profile details saved on this device!</span>
          </div>
        )}

        {/* Edit Profile Form */}
        <form onSubmit={handleSave} className="bento-card p-6 space-y-5">
          <div className="flex items-center gap-2 font-extrabold text-indigoBg border-b border-line pb-3">
            <User size={18} />
            <h2>Personal & Care Details</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1">
              <span className="text-xs font-bold text-slate-700">Full Name</span>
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
                maxLength={10}
                value={phone}
                onChange={e => setPhone(e.target.value.replace(/\D/g, ''))}
                placeholder="10-digit number"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-bold text-slate-700 flex items-center gap-1">
                <ShieldCheck size={12} className="text-indigoBg" /> Pharmacist Phone
              </span>
              <input
                type="tel"
                maxLength={10}
                value={pharmPhone}
                onChange={e => setPharmPhone(e.target.value.replace(/\D/g, ''))}
                placeholder="For Call / WhatsApp doubts"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-bold text-slate-700 flex items-center gap-1">
                <Stethoscope size={12} className="text-emeraldBg" /> Consulting Doctor
              </span>
              <input
                type="text"
                value={doctor}
                onChange={e => setDoctor(e.target.value)}
                placeholder="e.g. Dr. Ramesh"
              />
            </label>
          </div>

          <label className="block space-y-1">
            <span className="text-xs font-bold text-slate-700 flex items-center gap-1">
              <HeartPulse size={12} className="text-rose-500" /> Health Condition / Notes
            </span>
            <input
              type="text"
              value={condition}
              onChange={e => setCondition(e.target.value)}
              placeholder="e.g. Diabetes, Blood Pressure"
            />
          </label>

          <button type="submit" className="btn-emerald w-full">
            <CheckCircle2 size={18} /> Save Profile
          </button>
        </form>
      </div>
    </Layout>
  )
}