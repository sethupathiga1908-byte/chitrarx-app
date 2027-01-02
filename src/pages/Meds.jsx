import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Pill, Eye, Calendar, Utensils } from 'lucide-react'
import { getMeds, addMed, SLOTS, TAGS } from '../services/storage.js'
import MedsStats from '../components/MedsStats.jsx'
import TypePicker from '../components/TypePicker.jsx'
import Layout from '../components/Layout.jsx'
import { BackButton } from '../components/ui.jsx'

const EMPTY = { name: '', dose: '1 tablet', route: 'By mouth', food: 'after', slots: ['morning'], tag: 0, stock: 30, expiry: '2027-12-31' }

export default function Meds() {
  const [meds, setMeds] = useState(() => getMeds())
  const [showForm, setShowForm] = useState(false)
  const [f, setF] = useState(EMPTY)

  const handleAdd = e => {
    e.preventDefault()
    if (!f.name.trim()) return
    addMed({
      ...f,
      id: `chitra-rx-${crypto.randomUUID().slice(0, 8)}`,
      stock: Number(f.stock),
      total: Number(f.stock)
    })
    setMeds(getMeds())
    setF(EMPTY)
    setShowForm(false)
  }

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <BackButton to="/home" label="Back to Home" />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-extrabold text-indigoBg">Medications</h1>
            <p className="text-sm text-slate-500">{meds.length} active prescriptions saved.</p>
          </div>
          <button type="button" onClick={() => setShowForm(s => !s)} className="btn-emerald">
            <Plus size={18} aria-hidden="true" />
            {showForm ? 'Close Form' : 'Add Medication'}
          </button>
        </div>

        <MedsStats meds={meds} />

        {showForm && (
          <form onSubmit={handleAdd} className="bento-card p-6 space-y-4">
            <h2 className="text-lg font-extrabold text-ink">New Medication</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="space-y-1 text-xs font-bold text-slate-700">
                Medicine Name *
                <input required value={f.name} onChange={e => setF({ ...f, name: e.target.value })} placeholder="e.g. Metformin 500mg" />
              </label>
              <TypePicker value={f.dose} onChange={dose => setF({ ...f, dose })} />
              <label className="space-y-1 text-xs font-bold text-slate-700">
                Dosage *
                <input required value={f.dose} onChange={e => setF({ ...f, dose: e.target.value })} placeholder="e.g. 1 tablet" />
              </label>
              <label className="space-y-1 text-xs font-bold text-slate-700">
                Food Instruction
                <select value={f.food} onChange={e => setF({ ...f, food: e.target.value })}>
                  <option value="after">After food (உணவுக்கு பின்)</option>
                  <option value="before">Before food (உணவுக்கு முன்)</option>
                </select>
              </label>
              <label className="space-y-1 text-xs font-bold text-slate-700">
                Stock Count
                <input type="number" min="1" value={f.stock} onChange={e => setF({ ...f, stock: e.target.value })} />
              </label>
              <label className="space-y-1 text-xs font-bold text-slate-700">
                Expiry Date *
                <input type="date" required value={f.expiry} onChange={e => setF({ ...f, expiry: e.target.value })} />
              </label>
            </div>
            <div className="flex flex-wrap gap-2">
              {Object.keys(SLOTS).map(s => (
                <label key={s} className="flex items-center gap-2 px-3 py-2 rounded-xl border border-line bg-alabaster text-xs font-bold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={f.slots.includes(s)}
                    onChange={e =>
                      setF({
                        ...f,
                        slots: e.target.checked ? [...f.slots, s] : f.slots.filter(x => x !== s)
                      })
                    }
                  />
                  {SLOTS[s].en}
                </label>
              ))}
            </div>
            <button type="submit" className="btn-indigo">Save Medication</button>
          </form>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {meds.map(m => (
            <div key={m.id} className="bento-card p-5 space-y-3">
              <div className="flex items-start justify-between">
                <div
                  className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center text-3xl leading-none"
                  style={{ color: TAGS[m.tag]?.color || '#10B981' }}
                >
                  {TAGS[m.tag]?.symbol || '●'}
                </div>
                <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                  {m.stock} left
                </span>
              </div>

              <div>
                <h3 className="font-extrabold text-ink text-base">{m.name}</h3>
                <p className="text-xs text-slate-600 flex items-center gap-1.5 mt-1">
                  <Pill size={13} className="text-indigoBg" /> {m.dose}
                </p>
                <p className="text-xs text-slate-600 flex items-center gap-1.5 mt-0.5">
                  <Utensils size={13} className="text-amberBg" />
                  {m.food === 'after' ? 'After food (உணவுக்கு பின்)' : 'Before food (உணவுக்கு முன்)'}
                </p>
                <p className="text-xs font-semibold text-slate-500 flex items-center gap-1.5 mt-0.5">
                  <Calendar size={13} className="text-rose-500" />
                  Exp: {m.expiry || 'Not set'}
                </p>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {(Array.isArray(m.slots) ? m.slots : []).map(s => (
                  <span key={s} className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigoBg">
                    {SLOTS[s]?.en || s}
                  </span>
                ))}
              </div>

              <Link to={`/patient/${m.id}`} className="btn-soft w-full !min-h-[40px] text-xs">
                <Eye size={15} /> Open Patient Guide
              </Link>
            </div>
          ))}
        </div>
      </div>
    </Layout>
  )
}