import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { QrCode, Camera, ShieldCheck, HeartPulse, UserRound, RefreshCw, Sparkles } from 'lucide-react'
import jsQR from 'jsqr'
import { getMeds, write, TAGS } from '../services/storage.js'
import Layout from '../components/Layout.jsx'
import { BackButton, PrimaryButton, RoleCard, ErrorState } from '../components/ui.jsx'

export function Home() {
  const go = useNavigate()
  const [role, setRole] = useState('patient')
  const [lang, setLang] = useState('en')

  const copy = {
    en: {
      badge: 'Accessible Medicine Guidance',
      title: 'Know your medicine. Feel more confident.',
      subtitle: 'Scan your medicine QR to see simple visual instructions and listen in Tamil or English.',
      scan: 'Scan Medicine QR',
      workspace: 'Choose your workspace',
      cta: role === 'patient' ? 'Open Patient Scanner' : `Enter ${role.charAt(0).toUpperCase() + role.slice(1)} Demo`,
      disclaimer: 'Interactive demo with sample data. This app does not replace a doctor or pharmacist.'
    },
    ta: {
      badge: 'எளிய மருந்து வழிகாட்டி',
      title: 'உங்கள் மருந்தை எளிதாக அறிந்து கொள்ளுங்கள்.',
      subtitle: 'மருந்து QR குறியீட்டை ஸ்கேன் செய்து தமிழ் அல்லது ஆங்கிலத்தில் எளிய வழிகாட்டலைப் பெறுங்கள்.',
      scan: 'மருந்து QR ஸ்கேன்',
      workspace: 'உங்கள் பிரிவைத் தேர்ந்தெடுக்கவும்',
      cta: role === 'patient' ? 'நோயாளி ஸ்கேனரைத் திற' : `${role} டெமோவிற்குச் செல்`,
      disclaimer: 'இது மாதிரித் தரவுகளுடன் கூடிய டெமோ மட்டுமே. மருத்துவர் அல்லது மருந்தாளரின் ஆலோசனைக்குப் பதிலானது அல்ல.'
    }
  }[lang]

  const enter = () => {
    if (role !== 'patient') write('role', role)
    go(role === 'patient' ? '/scan' : '/' + role)
  }

  return (
    <Layout
      rightHeader={
        <div className="flex bg-[#f3f1ec] p-1 rounded-xl border border-[#e5e2dc]">
          {['ta', 'en'].map(code => (
            <button
              key={code}
              type="button"
              onClick={() => setLang(code)}
              aria-pressed={lang === code}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                lang === code ? 'bg-white text-[#0f766e] shadow-sm' : 'text-slate-600'
              }`}
            >
              {code === 'ta' ? 'தமிழ்' : 'EN'}
            </button>
          ))}
        </div>
      }
    >
      <div className="space-y-6">
        <section className="text-center space-y-3 pt-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3.5 py-1.5 rounded-full bg-[#e6f4f1] text-[#0f766e] border border-[#0f766e]/15">
            <Sparkles size={13} />
            {copy.badge}
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">
            {copy.title}
          </h1>
          <p className="text-slate-600 text-base max-w-xl mx-auto leading-relaxed">
            {copy.subtitle}
          </p>
        </section>

        <Link to="/scan" className="btn-primary w-full !min-h-[96px] text-xl sm:text-2xl">
          <QrCode size={32} />
          <span>{copy.scan}</span>
        </Link>

        <section className="surface-card p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-700">{copy.workspace}</h2>
            <span className="text-[11px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
              Demo Access
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <RoleCard
              icon={UserRound}
              title="Patient"
              description="Large visuals and Tamil/English voice guide"
              active={role === 'patient'}
              onClick={() => setRole('patient')}
            />
            <RoleCard
              icon={HeartPulse}
              title="Caregiver"
              description="Track daily doses, refills and reminders"
              active={role === 'caregiver'}
              onClick={() => setRole('caregiver')}
            />
            <RoleCard
              icon={ShieldCheck}
              title="Pharmacist"
              description="Add prescriptions and print QR labels"
              active={role === 'pharmacist'}
              onClick={() => setRole('pharmacist')}
            />
          </div>

          <PrimaryButton className="w-full" onClick={enter}>
            {copy.cta}
          </PrimaryButton>
        </section>

        <p className="text-center text-xs text-slate-500 px-4 leading-relaxed">{copy.disclaimer}</p>
      </div>
    </Layout>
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
          setMsg('This QR code is not saved on this device yet. Try a demo medicine below.')
        }
      }
      timer = setTimeout(tick, 300)
    }
    navigator.mediaDevices
      ?.getUserMedia({ video: { facingMode: 'environment' } })
      .then(s => {
        if (stopped) return s.getTracks().forEach(t => t.stop())
        stream = s
        if (video.current) video.current.srcObject = s
        tick()
      })
      .catch(() => setMsg('Camera access was blocked. Allow camera permission in your browser, or tap a demo medicine below.'))
    return () => {
      stopped = true
      clearTimeout(timer)
      stream?.getTracks().forEach(t => t.stop())
    }
  }, [on, go])

  return (
    <Layout>
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <BackButton to="/" label="Home" />
          <span className="text-xs font-bold text-slate-500">QR Scanner</span>
        </div>

        <section className="surface-card p-5 space-y-4">
          <div className="text-center space-y-1">
            <h1 className="text-2xl font-extrabold text-slate-900">Scan Your Medicine QR</h1>
            <p className="text-sm text-slate-600">Hold the ChitraRx QR sticker steady inside the camera frame.</p>
          </div>

          {on ? (
            <div className="relative rounded-2xl overflow-hidden bg-slate-900 aspect-video">
              <video ref={video} autoPlay muted playsInline className="w-full h-full object-cover" />
              <div className="pointer-events-none absolute inset-6 border-2 border-white/70 rounded-2xl">
                <div className="absolute left-3 right-3 h-0.5 bg-emerald-400 shadow-[0_0_8px_#34d399] animate-scanline" />
              </div>
            </div>
          ) : (
            <PrimaryButton className="w-full !py-5 text-lg" onClick={() => { setMsg(''); setOn(true) }}>
              <Camera size={24} />
              <span>Open Camera Scanner</span>
            </PrimaryButton>
          )}

          {msg && (
            <ErrorState
              message={msg}
              onRetry={() => {
                setMsg('')
                setOn(false)
                setTimeout(() => setOn(true), 100)
              }}
            />
          )}

          {on && (
            <button
              type="button"
              onClick={() => setOn(false)}
              className="w-full inline-flex items-center justify-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-slate-900 py-1"
            >
              <RefreshCw size={14} /> Stop Camera
            </button>
          )}
        </section>

        <section className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-sm font-bold text-slate-700">Try demo medicines</h2>
            <span className="text-[11px] font-bold uppercase tracking-wider text-amber-800 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200">
              Sample Data
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {getMeds().slice(0, 3).map(m => (
              <Link
                key={m.id}
                to={'/patient/' + m.id}
                className="surface-card p-4 flex items-center gap-3 hover:border-[#0f766e] transition-all"
              >
                <span style={{ color: TAGS[m.tag].color }} className="text-3xl leading-none" aria-hidden="true">
                  {TAGS[m.tag].symbol}
                </span>
                <div>
                  <div className="font-bold text-slate-900 text-sm">{m.name}</div>
                  <div className="text-xs text-slate-500">{m.dose}</div>
                </div>
              </Link>
            ))}
          </div>
        </section>

        <p className="text-center text-xs text-slate-500">
          Demo prototype with sample data. Not for real medication decisions.
        </p>
      </div>
    </Layout>
  )
}