import { useState } from 'react'
import { Navigate, Link } from 'react-router-dom'
import { QRCodeSVG } from 'qrcode.react'
import { ArrowLeft, Printer, Eye, AlertTriangle, ShieldCheck, Upload } from 'lucide-react'
import { getMeds, addMed, read, SLOTS, TAGS, INTERACTIONS } from '../services/storage.js'

const blank = { name: '', dose: '', route: 'By mouth', food: '', slots: [], tag: 0, stock: 30, expiry: '' }

export default function Pharmacist() {
  const [f, setF] = useState(blank)
  const [ok, setOk] = useState(false)
  const [image, setImage] = useState('')
  const [sel, setSel] = useState(getMeds()[0])

  if (read('role') !== 'pharmacist') return <Navigate to="/" />

  const set = patch => { setF(x => ({ ...x, ...patch })); setOk(false) }

  const upload = e => {
    const file = e.target.files[0]
    if (!file) return
    setImage(URL.createObjectURL(file))
    set({ ...blank, name: 'Atorvastatin 10mg', dose: '1 tablet', slots: ['night'] })
  }

  const low = f.name.toLowerCase()
  const warnings = INTERACTIONS.flatMap(([a, b, why]) => getMeds().flatMap(m => {
    const old = m.name.toLowerCase()
    return (low.includes(a) && old.includes(b)) || (low.includes(b) && old.includes(a))
      ? [`${f.name} + ${m.name}: ${why}`]
      : []
  }))

  const ready = ok && f.name.trim() && f.dose.trim() && f.food && f.slots.length && f.expiry && f.stock > 0

  const publish = () => {
    setSel(addMed({ ...f, stock: Number(f.stock), total: Number(f.stock) }))
    setF(blank)
    setOk(false)
    setImage('')
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-4 space-y-6">
      <div className="flex items-center justify-between">
        <Link to="/" className="back-btn">
          <ArrowLeft size={16} /> Back
        </Link>
        <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full bg-teal-50 text-[#0F766E] border border-teal-200/70">
          <ShieldCheck size={14} /> Pharmacist Studio
        </span>
      </div>

      <div className="card space-y-5">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">Add Verified Medication</h1>
          <p className="text-sm text-slate-500 mt-1">Review prescription details carefully before generating the patient QR sticker.</p>
        </div>

        <label className="block space-y-2">
          <span className="text-sm font-semibold text-slate-700 flex items-center gap-1.5">
            <Upload size={16} className="text-[#0F766E]" /> Upload Prescription Image (Optional)
          </span>
          <input type="file" accept="image/*" className="block w-full text-sm text-slate-600 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-semibold file:bg-teal-50 file:text-[#0F766E] hover:file:bg-teal-100" onChange={upload} />
        </label>

        {image && (
          <div className="space-y-2 p-3 rounded-2xl bg-amber-50 border border-amber-200">
            <img src={image} alt="Uploaded prescription" className="max-h-56 rounded-xl mx-auto" />
            <p className="text-amber-800 text-xs font-semibold text-center">
              Sample AI extraction preview. Confirm food timing and dosage before publishing.
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="space-y-1.5 sm:col-span-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Medicine Name & Strength</span>
            <input type="text" placeholder="e.g. Metformin 500mg" value={f.name} onChange={e => set({ name: e.target.value })} />
          </label>

          <label className="space-y-1.5">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Dosage</span>
            <input type="text" placeholder="e.g. 1 tablet" value={f.dose} onChange={e => set({ dose: e.target.value })} />
          </label>

          <label className="space-y-1.5">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Route</span>
            <input type="text" placeholder="By mouth" value={f.route} onChange={e => set({ route: e.target.value })} />
          </label>

          <label className="space-y-1.5 sm:col-span-2">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Food Instruction</span>
            <select value={f.food} onChange={e => set({ food: e.target.value })}>
              <option value="">Select when to take...</option>
              <option value="before">Before food (உணவுக்கு முன்)</option>
              <option value="after">After food (உணவுக்கு பின்)</option>
            </select>
          </label>
        </div>

        <div className="space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Daily Schedule</span>
          <div className="flex flex-wrap gap-3">
            {Object.keys(SLOTS).map(s => {
              const checked = f.slots.includes(s)
              return (
                <label
                  key={s}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-xl border cursor-pointer text-sm font-semibold transition-all ${
                    checked ? 'bg-teal-50 border-[#0F766E] text-[#0F766E]' : 'bg-white border-slate-200 text-slate-700'
                  }`}
                >
                  <input
                    type="checkbox"
                    className="accent-[#0F766E]"
                    checked={checked}
                    onChange={e => set({ slots: e.target.checked ? [...f.slots, s] : f.slots.filter(x => x !== s) })}
                  />
                  {SLOTS[s].en}
                </label>
              )
            })}
          </div>
        </div>

        <div className="space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Visual Color & Shape Tag</span>
          <div className="flex gap-3">
            {TAGS.map((t, i) => (
              <button
                key={t.symbol}
                type="button"
                className={`w-14 h-14 rounded-2xl border-2 text-2xl flex items-center justify-center transition-all ${
                  f.tag === i ? 'border-[#0F766E] bg-teal-50 shadow-sm scale-105' : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
                style={{ color: t.color }}
                onClick={() => set({ tag: i })}
              >
                {t.symbol}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="space-y-1.5">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Tablet Count</span>
            <input type="number" min="1" value={f.stock} onChange={e => set({ stock: e.target.value })} />
          </label>
          <label className="space-y-1.5">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Expiry Date</span>
            <input type="date" value={f.expiry} onChange={e => set({ expiry: e.target.value })} />
          </label>
        </div>

        {warnings.map(w => (
          <div key={w} role="alert" className="flex items-start gap-2.5 p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-800 text-sm font-semibold">
            <AlertTriangle size={18} className="shrink-0 mt-0.5" />
            <span>{w}</span>
          </div>
        ))}

        <p className="text-xs text-slate-500 bg-slate-50 p-3 rounded-xl border border-slate-200/70">
          Interaction check uses a starter reference list. Always confirm potential interactions clinically.
        </p>

        <label className="flex items-center gap-3 p-3.5 rounded-2xl border border-slate-200 bg-slate-50/70 cursor-pointer font-semibold text-sm text-slate-800">
          <input type="checkbox" className="w-4 h-4 accent-[#0F766E]" checked={ok} onChange={e => setOk(e.target.checked)} />
          I verify these details as a Licensed Pharmacist
        </label>

        <button className="btn w-full py-4 text-base" disabled={!ready} onClick={publish}>
          Verify & Generate QR Sticker
        </button>
      </div>

      {/* Print Sticker Preview */}
      <div className="card space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h2 className="text-lg font-extrabold text-slate-900">Ready-to-Print QR Label</h2>
          <select className="sm:w-56" value={sel.id} onChange={e => setSel(getMeds().find(m => m.id === e.target.value))}>
            {getMeds().map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
          </select>
        </div>

        <div id="sticker" className="w-60 border-2 border-slate-800 rounded-2xl p-4 bg-white text-center mx-auto shadow-sm">
          <div className="text-4xl mb-1" style={{ color: TAGS[sel.tag].color }}>{TAGS[sel.tag].symbol}</div>
          <QRCodeSVG value={sel.id} size={156} className="mx-auto my-2" />
          <div className="font-extrabold text-slate-900">{sel.name}</div>
          <p className="text-xs text-slate-500 mt-0.5">{sel.id}</p>
        </div>

        <div className="flex flex-wrap gap-3 justify-center">
          <button className="btn" onClick={() => window.print()}>
            <Printer size={18} /> Print Sticker
          </button>
          <Link className="btn2" to={'/patient/' + sel.id}>
            <Eye size={18} /> Preview Patient View
          </Link>
        </div>
      </div>
    </div>
  )
}