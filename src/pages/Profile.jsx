import { useState } from 'react'
import {
  User,
  Phone,
  ShieldCheck,
  CheckCircle2,
  HeartPulse,
  Stethoscope,
  Building2,
  BadgeCheck,
  Clock,
  Users
} from 'lucide-react'
import { read, write, getMeds } from '../services/storage.js'
import { RoleArt } from '../components/art.jsx'
import Layout from '../components/Layout.jsx'
import { BackButton } from '../components/ui.jsx'

export default function Profile() {
  const role = read('role', 'patient')
  const [name, setName] = useState(() => read('user_name', 'Chitra'))
  const [phone, setPhone] = useState(() => read('user_phone', ''))

  // Patient fields
  const [pharmPhone, setPharmPhone] = useState(() => read('pharmacist_phone', ''))
  const [doctor, setDoctor] = useState(() => read('doctor_name', ''))
  const [condition, setCondition] = useState(() => read('user_condition', ''))

  // Pharmacist fields
  const [storeName, setStoreName] = useState(() => read('pharmacy_name', ''))
  const [licenseNo, setLicenseNo] = useState(() => read('pharmacy_license', ''))
  const [hours, setHours] = useState(() => read('pharmacy_hours', '9:00 AM - 9:00 PM'))

  // Caregiver fields
  const [relation, setRelation] = useState(() => read('caregiver_relation', ''))
  const [patientName, setPatientName] = useState(() => read('linked_patient_name', 'Chitra'))
  const [patientPhone, setPatientPhone] = useState(() => read('user_phone', ''))

  const [saved, setSaved] = useState(false)
  const medsCount = getMeds().length

  const badgeText =
    role === 'pharmacist'
      ? 'Rx Studio Verified'
      : role === 'caregiver'
        ? 'Live Sync Active'
        : `${medsCount} Active Medicines`

  const handleSave = e => {
    e.preventDefault()
    write('user_name', name.trim() || 'User')
    write('user_phone', phone.trim())

    if (role === 'pharmacist') {
      write('pharmacy_name', storeName.trim())
      write('pharmacy_license', licenseNo.trim())
      write('pharmacy_hours', hours.trim())
    } else if (role === 'caregiver') {
      write('caregiver_relation', relation.trim())
      write('linked_patient_name', patientName.trim())
      write('user_phone', patientPhone.trim())
    } else {
      write('pharmacist_phone', pharmPhone.trim())
      write('doctor_name', doctor.trim())
      write('user_condition', condition.trim())
    }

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
              <h1 className="text-2xl font-extrabold leading-tight">{name || 'User'}</h1>
              <p className="text-xs text-indigo-200 mt-0.5">
                {phone ? `+91 ${phone}` : 'Add your mobile number'}
              </p>
              <span className="inline-block mt-2 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-white/15 text-emerald-300">
                {badgeText}
              </span>
            </div>
          </div>
          <span className="text-xs font-bold px-3 py-1.5 rounded-full bg-white/10 text-indigo-100 capitalize">
            Active Role: {role}
          </span>
        </div>

        {saved && (
          <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-800 flex items-center gap-2">
            <CheckCircle2 size={16} />
            <span>Profile details saved on this device!</span>
          </div>
        )}

        {/* Role-Based Edit Profile Form */}
        <form onSubmit={handleSave} className="bento-card p-6 space-y-5">
          <div className="flex items-center gap-2 font-extrabold text-indigoBg border-b border-line pb-3">
            <User size={18} />
            <h2>
              {role === 'pharmacist'
                ? 'Pharmacy & License Details'
                : role === 'caregiver'
                  ? 'Caregiver & Linked Patient Details'
                  : 'Personal & Care Details'}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1">
              <span className="text-xs font-bold text-slate-700">Full Name</span>
              <input
                type="text"
                required
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="Enter your full name"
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

            {role === 'pharmacist' && (
              <>
                <label className="block space-y-1">
                  <span className="text-xs font-bold text-slate-700 flex items-center gap-1">
                    <Building2 size={12} className="text-indigoBg" /> Pharmacy / Store Name
                  </span>
                  <input
                    type="text"
                    value={storeName}
                    onChange={e => setStoreName(e.target.value)}
                    placeholder="e.g. Sri Murugan Medicals"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-xs font-bold text-slate-700 flex items-center gap-1">
                    <BadgeCheck size={12} className="text-emeraldBg" /> License No. / Reg ID
                  </span>
                  <input
                    type="text"
                    value={licenseNo}
                    onChange={e => setLicenseNo(e.target.value)}
                    placeholder="e.g. TN-CHN-2026-104"
                  />
                </label>

                <label className="block space-y-1 sm:col-span-2">
                  <span className="text-xs font-bold text-slate-700 flex items-center gap-1">
                    <Clock size={12} className="text-amber-600" /> Consultation Hours
                  </span>
                  <input
                    type="text"
                    value={hours}
                    onChange={e => setHours(e.target.value)}
                    placeholder="e.g. 9:00 AM - 9:00 PM"
                  />
                </label>
              </>
            )}

            {role === 'caregiver' && (
              <>
                <label className="block space-y-1">
                  <span className="text-xs font-bold text-slate-700 flex items-center gap-1">
                    <Users size={12} className="text-amber-600" /> Relationship
                  </span>
                  <input
                    type="text"
                    value={relation}
                    onChange={e => setRelation(e.target.value)}
                    placeholder="e.g. Son / Daughter / Spouse"
                  />
                </label>

                <label className="block space-y-1">
                  <span className="text-xs font-bold text-slate-700">Linked Patient Name</span>
                  <input
                    type="text"
                    value={patientName}
                    onChange={e => setPatientName(e.target.value)}
                    placeholder="e.g. Chitra"
                  />
                </label>

                <label className="block space-y-1 sm:col-span-2">
                  <span className="text-xs font-bold text-slate-700 flex items-center gap-1">
                    <Phone size={12} className="text-emeraldBg" /> Patient Mobile Number
                  </span>
                  <input
                    type="tel"
                    maxLength={10}
                    value={patientPhone}
                    onChange={e => setPatientPhone(e.target.value.replace(/\D/g, ''))}
                    placeholder="10-digit patient number"
                  />
                </label>
              </>
            )}

            {role === 'patient' && (
              <>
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

                <label className="block space-y-1 sm:col-span-2">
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
              </>
            )}
          </div>

          <button type="submit" className="btn-emerald w-full">
            <CheckCircle2 size={18} /> Save Profile
          </button>
        </form>
      </div>
    </Layout>
  )
}