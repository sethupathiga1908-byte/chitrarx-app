import { useEffect, useState } from 'react'
import { Navigate, Link } from 'react-router-dom'
import { QRCodeSVG } from 'qrcode.react'
import { Upload, Printer, Eye, AlertTriangle, ChevronRight, ShieldCheck, Pencil } from 'lucide-react'
import { getMeds, addMed, read, SLOTS, TAGS, INTERACTIONS } from '../services/storage.js'
import { saveMedicine } from '../services/supabase.js'
import Layout from '../components/Layout.jsx'
import { BackButton, PrimaryButton, SecondaryButton, StepIndicator } from '../components/ui.jsx'

const STEPS = [
  'Upload Prescription',
  'Medicine & Strength',
  'Dosage & Route',
  'Schedule & Food',
  'Symbol, Stock & Expiry',
  'Review & Publish'
]

const DRAFT_KEY = 'chitrarx_pharmacist_draft'
const BLANK = { name: '', dose: '', route: 'By mouth', food: '', slots: [], tag: 0, stock: 30, expiry: '' }

export default function Pharmacist() {
  const [step, setStep] = useState(0)
  const [f, setF] = useState(() => {
    try {
      return JSON.parse(sessionStorage.getItem(DRAFT_KEY)) || BLANK
    } catch {
      return BLANK
    }
  })
  const [ok, setOk] = useState(false)
  const [image, setImage] = useState('')
  const [sel, setSel] = useState(() => getMeds()[0])

  useEffect(() => {
    sessionStorage.setItem(DRAFT_KEY, JSON.stringify(f))
  }, [f])

  if (read('role') !== 'pharmacist') return <Navigate to="/" />

  const set = patch => {
    setF(prev => ({ ...prev, ...patch }))
    setOk(false)
  }

  const upload = e => {
    const file = e.target.files[0]
    if (!file) return
    setImage(URL.createObjectURL(file))
    set({ ...BLANK, name: 'Atorvastatin 10mg', dose: '1 tablet', slots: ['night'] })
  }

  const low = f.name.toLowerCase()
  const warnings = INTERACTIONS.flatMap(([a, b, why]) =>
    getMeds().flatMap(m => {
      const old = m.name.toLowerCase()
      return (low.includes(a) && old.includes(b)) || (low.includes(b) && old.includes(a))
        ? [`${f.name} + ${m.name}: ${why}`]
        : []
    })
  )

  const canNext = [
    true,
    Boolean(f.name.trim()),
    Boolean(f.dose.trim() && f.route.trim()),
    Boolean(f.food && f.slots.length > 0),
    Boolean(Number(f.stock) > 0 && f.expiry),
    Boolean(ok && f.name.trim() && f.dose.trim() && f.food && f.slots.length && f.expiry && Number(f.stock) > 0)
  ][step]

  const publish = async () => {
    const created = addMed({
      ...f,
      id: `chitra-rx-${crypto.randomUUID().slice(0, 8)}`,
      stock: Number(f.stock),
      total: Number(f.stock)
    })
    await saveMedicine(created)
    console.log('Published to ChitraRx & Supabase:', created)
    setSel(created)
    setF(BLANK)
    setOk(false)
    setImage('')
    setStep(0)
    sessionStorage.removeItem(DRAFT_KEY)
  }

  const reviewRow = (label, value, targetStep) => (
    <div className="flex items-start justify-between gap-3 py-2.5 border-b border-[#e5e2dc] last:border-b-0">
      <div className="min-w-0">
        <div className="text-xs font-semibold text-slate-500">{label}</div>
        <div className="text-sm font-bold text-slate-900 break-words">{value}</div>
      </div>
      <button
        type="button"
        onClick={() => setStep(targetStep)}
        className="inline-flex items-center gap-1 text-xs font-bold text-[#0f766e] hover:underline shrink-0 py-1 px-2 rounded-lg"
      >
        <Pencil size={12} aria-hidden="true" /> Edit
      </button>
    </div>
  )

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between gap-2">
          <BackButton
            label={step === 0 ? 'Home' : 'Previous Step'}
            onClick={step === 0 ? undefined : () => setStep(s => s - 1)}
            to={step === 0 ? '/' : undefined}
          />
          <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full bg-[#e6f4f1] text-[#0f766e] border border-[#0f766e]/15">
            <ShieldCheck size={14} aria-hidden="true" /> Pharmacist Studio
          </span>
        </div>

        <section className="surface-card p-6 space-y-6">
          <div className="space-y-3">
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900">Add Medicine Plan</h1>
              <p className="text-xs text-slate-500 mt-0.5">All entered values are saved automatically while you move between steps.</p>
            </div>
            <StepIndicator steps={STEPS} current={step} />
          </div>

          {step === 0 && (
            <div className="space-y-4">
              <label className="block space-y-2">
                <span className="text-sm font-bold text-slate-700 flex items-center gap-1.5">
                  <Upload size={16} className="text-[#0f766e]" aria-hidden="true" /> Prescription Image (Optional)
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={upload}
                  className="block w-full text-sm text-slate-600 file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-bold file:bg-[#e6f4f1] file:text-[#0f766e] hover:file:bg-[#d1fae5]"
                />
              </label>
              {image && (
                <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 space-y-2">
                  <img src={image} alt="Uploaded prescription" className="max-h-56 rounded-xl mx-auto" />
                  <p className="text-xs font-semibold text-amber-900 text-center">
                    Simulated demo values were prefilled. Please review and confirm every field in the next steps.
                  </p>
                </div>
              )}
              <p className="text-xs text-slate-500">You can skip uploading and enter medicine details manually.</p>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-4">
              <label className="block space-y-1.5">
                <span className="text-sm font-bold text-slate-700">Medicine name and strength</span>
                <input
                  type="text"
                  placeholder="e.g. Metformin 500mg"
                  value={f.name}
                  onChange={e => set({ name: e.target.value })}
                />
              </label>
              <p className="text-xs text-slate-500">Include both the medicine name and strength exactly as written on the prescription.</p>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <label className="block space-y-1.5">
                <span className="text-sm font-bold text-slate-700">Dosage</span>
                <input
                  type="text"
                  placeholder="e.g. 1 tablet"
                  value={f.dose}
                  onChange={e => set({ dose: e.target.value })}
                />
              </label>
              <label className="block space-y-1.5">
                <span className="text-sm font-bold text-slate-700">Administration route</span>
                <input
                  type="text"
                  placeholder="e.g. By mouth"
                  value={f.route}
                  onChange={e => set({ route: e.target.value })}
                />
              </label>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5">
              <label className="block space-y-1.5">
                <span className="text-sm font-bold text-slate-700">Food instruction</span>
                <select value={f.food} onChange={e => set({ food: e.target.value })}>
                  <option value="">Select food timing...</option>
                  <option value="before">Before food (உணவுக்கு முன்)</option>
                  <option value="after">After food (உணவுக்கு பின்)</option>
                </select>
              </label>

              <div className="space-y-2">
                <span className="text-sm font-bold text-slate-700 block">Daily schedule</span>
                <div className="flex flex-wrap gap-2.5">
                  {Object.keys(SLOTS).map(s => {
                    const checked = f.slots.includes(s)
                    return (
                      <label
                        key={s}
                        className={`flex items-center gap-2 px-4 py-3 rounded-2xl border cursor-pointer text-sm font-bold min-h-[48px] transition-colors ${
                          checked ? 'bg-[#e6f4f1] border-[#0f766e] text-[#0f766e]' : 'bg-white border-[#e5e2dc] text-slate-700'
                        }`}
                      >
                        <input
                          type="checkbox"
                          className="accent-[#0f766e]"
                          checked={checked}
                          onChange={e =>
                            set({ slots: e.target.checked ? [...f.slots, s] : f.slots.filter(x => x !== s) })
                          }
                        />
                        {SLOTS[s].en}
                      </label>
                    )
                  })}
                </div>
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-5">
              <div className="space-y-2">
                <span className="text-sm font-bold text-slate-700 block">Visual color & shape symbol</span>
                <p className="text-xs text-slate-500">Pick a distinct symbol so elderly and low-literacy patients can recognize this medicine easily.</p>
                <div className="grid grid-cols-4 gap-3 pt-1">
                  {TAGS.map((t, i) => (
                    <button
                      key={t.symbol}
                      type="button"
                      onClick={() => set({ tag: i })}
                      aria-pressed={f.tag === i}
                      className={`h-20 rounded-2xl border-2 text-4xl flex items-center justify-center transition-all ${
                        f.tag === i ? 'border-[#0f766e] bg-[#e6f4f1] shadow-sm' : 'border-[#e5e2dc] bg-white hover:border-slate-300'
                      }`}
                      style={{ color: t.color }}
                    >
                      {t.symbol}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="block space-y-1.5">
                  <span className="text-sm font-bold text-slate-700">Tablet count</span>
                  <input type="number" min="1" value={f.stock} onChange={e => set({ stock: e.target.value })} />
                </label>
                <label className="block space-y-1.5">
                  <span className="text-sm font-bold text-slate-700">Expiry date</span>
                  <input type="date" value={f.expiry} onChange={e => set({ expiry: e.target.value })} />
                </label>
              </div>
            </div>
          )}

          {step === 5 && (
            <div className="space-y-4">
              <div className="px-4 py-1 rounded-2xl bg-[#faf8f4] border border-[#e5e2dc]">
                {reviewRow('Medicine Name & Strength', f.name, 1)}
                {reviewRow('Dosage & Route', `${f.dose} (${f.route})`, 2)}
                {reviewRow('Schedule & Food', `${f.slots.map(s => SLOTS[s].en).join(', ')} • ${f.food} food`, 3)}
                {reviewRow(
                  'Symbol, Stock & Expiry',
                  `${TAGS[f.tag].symbol} • ${f.stock} tablets • Expires ${f.expiry}`,
                  4
                )}
              </div>

              {warnings.map(w => (
                <div
                  key={w}
                  role="alert"
                  className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-900 text-sm font-semibold"
                >
                  <AlertTriangle size={18} className="shrink-0 mt-0.5 text-rose-600" aria-hidden="true" />
                  <span>{w}</span>
                </div>
              ))}

              <p className="text-xs text-slate-500">
                Interaction check uses a small sample list. No warning does not mean no interaction.
              </p>

              <label className="flex items-center gap-3 p-3.5 rounded-2xl border border-[#e5e2dc] bg-white cursor-pointer font-semibold text-sm min-h-[48px]">
                <input
                  type="checkbox"
                  className="w-4 h-4 accent-[#0f766e]"
                  checked={ok}
                  onChange={e => setOk(e.target.checked)}
                />
                Verified by Licensed Pharmacist (demo confirmation)
              </label>
            </div>
          )}

          <div className="flex items-center justify-between gap-3 pt-3 border-t border-[#e5e2dc]">
            <SecondaryButton disabled={step === 0} onClick={() => setStep(s => s - 1)}>
              Previous
            </SecondaryButton>
            {step < STEPS.length - 1 ? (
              <PrimaryButton disabled={!canNext} onClick={() => setStep(s => s + 1)}>
                Next <ChevronRight size={18} aria-hidden="true" />
              </PrimaryButton>
            ) : (
              <PrimaryButton disabled={!canNext} onClick={publish}>
                Publish Plan & Generate QR
              </PrimaryButton>
            )}
          </div>
        </section>

        {sel && (
          <section className="surface-card p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h2 className="text-lg font-extrabold text-slate-900">QR Sticker Preview</h2>
              <select
                className="sm:w-56"
                value={sel.id}
                onChange={e => setSel(getMeds().find(m => m.id === e.target.value))}
              >
                {getMeds().map(m => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>
            <div id="sticker" className="w-64 border-2 border-slate-900 rounded-2xl p-5 bg-white text-center mx-auto space-y-1.5">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500">ChitraRx</div>
              <div className="text-4xl leading-none" style={{ color: TAGS[sel.tag].color }} aria-hidden="true">
                {TAGS[sel.tag].symbol}
              </div>
              <QRCodeSVG value={sel.id} size={156} className="mx-auto my-2" />
              <div className="font-extrabold text-lg text-slate-900 leading-tight">{sel.name}</div>
              <div className="text-xs font-semibold text-slate-700">
                {sel.dose} • {sel.food === 'after' ? 'After food' : 'Before food'}
              </div>
              <p className="text-[11px] font-mono text-slate-500 pt-1">{sel.id}</p>
            </div>
            <div className="flex flex-wrap gap-3 justify-center">
              <PrimaryButton onClick={() => window.print()}>
                <Printer size={18} aria-hidden="true" /> Print Sticker
              </PrimaryButton>
              <Link className="btn-secondary" to={'/patient/' + sel.id}>
                <Eye size={18} aria-hidden="true" /> Patient View
              </Link>
            </div>
          </section>
        )}
      </div>
    </Layout>
  )
}