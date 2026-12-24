import { useState } from 'react'
import { Navigate, Link } from 'react-router-dom'
import { QRCodeSVG } from 'qrcode.react'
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
    return (low.includes(a) && old.includes(b)) || (low.includes(b) && old.includes(a)) ? [`${f.name} + ${m.name}: ${why}`] : []
  }))
  const ready = ok && f.name.trim() && f.dose.trim() && f.food && f.slots.length && f.expiry && f.stock > 0
  const publish = () => { setSel(addMed({ ...f, stock: Number(f.stock), total: Number(f.stock) })); setF(blank); setOk(false); setImage('') }
  return <>
    <div className="card space-y-3">
      <h1 className="text-xl font-extrabold">New medicine</h1>
      <label className="block">Prescription image<input type="file" accept="image/*" className="field py-2" onChange={upload} /></label>
      {image && <><img src={image} alt="Uploaded prescription" className="max-h-64 rounded-xl" /><p className="text-amber font-semibold">Simulated AI result: sample values, not read from your image. Food instruction unclear, please confirm.</p></>}
      <input className="field" placeholder="Medicine name and strength" value={f.name} onChange={e => set({ name: e.target.value })} />
      <input className="field" placeholder="Dose, e.g. 1 tablet" value={f.dose} onChange={e => set({ dose: e.target.value })} />
      <input className="field" placeholder="Route" value={f.route} onChange={e => set({ route: e.target.value })} />
      <select className="field" value={f.food} onChange={e => set({ food: e.target.value })}><option value="">Food instruction</option><option value="before">Before food</option><option value="after">After food</option></select>
      <div className="flex gap-4">{Object.keys(SLOTS).map(s => <label key={s} className="min-h-[48px] flex items-center gap-2"><input type="checkbox" checked={f.slots.includes(s)} onChange={e => set({ slots: e.target.checked ? [...f.slots, s] : f.slots.filter(x => x !== s) })} />{SLOTS[s].en}</label>)}</div>
      <div className="flex gap-2">{TAGS.map((t, i) => <button key={t.symbol} className={`btn2 text-2xl ${f.tag === i ? '!border-4 !border-teal' : ''}`} style={{ color: t.color }} onClick={() => set({ tag: i })}>{t.symbol}</button>)}</div>
      <label className="block">Tablet count<input type="number" min="1" className="field" value={f.stock} onChange={e => set({ stock: e.target.value })} /></label>
      <label className="block">Expiry date<input type="date" className="field" value={f.expiry} onChange={e => set({ expiry: e.target.value })} /></label>
      {warnings.map(w => <p key={w} role="alert" className="text-coral font-semibold">{w}</p>)}
      <p className="text-sm">Interaction check uses a small sample list. No warning does not mean no interaction.</p>
      <label className="flex gap-2 font-semibold"><input type="checkbox" checked={ok} onChange={e => setOk(e.target.checked)} />Verified by Licensed Pharmacist</label>
      <button className="btn w-full" disabled={!ready} onClick={publish}>Publish plan</button>
    </div>
    <div className="card space-y-3">
      <select className="field" value={sel.id} onChange={e => setSel(getMeds().find(m => m.id === e.target.value))}>{getMeds().map(m => <option key={m.id} value={m.id}>{m.name}</option>)}</select>
      <div id="sticker" className="w-56 border-2 border-ink rounded-lg p-3 bg-white text-center mx-auto">
        <div className="text-4xl" style={{ color: TAGS[sel.tag].color }}>{TAGS[sel.tag].symbol}</div>
        <QRCodeSVG value={sel.id} size={150} className="mx-auto" />
        <b>{sel.name}</b><p className="text-xs">{sel.id}</p>
      </div>
      <div className="flex gap-2 justify-center"><button className="btn" onClick={() => window.print()}>Print sticker</button><Link className="btn2" to={'/patient/' + sel.id}>Patient view</Link></div>
    </div>
  </>
}
