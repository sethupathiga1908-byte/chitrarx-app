import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  UserRound,
  Phone,
  Stethoscope,
  HeartPulse,
  ShieldCheck,
  Save,
  LogOut,
  MessageCircle,
  CheckCircle2
} from 'lucide-react'
import { read, write } from '../services/storage.js'
import Layout from '../components/Layout.jsx'

export default function Profile() {
  const go = useNavigate()
  const [role, setRole] = useState(() => read('role', 'patient'))
  const [saved, setSaved] = useState(false)

  const [profile, setProfile] = useState(() =>
    read('patient_profile', {
      name: read('user_name', 'Sethu'),
      phone: read('user_phone', ''),
      age: '',
      bloodGroup: 'O+',
      condition: '',
      doctorName: '',
      caregiverName: '',
      caregiverRelation: 'Family Member',
      caregiverPhone: '',
      pharmacistName: '',
      pharmacistShop: '',
      pharmacistPhone: read('pharmacist_phone', '')
    })
  )

  const updateField = (key, val) => {
    setProfile(prev => ({ ...prev, [key]: val }))
    setSaved(false)
  }

  const handleSave = e => {
    e.preventDefault()
    write('patient_profile', profile)
    write('user_name', profile.name.trim() || 'Patient')
    write('user_phone', profile.phone.trim())
    write('pharmacist_phone', profile.pharmacistPhone.trim())
    setSaved(true)
    setTimeout(() => setSaved(false), 3000)
  }

  const switchRole = nextRole => {
    setRole(nextRole)
    write('role', nextRole)
    if (nextRole === 'pharmacist') go('/pharmacist')
    else if (nextRole === 'caregiver') go('/caregiver')
    else go('/home')
  }

  const handleLogout = () => {
    go('/')
  }

  return (
    <Layout>
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Top Profile Header Card */}
        <div className="bento-card p-6 bg-indigoBg text-white border-none flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-emeraldBg text-white flex items-center justify-center shrink-0">
              <UserRound size={32} aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold">{profile.name || 'Patient Name'}</h1>
              <p className="text-emerald-300 text-xs font-bold uppercase tracking-wider mt-0.5">
                {role} Account
              </p>
              {profile.phone && (
                <p className="text-indigo-200 text-xs font-mono mt-1">+91 {profile.phone}</p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="btn-soft !min-h-[40px] text-xs bg-white/10 text-white border-white/20 hover:bg-rose-500/80"
          >
            <LogOut size={15} /> Logout
          </button>
        </div>

        <form onSubmit={handleSave} className="space-y-6">
          {/* 1. Patient Medical Details */}
          <div className="bento-card p-6 space-y-4">
            <div className="flex items-center gap-2 font-extrabold text-indigoBg text-lg border-b border-line pb-2">
              <Stethoscope size={20} className="text-emeraldBg" />
              <h2>Patient & Medical Details</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <label className="block space-y-1 text-xs font-bold text-slate-700">
                Full Name *
                <input
                  required
                  value={profile.name}
                  onChange={e => updateField('name', e.target.value)}
                  placeholder="e.g. Sethupathi G A"
                />
              </label>

              <label className="block space-y-1 text-xs font-bold text-slate-700">
                Mobile Number *
                <input
                  type="tel"
                  maxLength={10}
                  value={profile.phone}
                  onChange={e => updateField('phone', e.target.value.replace(/\D/g, ''))}
                  placeholder="10-digit number"
                />
              </label>

              <label className="block space-y-1 text-xs font-bold text-slate-700">
                Age
                <input
                  type="number"
                  min="1"
                  max="120"
                  value={profile.age}
                  onChange={e => updateField('age', e.target.value)}
                  placeholder="e.g. 58"
                />
              </label>

              <label className="block space-y-1 text-xs font-bold text-slate-700">
                Blood Group
                <select value={profile.bloodGroup} onChange={e => updateField('bloodGroup', e.target.value)}>
                  {['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].map(bg => (
                    <option key={bg} value={bg}>{bg}</option>
                  ))}
                </select>
              </label>

              <label className="block space-y-1 text-xs font-bold text-slate-700">
                Health Condition / Disease
                <input
                  value={profile.condition}
                  onChange={e => updateField('condition', e.target.value)}
                  placeholder="e.g. Type 2 Diabetes, BP"
                />
              </label>

              <label className="block space-y-1 text-xs font-bold text-slate-700">
                Consulting Doctor Name
                <input
                  value={profile.doctorName}
                  onChange={e => updateField('doctorName', e.target.value)}
                  placeholder="e.g. Dr. Ramesh Kumar"
                />
              </label>
            </div>
          </div>

          {/* 2. Caregiver (Family Member) Details */}
          <div className="bento-card p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-2">
              <div className="flex items-center gap-2 font-extrabold text-indigoBg text-lg">
                <HeartPulse size={20} className="text-amberBg" />
                <h2>Caregiver (Family Member)</h2>
              </div>
              {profile.caregiverPhone && (
                <div className="flex gap-2">
                  <a href={`tel:+91${profile.caregiverPhone}`} className="text-xs font-bold px-3 py-1 rounded-full bg-indigo-50 text-indigoBg inline-flex items-center gap-1">
                    <Phone size={12} /> Call
                  </a>
                  <a
                    href={`https://wa.me/91${profile.caregiverPhone}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 inline-flex items-center gap-1"
                  >
                    <MessageCircle size={12} /> WhatsApp
                  </a>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <label className="block space-y-1 text-xs font-bold text-slate-700">
                Family Member Name
                <input
                  value={profile.caregiverName}
                  onChange={e => updateField('caregiverName', e.target.value)}
                  placeholder="e.g. Karthik"
                />
              </label>

              <label className="block space-y-1 text-xs font-bold text-slate-700">
                Relation
                <input
                  value={profile.caregiverRelation}
                  onChange={e => updateField('caregiverRelation', e.target.value)}
                  placeholder="e.g. Son / Daughter"
                />
              </label>

              <label className="block space-y-1 text-xs font-bold text-slate-700">
                Caregiver Phone Number
                <input
                  type="tel"
                  maxLength={10}
                  value={profile.caregiverPhone}
                  onChange={e => updateField('caregiverPhone', e.target.value.replace(/\D/g, ''))}
                  placeholder="10-digit number"
                />
              </label>
            </div>
          </div>

          {/* 3. Checking Pharmacist Details */}
          <div className="bento-card p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-2">
              <div className="flex items-center gap-2 font-extrabold text-indigoBg text-lg">
                <ShieldCheck size={20} className="text-emeraldBg" />
                <h2>Checking Pharmacist Details</h2>
              </div>
              {profile.pharmacistPhone && (
                <div className="flex gap-2">
                  <a href={`tel:+91${profile.pharmacistPhone}`} className="text-xs font-bold px-3 py-1 rounded-full bg-indigo-50 text-indigoBg inline-flex items-center gap-1">
                    <Phone size={12} /> Call
                  </a>
                  <a
                    href={`https://wa.me/91${profile.pharmacistPhone}?text=${encodeURIComponent(`Hi, I am ${profile.name}. I have a doubt about my prescription on ChitraRx.`)}`}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 inline-flex items-center gap-1"
                  >
                    <MessageCircle size={12} /> WhatsApp Doubt
                  </a>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <label className="block space-y-1 text-xs font-bold text-slate-700">
                Pharmacist Name
                <input
                  value={profile.pharmacistName}
                  onChange={e => updateField('pharmacistName', e.target.value)}
                  placeholder="e.g. Suresh"
                />
              </label>

              <label className="block space-y-1 text-xs font-bold text-slate-700">
                Medical Shop Name
                <input
                  value={profile.pharmacistShop}
                  onChange={e => updateField('pharmacistShop', e.target.value)}
                  placeholder="e.g. Apollo Pharmacy"
                />
              </label>

              <label className="block space-y-1 text-xs font-bold text-slate-700">
                Pharmacist Phone Number
                <input
                  type="tel"
                  maxLength={10}
                  value={profile.pharmacistPhone}
                  onChange={e => updateField('pharmacistPhone', e.target.value.replace(/\D/g, ''))}
                  placeholder="10-digit number"
                />
              </label>
            </div>
          </div>

          {/* Save Button */}
          <div className="flex items-center gap-4">
            <button type="submit" className="btn-emerald px-8">
              <Save size={18} /> Save Profile Details
            </button>
            {saved && (
              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-emerald-700">
                <CheckCircle2 size={18} /> Profile saved successfully!
              </span>
            )}
          </div>
        </form>

        {/* Quick Switch Role */}
        <div className="bento-card p-6 space-y-3">
          <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-500">Switch Role</h2>
          <div className="grid grid-cols-3 gap-3">
            {[
              { id: 'patient', label: 'Patient', Icon: UserRound },
              { id: 'pharmacist', label: 'Pharmacist', Icon: ShieldCheck },
              { id: 'caregiver', label: 'Caregiver', Icon: HeartPulse }
            ].map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => switchRole(id)}
                className={`p-3.5 rounded-2xl border-2 flex flex-col items-center gap-1.5 font-bold text-xs transition-all ${
                  role === id
                    ? 'border-emeraldBg bg-emerald-50 text-emerald-800'
                    : 'border-line bg-white text-slate-600 hover:border-indigoBg/30'
                }`}
              >
                <Icon size={20} />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  )
}