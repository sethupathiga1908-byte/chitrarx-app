import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { QrCode, Camera, ArrowLeft, ShieldCheck, HeartPulse, UserRound } from 'lucide-react'
import jsQR from 'jsqr'
import { getMeds, write, TAGS } from '../services/storage.js'

const ROLES = [
  { id: 'patient', label: 'Patient', sub: 'Audio & visual guide', icon: UserRound },
  { id: 'caregiver', label: 'Caregiver', sub: 'Track daily adherence', icon: HeartPulse },
  { id: 'pharmacist', label: 'Pharmacist', sub: 'Verify & print QR', icon: ShieldCheck }
]

export function Home() {
  const go = useNavigate()
  const [role, setRole] = useState('patient')

  const enter = () => {
    if (role !== 'patient') write('role', role)
    go(role === 'patient' ? '/scan' : '/' + role)
  }

  return (
    <div className="max-w-xl mx-auto px-4 py-6 space-y-6">
      <div className="text-center space-y-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-teal-50 text-[#0F766E] border border-teal-200/70">
          Verified Medication Guidance
        </span>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
          Clear, Safe Medicine Guidance
        </h1>
        <p className="text-slate-500 text-sm max-w-md mx-auto">
          Scan your prescription QR sticker for instant visual schedules and Tamil/English voice instructions.
        </p>
      </div>

      <Link to="/scan" className="btn w-full !min-h-[112px] text-2xl shadow-md">
        <QrCode size={36} />
        Scan Medication QR
      </Link>

      <div className="card space-y-4">
        <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
          Choose Your Workspace
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {ROLES.map(({ id, label, sub, icon: Icon }) => {
            const active = role === id
            return (
              <button
                key={id}
                onClick={() => setRole(id)}
                className={`p-4 rounded-2xl border-2 text-left transition-all ${
                  active
                    ? 'border-[#0F766E] bg-teal-50/50 shadow-sm'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <Icon size={22} className={active ? 'text-[#0F766E] mb-2' : 'text-slate-400 mb-2'} />
                <div className={`font-bold text-sm ${active ? 'text-[#0F766E]' : 'text-slate-800'}`}>
                  {label}
                </div>
                <div className="text-xs text-slate-500 mt-0.5">{sub}</div>
              </button>
            )
          })}
        </div>
        <button className="btn w-full" onClick={enter}>
          {role === 'patient' ? 'Open Patient Scanner' : `Continue as ${role.charAt(0).toUpperCase() + role.slice(1)}`}
        </button>
      </div>

      <p className="text-center text-xs text-slate-400">
        Interactive demo using sample data. Always follow your licensed doctor or pharmacist’s advice.
      </p>
    </div>
  )
}

export function Scan() {
  const go = useNavigate()
  const video = useRef(null)
  const [on, setOn] = useState(false)
  const [msg, setMsg] = useState('')

  useEffect(() => {
    if (!on) return
    let stream, timer, stopped = false
    const canvas = document.createElement('canvas')
    const tick = () => {
      const v = video.current
      if (v?.videoWidth) {
        canvas.width = v.videoWidth
        canvas.height = v.videoHeight
        const ctx = canvas.getContext('2d')
        ctx.drawImage(v, 0, 0)
        const hit = jsQR(ctx.getImageData(0, 0, canvas.width, canvas.height).data, canvas.width, canvas.height)
        if (hit) {
          if (getMeds().some(m => m.id === hit.data)) return go('/patient/' + hit.data)
          setMsg('This QR code is not registered on this device yet.')
        }
      }
      timer = setTimeout(tick, 300)
    }
    navigator.mediaDevices?.getUserMedia({ video: { facingMode: 'environment' } }).then(s => {
      if (stopped) return s.getTracks().forEach(t => t.stop())
      stream = s
      if (video.current) video.current.srcObject = s
      tick()
    }).catch(() => setMsg('Camera access was blocked. Allow camera permission or pick a sample below.'))
    return () => {
      stopped = true
      clearTimeout(timer)
      stream?.getTracks().forEach(t => t.stop())
    }
  }, [on, go])

  return (
    <div className="max-w-xl mx-auto px-4 py-4 space-y-5">
      <div className="flex items-center justify-between">
        <Link to="/" className="back-btn">
          <ArrowLeft size={16} /> Back
        </Link>
        <span className="text-xs font-semibold text-slate-400">QR Scanner</span>
      </div>

      <div className="card space-y-4 text-center">
        <div className="space-y-1">
          <h1 className="text-2xl font-extrabold text-slate-900">Scan Your Medicine Label</h1>
          <p className="text-sm text-slate-500">Point your camera at the ChitraRx QR sticker on the strip.</p>
        </div>

        {on ? (
          <video ref={video} autoPlay muted playsInline className="w-full rounded-2xl bg-slate-900 aspect-video object-cover" />
        ) : (
          <button className="btn w-full py-4 text-lg" onClick={() => setOn(true)}>
            <Camera size={22} /> Open QR Scanner
          </button>
        )}

        {msg && (
          <p role="alert" className="text-sm font-semibold text-red-700 bg-red-50 border border-red-200 p-3 rounded-xl">
            {msg}
          </p>
        )}
      </div>

      <div className="space-y-3">
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500 px-1">
          Try a Sample Prescription
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {getMeds().slice(0, 3).map(m => (
            <Link
              key={m.id}
              to={'/patient/' + m.id}
              className="card !p-4 flex items-center gap-3 hover:border-[#0F766E] hover:shadow-md transition-all"
            >
              <span style={{ color: TAGS[m.tag].color }} className="text-3xl leading-none">
                {TAGS[m.tag].symbol}
              </span>
              <span className="font-bold text-slate-800 text-sm">{m.name}</span>
            </Link>
          ))}
        </div>
      </div>

      <p className="text-center text-xs text-slate-400">
        Demo prototype with sample data. Not for real medical decisions.
      </p>
    </div>
  )
}