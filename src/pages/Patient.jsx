import { useEffect, useRef, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import {
  Sun,
  CloudSun,
  Moon,
  Utensils,
  Check,
  Mic,
  Camera,
  AlertTriangle,
  ShieldCheck,
  CheckCircle2,
  Clock
} from 'lucide-react'
import { getMeds, status, take, speech, read, write, SLOTS, TAGS } from '../services/storage.js'
import { fetchMedicines, logDose, decrementStock } from '../services/supabase.js'
import Layout from '../components/Layout.jsx'
import { BackButton, MedicineCard, PrimaryButton, SecondaryButton, VoiceButton, EmptyState } from '../components/ui.jsx'

const ICONS = { morning: Sun, noon: CloudSun, night: Moon }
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
  const video = useRef(null)

  const localMed = getMeds().find(x => x.id === id)
  const m = remoteMed || localMed

  useEffect(() => {
    let active = true
    setLoading(true)
    fetchMedicines()
      .then(list => {
        if (!active) return
        const found = list.find(x => x.id === id)
        if (found) setRemoteMed(found)
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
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
  const due = slots.find(
    s => status(m.id, s) !== 'Taken' && (demo || (hour >= SLOTS[s].hour - 1 && hour < SLOTS[s].hour + 2))
  )
  const expired = m.expiry < new Date().toLocaleDateString('en-CA')
  const blocked = expired || check === 'Mismatch' || check === 'Uncertain'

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
      <div className="space-y-5 max-w-lg mx-auto">
        <div className="flex items-center justify-between gap-2">
          <BackButton to="/scan" label={lang === 'ta' ? 'ஸ்கேனர்' : 'Back to Scan'} />
          <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full bg-[#e6f4f1] text-[#0f766e] border border-[#0f766e]/15">
            <ShieldCheck size={14} aria-hidden="true" />
            {lang === 'ta' ? 'மாதிரி அட்டை' : 'Demo Label'}
          </span>
        </div>

        <MedicineCard symbol={tag.symbol} color={tag.color} name={m.name} dose={m.dose} route={m.route}>
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-2.5">
              {slots.map(s => {
                const I = ICONS[s]
                const isTaken = status(m.id, s) === 'Taken'
                return (
                  <div
                    key={s}
                    className={`rounded-2xl p-3 text-center border ${
                      isTaken ? 'bg-emerald-50 border-emerald-200' : 'bg-amber-50/70 border-amber-200'
                    }`}
                  >
                    <I
                      size={32}
                      className={`mx-auto mb-1 ${isTaken ? 'text-emerald-700' : 'text-amber-700'}`}
                      aria-hidden="true"
                    />
                    <div className="text-sm font-bold text-slate-900">
                      {lang === 'ta' ? SLOTS[s].ta : SLOTS[s].en}
                    </div>
                    <div
                      className={`inline-flex items-center gap-1 text-[11px] font-bold mt-1 ${
                        isTaken ? 'text-emerald-800' : 'text-amber-800'
                      }`}
                    >
                      {isTaken ? (
                        <>
                          <CheckCircle2 size={12} aria-hidden="true" />
                          <span>{lang === 'ta' ? 'எடுக்கப்பட்டது' : 'Confirmed'}</span>
                        </>
                      ) : (
                        <>
                          <Clock size={12} aria-hidden="true" />
                          <span>{lang === 'ta' ? 'நினைவூட்டல்' : 'Reminder'}</span>
                        </>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>

            <div className="flex items-center justify-center gap-3 py-3.5 px-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-950 font-bold text-lg">
              <Utensils
                size={20}
                className={m.food === 'before' ? 'opacity-45' : 'text-amber-700'}
                aria-hidden="true"
              />
              <span>
                {lang === 'ta'
                  ? `உணவுக்கு ${m.food === 'after' ? 'பின்' : 'முன்'}`
                  : m.food === 'after'
                    ? 'After food'
                    : 'Before food'}
              </span>
            </div>
          </div>
        </MedicineCard>

        <div className="surface-card p-3 space-y-3">
          <div className="grid grid-cols-2 gap-2 bg-[#f3f1ec] p-1 rounded-2xl" role="group" aria-label="Instruction language">
            <button
              type="button"
              onClick={() => switchLang('ta')}
              aria-pressed={lang === 'ta'}
              className={`py-2.5 rounded-xl text-sm font-bold transition-all min-h-[44px] ${
                lang === 'ta' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
              }`}
            >
              தமிழ்
            </button>
            <button
              type="button"
              onClick={() => switchLang('en')}
              aria-pressed={lang === 'en'}
              className={`py-2.5 rounded-xl text-sm font-bold transition-all min-h-[44px] ${
                lang === 'en' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
              }`}
            >
              English
            </button>
          </div>
          <VoiceButton
            label={lang === 'ta' ? 'குரலில் கேட்க' : 'Listen to Instructions'}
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
              logDose(m.id, due, 'Taken')
              decrementStock(m.id)
              refresh(n => n + 1)
            }}
          >
            <Check size={26} strokeWidth={3} aria-hidden="true" />
            <span>{lang === 'ta' ? 'இந்த மருந்தை எடுத்தேன்' : 'I Took This Medicine'}</span>
          </PrimaryButton>
          {!due && (
            <p className="text-center text-xs text-slate-600 px-2">
              No dose is scheduled right now. If you missed a dose, ask your pharmacist — do not double it.
            </p>
          )}
          <label className="flex items-center justify-center gap-2 text-xs text-slate-600 cursor-pointer pt-1 min-h-[36px]">
            <input
              type="checkbox"
              className="accent-[#0f766e]"
              checked={demo}
              onChange={e => setDemo(e.target.checked)}
            />
            Demo: allow confirming outside time window
          </label>
        </div>

        <div className="surface-card p-4 space-y-3">
          <SecondaryButton className="w-full" onClick={() => setCheck('open')}>
            <Camera size={18} className="text-[#0f766e]" aria-hidden="true" />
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
              <p className="text-xs text-slate-500 text-center">Demo preview: choose a simulated check result.</p>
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

        <div className="surface-card p-4 space-y-3">
          <SecondaryButton className="w-full" onClick={record}>
            <Mic size={18} className={rec ? 'text-rose-600' : 'text-[#0f766e]'} aria-hidden="true" />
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
            className="text-xs text-center font-semibold text-amber-900 bg-amber-50 p-3 rounded-2xl border border-amber-200"
          >
            {note}
          </p>
        )}

        <p className="text-center text-xs text-slate-500 px-2">
          Demo prototype with sample data. Always follow your licensed doctor or pharmacist’s advice.
        </p>
      </div>
    </Layout>
  )
}