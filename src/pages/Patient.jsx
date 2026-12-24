import { useEffect, useRef, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { Sun, CloudSun, Moon, Utensils, Volume2, Check, Mic, Camera } from 'lucide-react'
import { getMeds, status, take, speech, read, write, SLOTS, TAGS } from '../services/storage.js'

const ICONS = { morning: Sun, noon: CloudSun, night: Moon }
const RESULTS = {
  Matched: ['text-teal', 'Matched. Still check the name on the pack.'],
  Uncertain: ['text-amber', 'Uncertain. Ask your caregiver. உதவி கேளுங்கள்.'],
  Mismatch: ['text-coral', 'Mismatch warning. Do not take. எடுக்க வேண்டாம்.']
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
    <p className="card">
      Medicine not found on this device. <Link to="/scan" className="text-teal underline">Scan again</Link>
    </p>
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

  return <>
    <div className="card text-center border-4" style={{ borderColor: tag.color }}>
      <svg viewBox="0 0 200 80" className="w-full max-w-xs mx-auto" role="img" aria-label="Blister pack illustration">
        <rect width="200" height="80" rx="10" fill="#E7E5E4" />
        {[30, 77, 124, 171].map(x => (
          <g key={x}>
            <circle cx={x} cy="24" r="14" fill="#fff" />
            <circle cx={x} cy="58" r="14" fill="#fff" />
          </g>
        ))}
      </svg>
      <div className="text-7xl" style={{ color: tag.color }}>{tag.symbol}</div>
      <h1 className="text-3xl font-extrabold">{m.name}</h1>
      <p className="text-xl">{m.dose}, {m.route}</p>
      <p className="text-teal font-semibold">Pharmacist verified (demo)</p>
      <div className="flex justify-center gap-6 py-3">
        {m.slots.map(s => {
          const I = ICONS[s]
          return (
            <div key={s}>
              <I size={56} className="text-amber mx-auto" />
              <b>{SLOTS[s].ta}</b><br />
              {status(m.id, s)}
            </div>
          )
        })}
      </div>
      <p className="flex justify-center items-center gap-2 text-xl font-bold text-amber">
        {m.food === 'before' && <Utensils size={20} className="opacity-30" />}
        <span>{m.food === 'before' ? '● → 🍽️' : '🍽️ → ●'}</span> உணவுக்கு {m.food === 'after' ? 'பின்' : 'முன்'}
      </p>
    </div>

    <div className="grid grid-cols-3 gap-2">
      <button className="btn2" onClick={() => setLang('ta')} aria-pressed={lang === 'ta'}>{lang === 'ta' && '✓'} தமிழ்</button>
      <button className="btn2" onClick={() => setLang('en')} aria-pressed={lang === 'en'}>{lang === 'en' && '✓'} English</button>
      <button className="btn" onClick={listen}><Volume2 />Listen</button>
    </div>

    {expired && <p role="alert" className="card text-coral font-bold">Expired. Do not take. எடுக்க வேண்டாம்.</p>}

    <button
      className="btn w-full !bg-green-700 !min-h-[80px] text-2xl"
      disabled={!due || blocked}
      onClick={() => { take(m.id, due); refresh(n => n + 1) }}
    >
      <Check size={32} />I Took This Medicine
    </button>

    {!due && <p>Nothing to take now. Missed a dose? Ask your pharmacist. Do not double it.</p>}

    <label className="flex gap-2 text-sm">
      <input type="checkbox" checked={demo} onChange={e => setDemo(e.target.checked)} />
      Demo: ignore time window
    </label>

    <div className="card space-y-3">
      <button className="btn2 w-full" onClick={() => setCheck('open')}><Camera />Check blister pack</button>
      {check === 'open' && <>
        <video ref={video} autoPlay muted playsInline className="w-full rounded-xl" />
        <p>Demo only: no image recognition. Choose a result to preview.</p>
        <div className="grid grid-cols-3 gap-2">
          {Object.keys(RESULTS).map(k => (
            <button key={k} className="btn2" onClick={() => setCheck(k)}>{k}</button>
          ))}
        </div>
      </>}
      {RESULTS[check] && <p role="alert" className={`text-xl font-bold ${RESULTS[check][0]}`}>{RESULTS[check][1]}</p>}
    </div>

    <div className="card space-y-2">
      <button className="btn2 w-full" onClick={record}><Mic />{rec ? 'Stop and save' : 'Record family voice note'}</button>
      {voice && <audio controls src={voice} className="w-full" />}
    </div>

    {note && <p role="status" className="text-amber">{note}</p>}
  </>
}