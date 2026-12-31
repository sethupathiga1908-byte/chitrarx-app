import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import jsQR from 'jsqr'
import {
  Phone,
  Stethoscope,
  FlaskConical,
  Users,
  Pill,
  ArrowRight,
  Sunrise,
  Sun,
  Moon,
  QrCode,
  Search,
  Camera,
  CameraOff,
  Upload
} from 'lucide-react'
import { read, write, getMeds } from '../services/storage.js'
import { fetchMedicines } from '../services/supabase.js'
import Layout from '../components/Layout.jsx'
import { BackButton } from '../components/ui.jsx'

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

export function Scan() {
  const go = useNavigate()
  const videoRef = useRef(null)
  const canvasRef = useRef(null)
  const streamRef = useRef(null)
  const rafRef = useRef(null)

  const [scanning, setScanning] = useState(false)
  const [medId, setMedId] = useState('')
  const [err, setErr] = useState('')
  const [loading, setLoading] = useState(false)
  const meds = getMeds()

  const stopCamera = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current)
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop())
      streamRef.current = null
    }
    setScanning(false)
  }

  useEffect(() => {
    return () => stopCamera()
  }, [])

  const lookupAndGo = async raw => {
    const clean = String(raw || '').trim()
    if (!clean) return
    stopCamera()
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
      setErr('Medicine ID not found. Check the QR sticker and try again.')
    } catch {
      setErr('Could not check Supabase right now. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const startCamera = async () => {
    setErr('')
    try {
      let stream
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: 'environment' } }
        })
      } catch {
        // Fallback for laptop webcams
        stream = await navigator.mediaDevices.getUserMedia({ video: true })
      }
      streamRef.current = stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        await videoRef.current.play()
      }
      setScanning(true)

      const tick = () => {
        const video = videoRef.current
        const canvas = canvasRef.current
        if (video && canvas && video.readyState === video.HAVE_ENOUGH_DATA) {
          canvas.width = video.videoWidth
          canvas.height = video.videoHeight
          const ctx = canvas.getContext('2d')
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
          const img = ctx.getImageData(0, 0, canvas.width, canvas.height)
          const code = jsQR(img.data, img.width, img.height, { inversionAttempts: 'dontInvert' })
          if (code && code.data) {
            lookupAndGo(code.data)
            return
          }
        }
        rafRef.current = requestAnimationFrame(tick)
      }
      rafRef.current = requestAnimationFrame(tick)
    } catch {
      setErr('Camera access denied or unavailable. Please upload a QR photo or enter the ID manually.')
      setScanning(false)
    }
  }

  const handleImageUpload = e => {
    const file = e.target.files?.[0]
    if (!file) return
    setErr('')
    const img = new Image()
    img.onload = () => {
      const canvas = canvasRef.current || document.createElement('canvas')
      canvas.width = img.width
      canvas.height = img.height
      const ctx = canvas.getContext('2d')
      ctx.drawImage(img, 0, 0)
      const data = ctx.getImageData(0, 0, canvas.width, canvas.height)
      const code = jsQR(data.data, data.width, data.height)
      if (code && code.data) {
        lookupAndGo(code.data)
      } else {
        setErr('No QR code detected in that image. Try a clearer photo.')
      }
    }
    img.src = URL.createObjectURL(file)
  }

  return (
    <Layout>
      <div className="max-w-xl mx-auto space-y-5">
        <div className="flex items-center justify-between">
          <BackButton to="/home" label="Back to Home" />
        </div>

        <div className="bento-card p-6 space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-indigoBg text-white flex items-center justify-center shrink-0">
              <QrCode size={24} aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-indigoBg">Scan Medicine QR</h1>
              <p className="text-xs text-slate-500">Use camera, upload QR sticker photo, or enter the ID.</p>
            </div>
          </div>

          <div className="rounded-2xl overflow-hidden bg-slate-900 relative min-h-[220px] flex items-center justify-center">
            <video
              ref={videoRef}
              playsInline
              muted
              className={`w-full max-h-[300px] object-cover ${scanning ? 'block' : 'hidden'}`}
            />
            <canvas ref={canvasRef} className="hidden" />
            {!scanning && (
              <div className="text-center p-6 space-y-3">
                <Camera size={36} className="text-slate-400 mx-auto" />
                <p className="text-xs text-slate-300">Tap below to start the camera scanner</p>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            {!scanning ? (
              <button type="button" onClick={startCamera} className="btn-emerald w-full">
                <Camera size={18} /> Start Camera
              </button>
            ) : (
              <button type="button" onClick={stopCamera} className="btn-soft w-full text-rose-700">
                <CameraOff size={18} /> Stop Camera
              </button>
            )}
            <label className="btn-indigo w-full cursor-pointer">
              <Upload size={18} /> Upload QR
              <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
            </label>
          </div>

          <form
            onSubmit={e => {
              e.preventDefault()
              lookupAndGo(medId)
            }}
            className="flex gap-2 pt-2 border-t border-line"
          >
            <input
              type="text"
              value={medId}
              onChange={e => setMedId(e.target.value)}
              placeholder="Or enter ID: chitra-rx-..."
              className="flex-1"
            />
            <button type="submit" disabled={loading} className="btn-emerald shrink-0">
              <Search size={18} aria-hidden="true" />
              {loading ? '...' : 'Open'}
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