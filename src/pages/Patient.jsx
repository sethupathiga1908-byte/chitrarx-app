import { useEffect, useRef, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { Sun, CloudSun, Moon, Utensils, Volume2, Check, Mic, Camera, ShieldCheck, ArrowLeft, AlertTriangle } from 'lucide-react'
import { getMeds, status, take, speech, read, write, SLOTS, TAGS } from '../services/storage.js'

const ICONS = { morning: Sun, noon: CloudSun, night: Moon }
const RESULTS = {
  Matched: ['bg-teal-50 border-teal-200 text-teal-800', 'Matched. Still check the name on the pack.'],
  Uncertain: ['bg-amber-50 border-amber-200 text-amber-800', 'Uncertain. Ask your caregiver. உதவி கேளுங்கள்.'],
  Mismatch: ['bg-red-50 border-red-200 text-red-800', 'Mismatch warning. Do not take. எடுக்க வேண்டாம்.']
}

export default function Patient() {
  const { id } = useParams()
  const [, refresh] = useState(0)
  const [lang, setLang] = useState('ta')
  const [check, setCheck] = useState(null)
  const [demo, setDemo] = useState(false)
  const [rec, setRec] = useState(null)
  const [note, setNote] = useState('')
  const video = useRef(null)
  const m = getMeds().find(x => x.id === id)

  useEffect(() => {
    if (check !== 'open') return
    let stream, stopped = false
    navigator.mediaDevices?.getUserMedia({ video: { facingMode: 'environment' } }).then(s => {
      if (stopped) return s.getTracks().forEach(t => t.stop())
      stream = s
      if (video.current) video.current.srcObject = s
    }).catch(() => setNote('Camera not available.'))
    return () => {
      stopped = true
      stream?.getTracks().forEach(t => t.stop())
    }
  }, [check])

  if (!m) return (
    <div className="max-w-md mx-auto p-6 text-center card space-y-4 mt-8">
      <p className="text-lg font-semibold text-slate-700">Medicine not found on this device.</p>
      <Link to="/scan" className="btn w-full">Scan Again</Link>
    </div>
  )

  const tag = TAGS[m.tag]
  const hour = new Date().getHours()
  const due = m.slots.find(s => status(m.id, s) !== 'Taken' && (demo || (hour >= SLOTS[s].hour - 1 && hour < SLOTS[s].hour + 2)))
  const expired = m.expiry < new Date().toLocaleDateString('en-CA')
  const blocked = expired || check === 'Mismatch' || check === 'Uncertain'

  const listen = () => {
    if (!window.speechSynthesis) return setNote('Audio is not supported in this browser.')
    setNote('')
    window.speechSynthesis.cancel()

    const rawText = speech(m, lang)
    const clearText = rawText.replace(/,/g, ', ').replace(/\./g, '. ')

    const u = new SpeechSynthesisUtterance(clearText)
    const targetLang = lang === 'ta' ? 'ta-IN' : 'en-IN'
    u.lang = targetLang
    u.rate = lang === 'ta' ? 0.72 : 0.82
    u.pitch = 1.0
    u.volume = 1.0

    const voices = window.speechSynthesis.getVoices()
    const preferred =
      voices.find(v => v.lang.toLowerCase() === targetLang.toLowerCase() && (v.name.includes('Pallavi') || v.name.includes('Valluvar'))) ||
      voices.find(v => v.lang.toLowerCase() === targetLang.toLowerCase()) ||
      voices.find(v => v.lang.toLowerCase().startsWith(lang))

    if (preferred) {
      u.voice = preferred
    } else if (lang === 'ta') {
      setNote('Tamil voice not found on this device. Try Microsoft Edge or install Tamil speech pack.')
    }

    window.speechSynthesis.speak(u)
  }

  const record = async () => {
    if (rec) {
      rec.stop()
      return setRec(null)
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const r = new MediaRecorder(stream), parts = []
      r.ondataavailable = e => parts.push(e.data)
      r.onstop = () => {
        stream.getTracks().forEach(t => t.stop())
        const f = new FileReader()
        f.onload = () => {
          if (!write('voice_' + id, f.result)) setNote('Recording too large to save.')
          refresh(n => n + 1)
        }
        f.readAsDataURL(new Blob(parts, { type: r.mimeType }))
      }
      r.start()
      setRec(r)
    } catch {
      setNote('Microphone not available.')
    }
  }

  const voice = read('voice_' + id, null)

  return (
    <div className="max-w-lg mx-auto px-4 pb-10 space-y-5">
      {/* Top Bar */}
      <div className="flex items-center justify-between pt-2">
        <Link to="/scan" className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-[#0F766E]">
          <ArrowLeft size={18} /> Back to Scan
        </Link>
        <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full bg-teal-50 text-[#0F766E] border border-teal-200/70">
          <ShieldCheck size={15} /> Pharmacist Verified
        </span>
      </div>

      {/* Main Medicine Hero Card */}
      <div className="card p-0 overflow-hidden border-2" style={{ borderColor: `${tag.color}55` }}>
        <div className="p-6 text-center" style={{ backgroundColor: `${tag.color}12` }}>
          <svg viewBox="0 0 200 76" className="w-48 mx-auto mb-3 drop-shadow-sm" role="img" aria-label="Blister pack illustration">
            <rect width="200" height="76" rx="14" fill="#E7E5E4" />
            {[30, 77, 124, 171].map(x => (
              <g key={x}>
                <circle cx={x} cy="22" r="13" fill="#FFFFFF" />
                <circle cx={x} cy="54" r="13" fill="#FFFFFF" />
              </g>
            ))}
          </svg>
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-white shadow-sm text-5xl mb-3" style={{ color: tag.color }}>
            {tag.symbol}
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">{m.name}</h1>
          <p className="text-lg font-medium text-slate-600 mt-1">{m.dose} • {m.route}</p>
        </div>

        {/* Visual Timing Slots */}
        <div className="p-5 bg-white space-y-4">
          <div className="grid grid-cols-3 gap-3">
            {m.slots.map(s => {
              const I = ICONS[s]
              const st = status(m.id, s)
              const isTaken = st === 'Taken'
              return (
                <div
                  key={s}
                  className={`rounded-2xl p-3 text-center border transition-all ${
                    isTaken ? 'bg-green-50 border-green-200' : 'bg-amber-50/60 border-amber-200/70'
                  }`}
                >
                  <I size={36} className={`mx-auto mb-1 ${isTaken ? 'text-green-600' : 'text-amber-600'}`} />
                  <div className="text-sm font-bold text-slate-800">{SLOTS[s].ta}</div>
                  <div className={`text-xs font-semibold mt-0.5 ${isTaken ? 'text-green-700' : 'text-amber-700'}`}>
                    {isTaken ? '✓ Taken' : 'Pending'}
                  </div>
                </div>
              )
            })}
          </div>

          {/* Food Rule Banner */}
          <div className="flex items-center justify-center gap-3 py-3 px-4 rounded-2xl bg-amber-50 border border-amber-200/80 text-amber-900 font-bold text-lg">
            <Utensils size={20} className={m.food === 'before' ? 'opacity-40' : 'text-amber-600'} />
            <span>{m.food === 'before' ? '● → 🍽️' : '🍽️ → ●'}</span>
            <span>உணவுக்கு {m.food === 'after' ? 'பின்' : 'முன்'}</span>
          </div>
        </div>
      </div>

      {/* Audio & Language Controls */}
      <div className="card p-3 flex items-center gap-2">
        <div className="flex bg-stone-100 p-1 rounded-2xl flex-1">
          <button
            className={`flex-1 py-2.5 rounded-xl text-sm font-bold transition-all ${
              lang === 'ta' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'
            }`}
            onClick={() => setLang('ta')}
            aria-pressed={lang === 'ta'}
          >
            தமிழ்
          </button>
          <button
            className={`flex-1 py-2.5 rounded-xl text-sm font-bold transition-all ${
              lang === 'en' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500'
            }`}
            onClick={() => setLang('en')}
            aria-pressed={lang === 'en'}
          >
            English
          </button>
        </div>
        <button className="btn px-6 py-3" onClick={listen}>
          <Volume2 size={20} /> Listen
        </button>
      </div>

      {/* Expired Warning */}
      {expired && (
        <div role="alert" className="flex items-center gap-3 p-4 rounded-2xl bg-red-50 border border-red-200 text-red-800 font-bold">
          <AlertTriangle size={24} className="shrink-0" />
          Expired medicine. Do not take. எடுக்க வேண்டாம்.
        </div>
      )}

      {/* Main Confirmation Button */}
      <div className="space-y-2.5">
        <button
          className="btn w-full !bg-emerald-700 hover:!bg-emerald-800 !min-h-[72px] text-xl shadow-md"
          disabled={!due || blocked}
          onClick={() => { take(m.id, due); refresh(n => n + 1) }}
        >
          <Check size={28} strokeWidth={3} /> I Took This Medicine
        </button>

        {!due && (
          <p className="text-center text-sm text-slate-500 px-2">
            Nothing scheduled right now. Missed a dose? Ask your pharmacist — do not double it.
          </p>
        )}

        <label className="flex items-center justify-center gap-2 text-xs text-slate-500 cursor-pointer pt-1">
          <input type="checkbox" className="rounded accent-[#0F766E]" checked={demo} onChange={e => setDemo(e.target.checked)} />
          Demo: ignore time window
        </label>
      </div>

      {/* Blister Pack Verification */}
      <div className="card space-y-3">
        <button className="btn2 w-full py-3.5" onClick={() => setCheck('open')}>
          <Camera size={20} className="text-[#0F766E]" /> Check Blister Pack
        </button>
        {check === 'open' && (
          <div className="space-y-3 pt-1">
            <video ref={video} autoPlay muted playsInline className="w-full rounded-2xl bg-slate-900 aspect-video object-cover" />
            <p className="text-xs text-slate-500 text-center">Demo preview: choose a simulated verification result.</p>
            <div className="grid grid-cols-3 gap-2">
              {Object.keys(RESULTS).map(k => (
                <button key={k} className="btn2 text-xs py-2.5" onClick={() => setCheck(k)}>{k}</button>
              ))}
            </div>
          </div>
        )}
        {RESULTS[check] && (
          <div role="alert" className={`p-4 rounded-2xl border font-bold text-center ${RESULTS[check][0]}`}>
            {RESULTS[check][1]}
          </div>
        )}
      </div>

      {/* Family Voice Note */}
      <div className="card space-y-3">
        <button className="btn2 w-full py-3.5" onClick={record}>
          <Mic size={20} className={rec ? 'text-red-600 animate-pulse' : 'text-[#0F766E]'} />
          {rec ? 'Stop & Save Voice Note' : 'Record Family Voice Note'}
        </button>
        {voice && <audio controls src={voice} className="w-full rounded-xl" />}
      </div>

      {note && (
        <p role="status" className="text-sm text-center font-medium text-amber-800 bg-amber-50 p-3 rounded-2xl border border-amber-200">
          {note}
        </p>
      )}
    </div>
  )
}