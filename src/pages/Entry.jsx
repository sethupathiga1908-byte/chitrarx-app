import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  QrCode,
  Camera,
  ShieldCheck,
  HeartPulse,
  UserRound,
  RefreshCw,
  Sparkles,
  Loader2,
  CheckCircle2,
  ArrowRight
} from 'lucide-react'
import jsQR from 'jsqr'
import { getMeds, read, write, TAGS } from '../services/storage.js'
import Layout from '../components/Layout.jsx'
import { BackButton, PrimaryButton, RoleCard, ErrorState } from '../components/ui.jsx'

const getLang = () => read('chitrarx_lang', 'en')

export function Home() {
  const go = useNavigate()
  const [role, setRole] = useState('patient')
  const [lang, setLang] = useState(getLang)

  const switchLang = code => {
    setLang(code)
    write('chitrarx_lang', code)
  }

  const copy = {
    en: {
      badge: 'Accessible Medicine Guidance',
      title: 'Know your medicine. Feel more confident.',
      subtitle: 'Simple visual schedules and Tamil/English voice instructions, right after scanning your medicine QR.',
      scan: 'Scan Medicine QR',
      workspace: 'Choose your workspace',
      demoLabel: 'Demo Access',
      patientTitle: 'Patient',
      patientDesc: 'Large symbols, food timing & voice guide',
      caregiverTitle: 'Caregiver',
      caregiverDesc: 'Daily dose status, refills & reminders',
      pharmacistTitle: 'Pharmacist',
      pharmacistDesc: '6-step medicine entry & QR sticker print',
      cta:
        role === 'patient'
          ? 'Open Patient Scanner'
          : `Enter ${role.charAt(0).toUpperCase() + role.slice(1)} Demo`,
      disclaimer: 'Interactive prototype using sample data. This app does not replace a doctor or pharmacist.'
    },
    ta: {
      badge: 'எளிய மருந்து வழிகாட்டி',
      title: 'உங்கள் மருந்தை எளிதாக அறிந்து கொள்ளுங்கள்.',
      subtitle: 'மருந்து QR குறியீட்டை ஸ்கேன் செய்து தமிழ் அல்லது ஆங்கிலத்தில் எளிய வழிகாட்டலைப் பெறுங்கள்.',
      scan: 'மருந்து QR ஸ்கேன்',
      workspace: 'உங்கள் பிரிவைத் தேர்ந்தெடுக்கவும்',
      demoLabel: 'டெமோ அணுகல்',
      patientTitle: 'நோயாளி',
      patientDesc: 'பெரிய குறியீடு, உணவு நேரம் & குரல் வழிகாட்டி',
      caregiverTitle: 'பராமரிப்பாளர்',
      caregiverDesc: 'தினசரி மருந்து நிலை & நினைவூட்டல்கள்',
      pharmacistTitle: 'மருந்தாளர்',
      pharmacistDesc: 'மருந்து பதிவு & QR ஸ்டிக்கர் அச்சிடுதல்',
      cta:
        role === 'patient'
          ? 'நோயாளி ஸ்கேனரைத் திற'
          : `${role === 'caregiver' ? 'பராமரிப்பாளர்' : 'மருந்தாளர்'} டெமோவிற்குச் செல்`,
      disclaimer: 'இது மாதிரித் தரவுகளுடன் கூடிய டெமோ மட்டுமே. மருத்துவர் அல்லது மருந்தாளரின் ஆலோசனைக்குப் பதிலானது அல்ல.'
    }
  }[lang]

  const enter = (targetRole = role) => {
    if (targetRole !== 'patient') write('role', targetRole)
    go(targetRole === 'patient' ? '/scan' : '/' + targetRole)
  }

  return (
    <Layout
      rightHeader={
        <div className="flex bg-[#f3f1ec] p-1 rounded-xl border border-[#e5e2dc]" role="group" aria-label="Language switch">
          {['ta', 'en'].map(code => (
            <button
              key={code}
              type="button"
              onClick={() => switchLang(code)}
              aria-pressed={lang === code}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all min-h-[32px] ${
                lang === code ? 'bg-white text-[#0f766e] shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {code === 'ta' ? 'தமிழ்' : 'EN'}
            </button>
          ))}
        </div>
      }
    >
      <div className="space-y-5">
        <section className="text-center space-y-2.5 pt-1">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3.5 py-1.5 rounded-full bg-[#e6f4f1] text-[#0f766e] border border-[#0f766e]/15">
            <Sparkles size={13} aria-hidden="true" />
            {copy.badge}
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight leading-tight">
            {copy.title}
          </h1>
          <p className="text-slate-600 text-base max-w-xl mx-auto leading-relaxed">
            {copy.subtitle}
          </p>
        </section>

        <Link to="/scan" className="btn-primary w-full !min-h-[88px] text-xl sm:text-2xl">
          <QrCode size={32} aria-hidden="true" />
          <span>{copy.scan}</span>
        </Link>

        <section className="surface-card p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-slate-700">{copy.workspace}</h2>
            <button
              type="button"
              onClick={() => enter()}
              className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider px-3 py-1.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100 active:scale-95 transition-all cursor-pointer"
              title="Open selected demo workspace"
            >
              <span>{copy.demoLabel}</span>
              <ArrowRight size={12} aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <RoleCard
              icon={UserRound}
              title={copy.patientTitle}
              description={copy.patientDesc}
              active={role === 'patient'}
              onClick={() => setRole('patient')}
            />
            <RoleCard
              icon={HeartPulse}
              title={copy.caregiverTitle}
              description={copy.caregiverDesc}
              active={role === 'caregiver'}
              onClick={() => setRole('caregiver')}
            />
            <RoleCard
              icon={ShieldCheck}
              title={copy.pharmacistTitle}
              description={copy.pharmacistDesc}
              active={role === 'pharmacist'}
              onClick={() => setRole('pharmacist')}
            />
          </div>

          <PrimaryButton className="w-full" onClick={() => enter()}>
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
  const [starting, setStarting] = useState(false)
  const [found, setFound] = useState(null)
  const [msg, setMsg] = useState('')
  const lang = getLang()

  const copy = {
    en: {
      back: 'Home',
      tag: 'QR Scanner',
      title: 'Scan Your Medicine QR',
      subtitle: 'Hold the ChitraRx QR sticker steady inside the camera frame.',
      open: 'Open Camera Scanner',
      starting: 'Starting camera...',
      stop: 'Stop Camera',
      demoHeading: 'Try demo medicines',
      sampleBadge: 'Sample Data',
      disclaimer: 'Demo prototype with sample data. Not for real medication decisions.'
    },
    ta: {
      back: 'முகப்பு',
      tag: 'QR ஸ்கேனர்',
      title: 'மருந்து QR ஸ்கேன் செய்யவும்',
      subtitle: 'மருந்து ஸ்டிக்கரில் உள்ள QR குறியீட்டை கேமரா சட்டகத்திற்குள் நேராகப் பிடிக்கவும்.',
      open: 'கேமரா ஸ்கேனரைத் திற',
      starting: 'கேமரா தொடங்குகிறது...',
      stop: 'கேமராவை நிறுத்து',
      demoHeading: 'மாதிரி மருந்துகளைப் பார்க்க',
      sampleBadge: 'மாதிரி தரவு',
      disclaimer: 'மாதிரித் தரவுகளுடன் கூடிய டெமோ மட்டுமே. உண்மையான மருத்துவ முடிவுகளுக்கு அல்ல.'
    }
  }[lang]

  useEffect(() => {
    if (!on) return
    let stream, timer, navTimer, stopped = false
    setStarting(true)
    setMsg('')
    setFound(null)
    const canvas = document.createElement('canvas')

    const tick = () => {
      const v = video.current
      if (v?.videoWidth) {
        setStarting(false)
        canvas.width = v.videoWidth
        canvas.height = v.videoHeight
        const ctx = canvas.getContext('2d')
        ctx.drawImage(v, 0, 0)
        const hit = jsQR(ctx.getImageData(0, 0, canvas.width, canvas.height).data, canvas.width, canvas.height)
        if (hit) {
          const med = getMeds().find(m => m.id === hit.data)
          if (med) {
            setFound(med)
            stream?.getTracks().forEach(t => t.stop())
            navTimer = setTimeout(() => go('/patient/' + med.id), 600)
            return
          }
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
      .catch(() => {
        setStarting(false)
        setOn(false)
        setMsg('Camera access was blocked or unavailable. Allow camera permission in your browser, or tap a demo medicine below.')
      })

    return () => {
      stopped = true
      clearTimeout(timer)
      clearTimeout(navTimer)
      stream?.getTracks().forEach(t => t.stop())
    }
  }, [on, go])

  return (
    <Layout>
      <div className="space-y-5">
        <div className="flex items-center justify-between">
          <BackButton to="/" label={copy.back} />
          <span className="text-xs font-bold text-slate-500">{copy.tag}</span>
        </div>

        <section className="surface-card p-5 space-y-4">
          <div className="text-center space-y-1">
            <h1 className="text-2xl font-extrabold text-slate-900">{copy.title}</h1>
            <p className="text-sm text-slate-600">{copy.subtitle}</p>
          </div>

          {found ? (
            <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-center space-y-2">
              <CheckCircle2 size={36} className="mx-auto text-emerald-700" aria-hidden="true" />
              <div className="font-extrabold text-lg">{found.name}</div>
              <p className="text-xs font-semibold">Opening medicine instructions...</p>
            </div>
          ) : on ? (
            <div className="relative rounded-2xl overflow-hidden bg-slate-900 aspect-video">
              <video ref={video} autoPlay muted playsInline className="w-full h-full object-cover" />
              {starting && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-slate-900/75 text-white text-sm font-semibold">
                  <Loader2 size={28} className="animate-spin" aria-hidden="true" />
                  <span>{copy.starting}</span>
                </div>
              )}
              <div className="pointer-events-none absolute inset-6 border-2 border-white/75 rounded-2xl">
                <div className="absolute left-3 right-3 h-0.5 bg-emerald-400 shadow-[0_0_8px_#34d399] animate-scanline" />
              </div>
            </div>
          ) : (
            <PrimaryButton
              className="w-full !py-5 text-lg"
              onClick={() => {
                setMsg('')
                setOn(true)
              }}
            >
              <Camera size={24} aria-hidden="true" />
              <span>{copy.open}</span>
            </PrimaryButton>
          )}

          {msg && (
            <ErrorState
              message={msg}
              onRetry={() => {
                setMsg('')
                setOn(false)
                setTimeout(() => setOn(true), 120)
              }}
            />
          )}

          {on && !found && (
            <button
              type="button"
              onClick={() => setOn(false)}
              className="w-full inline-flex items-center justify-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-slate-900 py-1 min-h-[44px]"
            >
              <RefreshCw size={14} aria-hidden="true" /> {copy.stop}
            </button>
          )}
        </section>

        <section className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <h2 className="text-sm font-bold text-slate-700">{copy.demoHeading}</h2>
            <span className="text-[11px] font-bold uppercase tracking-wider text-amber-800 bg-amber-50 px-2.5 py-0.5 rounded-full border border-amber-200">
              {copy.sampleBadge}
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {getMeds().slice(0, 3).map(m => (
              <Link
                key={m.id}
                to={'/patient/' + m.id}
                className="surface-card p-4 flex items-center gap-3 hover:border-[#0f766e] transition-all min-h-[68px]"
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

        <p className="text-center text-xs text-slate-500">{copy.disclaimer}</p>
      </div>
    </Layout>
  )
}