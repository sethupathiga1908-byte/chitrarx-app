import { useEffect, useRef, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import {
  Sunrise,
  Sun,
  Moon,
  Utensils,
  Pill,
  ArrowRight,
  Check,
  Mic,
  Camera,
  AlertTriangle,
  ShieldCheck,
  CheckCircle2,
  Clock
} from 'lucide-react'
import { getMeds, status, take, speech, read, write, today, SLOTS, TAGS } from '../services/storage.js'
import { supabase, fetchMedicines, logDose, decrementStock } from '../services/supabase.js'
import Layout from '../components/Layout.jsx'
import { BackButton, MedicineCard, PrimaryButton, SecondaryButton, VoiceButton, EmptyState } from '../components/ui.jsx'

const ICONS = { morning: Sunrise, noon: Sun, night: Moon }
const RESULTS = {
  Matched: ['bg-emerald-50 border-emerald-200 text-emerald-900', 'Matched. Still check the printed name on the pack.'],
  Uncertain: ['bg-amber-50 border-amber-200 text-amber-900', 'Uncertain. Please ask your caregiver. உதவி கேளுங்கள்.'],
  Mismatch: ['bg-rose-50 border-rose-200 text-rose-900', 'Mismatch warning. Do not take this tablet. எடுக்க வேண்டாம்.']
}

export default function Patient() {
  const { id } = useParams()
  const [, refresh] = useState(0)
  const [lang, setLang] = useState(() => read('chitrarx_lang', 'ta'))
  const [check, setCheck] = useState(null)
  const [demo, setDemo] = useState(false)
  const [rec, setRec] = useState(null)
  const [note, setNote] = useState('')
  const [remoteMed, setRemoteMed] = useState(null)
  const [loading, setLoading] = useState(true)
  const [remoteTaken, setRemoteTaken] = useState([])
  const video = useRef(null)

  const localMed = getMeds().find(x => x.id === id)
  const m = remoteMed || localMed

  // Live data: read from Supabase on open, then every 10 seconds
  useEffect(() => {
    let active = true
    setLoading(true)
    setRemoteMed(null)
    setRemoteTaken([])

    const load = async () => {
      try {
        const list = await fetchMedicines()
        const found = list.find(x => x.id === id)
        if (active && found) {
          setRemoteMed(found)
          // Keep this one medicine fresh locally so take() uses the latest stock
          const local = getMeds()
          write('meds', local.some(x => x.id === id) ? local.map(x => (x.id === id ? found : x)) : [...local, found])
        }
        if (supabase) {
          const { data, error } = await supabase
            .from('dose_logs')
            .select('slot, status')
            .eq('medicine_id', id)
            .eq('dose_date', today())
          if (active && !error && data) setRemoteTaken(data.filter(r => r.status === 'Taken').map(r => r.slot))
        }
      } catch (err) {
        console.error('Live refresh failed:', err)
      } finally {
        if (active) setLoading(false)
      }
    }

    load()
    const timer = setInterval(load, 10000)
    return () => {
      active = false
      clearInterval(timer)
    }
  }, [id])

  const switchLang = code => {
    setLang(code)
    write('chitrarx_lang', code)
  }

  useEffect(() => {
    if (check !== 'open') return
    let stream, stopped = false
    navigator.mediaDevices
      ?.getUserMedia({ video: { facingMode: 'environment' } })
      .then(s => {
        if (stopped) return s.getTracks().forEach(t => t.stop())
        stream = s
        if (video.current) video.current.srcObject = s
      })
      .catch(() => setNote('Camera not available on this device.'))
    return () => {
      stopped = true
      stream?.getTracks().forEach(t => t.stop())
    }
  }, [check])

  if (loading && !m) {
    return (
      <Layout>
        <div className="space-y-4 max-w-lg mx-auto py-12 text-center">
          <p className="text-sm font-semibold text-slate-600">Loading medicine details...</p>
        </div>
      </Layout>
    )
  }

  if (!m) {
    return (
      <Layout>
        <div className="space-y-4">
          <BackButton to="/scan" label="Back to Scan" />
          <EmptyState
            title="Medicine not found"
            description="Please scan a valid ChitraRx QR sticker or select one of the sample medicines."
            action={<Link to="/scan" className="btn-primary inline-flex">Go to QR Scanner</Link>}
          />
        </div>
      </Layout>
    )
  }

  const tag = TAGS[m.tag] || Object.values(TAGS)[0]
  const slots = Array.isArray(m.slots) ? m.slots : []
  const hour = new Date().getHours()
  const statusOf = s => (remoteTaken.includes(s) ? 'Taken' : status(m.id, s))
  const due = slots.find(
    s => statusOf(s) !== 'Taken' && (demo || (hour >= SLOTS[s].hour - 1 && hour < SLOTS[s].hour + 2))
  )
  const expired = Boolean(m.expiry) && m.expiry < new Date().toLocaleDateString('en-CA')
  const blocked = expired || check === 'Mismatch' || check === 'Uncertain'

  const ta = lang === 'ta'
  const count = /^(\d+) tablets?$/.exec(m.dose)
  const doseText = ta && count ? `${count[1]} ${count[1] === '1' ? 'மாத்திரை' : 'மாத்திரைகள்'}` : m.dose
  const ordered = [...slots].sort((a, b) => SLOTS[a].hour - SLOTS[b].hour)
  const next = ordered.find(s => statusOf(s) !== 'Taken' && hour < SLOTS[s].hour + 2)
  const nextText = next ? SLOTS[next][lang] : ordered[0] && `${ta ? 'நாளை' : 'Tomorrow'} ${SLOTS[ordered[0]][lang]}`
  const STATE = {
    Taken: [CheckCircle2, 'bg-emerald-50 border-emerald-300 text-emerald-900', ta ? 'எடுத்துவிட்டீர்கள்' : 'Taken'],
    Pending: [Clock, 'bg-amber-50 border-amber-300 text-amber-900', ta ? 'இன்னும் எடுக்கவில்லை' : 'Pending'],
    Missed: [AlertTriangle, 'bg-rose-50 border-rose-300 text-rose-900', ta ? 'நேரம் தவறிவிட்டது' : 'Missed']
  }

  const listen = () => {
    if (!window.speechSynthesis) return setNote('Audio is not supported in this browser.')
    setNote('')
    window.speechSynthesis.cancel()
    const rawText = speech(m, lang)
    const u = new SpeechSynthesisUtterance(rawText.replace(/,/g, ', ').replace(/\./g, '. '))
    const targetLang = lang === 'ta' ? 'ta-IN' : 'en-IN'
    u.lang = targetLang
    u.rate = lang === 'ta' ? 0.72 : 0.82
    const voices = window.speechSynthesis.getVoices()
    const preferred =
      voices.find(
        v =>
          v.lang.toLowerCase() === targetLang.toLowerCase() &&
          (v.name.includes('Pallavi') || v.name.includes('Valluvar'))
      ) ||
      voices.find(v => v.lang.toLowerCase() === targetLang.toLowerCase()) ||
      voices.find(v => v.lang.toLowerCase().startsWith(lang))
    if (preferred) u.voice = preferred
    else if (lang === 'ta') {
      setNote('Tamil voice not found on this device. Try Microsoft Edge or install a Tamil speech pack.')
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
      const r = new MediaRecorder(stream)
      const parts = []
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
    <Layout>
      <div className="space-y-5 max-w-lg mx-auto" lang={lang}>
        <div className="flex items-center justify-between gap-2">
          <BackButton to="/scan" label={lang === 'ta' ? 'ஸ்கேனர்' : 'Back to Scan'} />
          <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full bg-teal-50 text-teal border border-teal/15">
            <ShieldCheck size={14} aria-hidden="true" />
            {lang === 'ta' ? 'மாதிரி அட்டை' : 'Demo Label'}
          </span>
        </div>

        <MedicineCard symbol={tag.symbol} color={tag.color} name={m.name}>
          <div className="space-y-4">
            <div className="text-center p-4 rounded-2xl bg-teal-50 border border-teal-200">
              <p className="text-base font-bold text-slate-700">{ta ? 'ஒரு முறைக்கு எவ்வளவு?' : 'Prescribed dose'}</p>
              <p className="flex items-center justify-center gap-3 text-4xl font-extrabold text-teal"><Pill size={36} aria-hidden="true" />{doseText}</p>
              <p className="text-base mt-1">{ta ? 'எடுக்கும் முறை' : 'How to take'}: <b>{ta && m.route === 'By mouth' ? 'வாய் வழியாக' : m.route}</b></p>
            </div>
            <h2 className="text-lg font-extrabold text-center">{ta ? 'எப்போது எடுக்க வேண்டும்?' : 'When to take'}</h2>
            <div className="grid grid-cols-3 gap-2.5">
              {ordered.map(s => {
                const I = ICONS[s]
                const [Mark, style, text] = STATE[statusOf(s)]
                return (
                  <div key={s} className={`rounded-2xl p-2 text-center border-2 ${style}`}>
                    <I size={40} className="mx-auto mb-1" aria-hidden="true" />
                    <div className="text-lg font-extrabold">{SLOTS[s][lang]}</div>
                    <Mark size={20} className="mx-auto mt-1" aria-hidden="true" />
                    <div className="text-sm font-bold">{text}</div>
                  </div>
                )
              })}
            </div>

            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-950 text-center font-extrabold text-2xl">
              {m.food === 'before' || m.food === 'after' ? (
                <>
                  <div className="flex items-center justify-center gap-3 mb-1" aria-hidden="true">
                    {m.food === 'before' ? <><Pill size={36} /><ArrowRight /><Utensils size={36} /></> : <><Utensils size={36} /><ArrowRight /><Pill size={36} /></>}
                  </div>
                  {ta ? (m.food === 'after' ? 'உணவுக்குப் பிறகு' : 'உணவுக்கு முன்') : (m.food === 'after' ? 'After food' : 'Before food')}
                </>
              ) : (ta ? 'மருந்தாளரிடம் கேளுங்கள்' : 'Ask your pharmacist')}
            </div>
            {!expired && nextText && (
              <p className="text-center text-lg">{ta ? 'அடுத்த மருந்து நேரம்' : 'Next scheduled dose'}: <b>{nextText}</b></p>
            )}
          </div>
        </MedicineCard>

        <div className="bento-card p-3 space-y-3">
          <div className="grid grid-cols-2 gap-2 bg-cream p-1 rounded-2xl" role="group" aria-label="Instruction language">
            <button
              type="button"
              onClick={() => switchLang('ta')}
              aria-pressed={lang === 'ta'}
              className={`py-2.5 rounded-xl text-lg font-bold transition-all min-h-[52px] ${
                lang === 'ta' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
              }`}
            >
              தமிழ்
            </button>
            <button
              type="button"
              onClick={() => switchLang('en')}
              aria-pressed={lang === 'en'}
              className={`py-2.5 rounded-xl text-lg font-bold transition-all min-h-[52px] ${
                lang === 'en' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
              }`}
            >
              English
            </button>
          </div>
          <VoiceButton
            label={lang === 'ta' ? 'குரலில் கேட்கவும்' : 'Listen to Instructions'}
            onClick={listen}
          />
        </div>

        {expired && (
          <div
            role="alert"
            className="flex items-center gap-3 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-900 font-bold"
          >
            <AlertTriangle size={22} className="shrink-0 text-rose-600" aria-hidden="true" />
            <span>Expired medicine. Do not take. எடுக்க வேண்டாம்.</span>
          </div>
        )}

        <div className="space-y-2.5">
          <PrimaryButton
            className="w-full !min-h-[68px] text-xl !bg-emerald-700 hover:!bg-emerald-800"
            disabled={!due || blocked}
            onClick={() => {
              take(m.id, due)
              logDose(m.id, due, 'Taken').catch(() => {})
              decrementStock(m.id).catch(() => {})
              setRemoteTaken(prev => [...new Set([...prev, due])])
              refresh(n => n + 1)
            }}
          >
            <Check size={26} strokeWidth={3} aria-hidden="true" />
            <span>{lang === 'ta' ? 'மருந்து எடுத்துவிட்டேன்' : 'Mark as Taken'}</span>
          </PrimaryButton>
          {!due && (
            <p className="text-center text-base text-slate-700 px-2">
              {ta ? 'இப்போது மருந்து நேரம் இல்லை. தவறவிட்டிருந்தால் மருந்தாளரிடம் கேளுங்கள். இரண்டு மடங்கு எடுக்க வேண்டாம்.' : 'No dose is due now. If you missed one, ask your pharmacist. Do not take a double dose.'}
            </p>
          )}
          <label className="flex items-center justify-center gap-2 text-sm text-slate-600 cursor-pointer pt-1 min-h-[36px]">
            <input
              type="checkbox"
              className="accent-teal"
              checked={demo}
              onChange={e => setDemo(e.target.checked)}
            />
            Demo: allow confirming outside time window
          </label>
        </div>

        <div className="bento-card p-4 space-y-3">
          <SecondaryButton className="w-full" onClick={() => setCheck('open')}>
            <Camera size={18} className="text-teal" aria-hidden="true" />
            <span>{lang === 'ta' ? 'மருந்து அட்டையை சரிபார்' : 'Check Blister Pack'}</span>
          </SecondaryButton>
          {check === 'open' && (
            <div className="space-y-3">
              <video
                ref={video}
                autoPlay
                muted
                playsInline
                className="w-full rounded-2xl bg-slate-900 aspect-video object-cover"
              />
              <p className="text-sm text-slate-500 text-center">Demo preview: choose a simulated check result.</p>
              <div className="grid grid-cols-3 gap-2">
                {Object.keys(RESULTS).map(k => (
                  <SecondaryButton key={k} className="!py-2 text-xs" onClick={() => setCheck(k)}>
                    {k}
                  </SecondaryButton>
                ))}
              </div>
            </div>
          )}
          {RESULTS[check] && (
            <div
              role="alert"
              className={`p-3.5 rounded-2xl border font-bold text-sm text-center ${RESULTS[check][0]}`}
            >
              {RESULTS[check][1]}
            </div>
          )}
        </div>

        <div className="bento-card p-4 space-y-3">
          <SecondaryButton className="w-full" onClick={record}>
            <Mic size={18} className={rec ? 'text-rose-600' : 'text-teal'} aria-hidden="true" />
            <span>
              {rec
                ? 'Stop & Save Voice Note'
                : lang === 'ta'
                  ? 'குடும்பக் குரல் குறிப்பு பதிவு'
                  : 'Record Family Voice Note'}
            </span>
          </SecondaryButton>
          {voice && <audio controls src={voice} className="w-full rounded-xl" />}
        </div>

        {note && (
          <p
            role="status"
            className="text-base text-center font-semibold text-amber-900 bg-amber-50 p-3 rounded-2xl border border-amber-200"
          >
            {note}
          </p>
        )}

        <p className="text-center text-sm text-slate-500 px-2">
          Demo prototype with sample data. Always follow your licensed doctor or pharmacist’s advice.
        </p>
      </div>
    </Layout>
  )
}