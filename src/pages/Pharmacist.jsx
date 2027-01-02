import { useEffect, useState } from 'react'
import { QRCodeCanvas } from 'qrcode.react'
import {
  UserPlus,
  Users,
  Pill,
  QrCode,
  Printer,
  CheckCircle2,
  Sunrise,
  Sun,
  Moon
} from 'lucide-react'
import {
  fetchAllPatients,
  upsertPatient,
  fetchMedicinesByPhone,
  upsertMedicine
} from '../services/supabase.js'
import { RoleArt } from '../components/art.jsx'
import TypePicker from '../components/TypePicker.jsx'
import Layout from '../components/Layout.jsx'
import { BackButton } from '../components/ui.jsx'

export default function Pharmacist() {
  const [patients, setPatients] = useState([])
  const [selected, setSelected] = useState(null)
  const [meds, setMeds] = useState([])
  const [loading, setLoading] = useState(true)
  const [showAddPatient, setShowAddPatient] = useState(false)

  const [newPatient, setNewPatient] = useState({
    name: '',
    phone: '',
    age: '',
    condition: '',
    doctor_name: ''
  })

  const [medForm, setMedForm] = useState({
    name: '',
    dose: '1 tablet',
    food: 'after',
    slots: ['morning'],
    stock: 30,
    expiry: ''
  })

  const [latestQR, setLatestQR] = useState(null)
  const [msg, setMsg] = useState('')

  const loadPatients = async () => {
    setLoading(true)
    try {
      const list = await fetchAllPatients()
      setPatients(list)
      if (list.length > 0 && !selected) {
        setSelected(list[0])
      }
    } catch {
      setMsg('Could not load patients from Supabase. Check connection.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadPatients()
  }, [])

  useEffect(() => {
    if (!selected?.phone) {
      setMeds([])
      return
    }
    fetchMedicinesByPhone(selected.phone)
      .then(setMeds)
      .catch(() => setMeds([]))
  }, [selected])

  const handleAddPatient = async e => {
    e.preventDefault()
    setMsg('')
    try {
      const saved = await upsertPatient({
        name: newPatient.name.trim(),
        phone: newPatient.phone.trim(),
        age: newPatient.age.trim(),
        condition: newPatient.condition.trim(),
        doctor_name: newPatient.doctor_name.trim()
      })
      setPatients(prev => [saved, ...prev.filter(p => p.phone !== saved.phone)])
      setSelected(saved)
      setNewPatient({ name: '', phone: '', age: '', condition: '', doctor_name: '' })
      setShowAddPatient(false)
      setMsg(`✓ Patient ${saved.name} added!`)
    } catch (err) {
      setMsg(`Error adding patient: ${err.message}`)
    }
  }

  const toggleSlot = slot => {
    setMedForm(prev => {
      const exists = prev.slots.includes(slot)
      const next = exists ? prev.slots.filter(s => s !== slot) : [...prev.slots, slot]
      return { ...prev, slots: next.length ? next : ['morning'] }
    })
  }

  const handleAssignMed = async e => {
    e.preventDefault()
    if (!selected?.phone) return
    setMsg('')
    const id = `chitra-rx-${Date.now().toString(36)}`
    try {
      const saved = await upsertMedicine({
        id,
        patient_phone: selected.phone,
        name: medForm.name.trim(),
        dose: medForm.dose.trim(),
        food: medForm.food,
        slots: medForm.slots,
        stock: Number(medForm.stock) || 30,
        expiry: medForm.expiry.trim()
      })
      setMeds(prev => [saved, ...prev])
      setLatestQR(saved)
      setMedForm({
        name: '',
        dose: '1 tablet',
        food: 'after',
        slots: ['morning'],
        stock: 30,
        expiry: ''
      })
      setMsg(`✓ Assigned ${saved.name} to ${selected.name}!`)
    } catch (err) {
      setMsg(`Error assigning medicine: ${err.message}`)
    }
  }

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <BackButton to="/" label="Back to Login" />
          <span className="text-xs font-bold px-3 py-1.5 rounded-full bg-indigo-50 text-indigoBg border border-indigo-200">
            Pharmacist Rx Studio
          </span>
        </div>

        <h1 className="text-2xl font-extrabold text-ink">ChitraRx Pharmacist Portal</h1>

        <div className="bento-card p-5 flex items-center gap-4">
          <RoleArt role="patient" />
          <div className="flex-1 space-y-2">
            <h2 className="font-extrabold text-ink">Add Patient</h2>
            <button type="button" onClick={() => setShowAddPatient(true)} className="btn-emerald w-full sm:w-auto">
              <UserPlus size={16} /> Add New Patient
            </button>
          </div>
        </div>

        {msg && (
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-bold text-emerald-800 flex items-center gap-2">
            <CheckCircle2 size={16} />
            <span>{msg}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left: Patients List */}
          <div className="lg:col-span-4 space-y-4">
            <div className="bento-card p-5 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 font-extrabold text-indigoBg">
                  <Users size={18} />
                  <h2>Patients ({patients.length})</h2>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAddPatient(s => !s)}
                  className="text-xs font-bold px-3 py-1.5 rounded-xl bg-emeraldBg text-white inline-flex items-center gap-1"
                >
                  <UserPlus size={14} /> {showAddPatient ? 'Close' : 'Add'}
                </button>
              </div>

              {showAddPatient && (
                <form onSubmit={handleAddPatient} className="p-4 rounded-2xl bg-alabaster border border-line space-y-3">
                  <input
                    required
                    placeholder="Patient Full Name"
                    value={newPatient.name}
                    onChange={e => setNewPatient(p => ({ ...p, name: e.target.value }))}
                  />
                  <input
                    required
                    type="tel"
                    maxLength={10}
                    pattern="[0-9]{10}"
                    placeholder="10-digit Mobile Number"
                    value={newPatient.phone}
                    onChange={e => setNewPatient(p => ({ ...p, phone: e.target.value.replace(/\D/g, '') }))}
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      placeholder="Age"
                      value={newPatient.age}
                      onChange={e => setNewPatient(p => ({ ...p, age: e.target.value }))}
                    />
                    <input
                      placeholder="Condition (e.g. BP)"
                      value={newPatient.condition}
                      onChange={e => setNewPatient(p => ({ ...p, condition: e.target.value }))}
                    />
                  </div>
                  <input
                    placeholder="Doctor Name"
                    value={newPatient.doctor_name}
                    onChange={e => setNewPatient(p => ({ ...p, doctor_name: e.target.value }))}
                  />
                  <button type="submit" className="btn-emerald w-full !min-h-[40px] text-xs">
                    Save Patient
                  </button>
                </form>
              )}

              {loading ? (
                <p className="text-xs text-slate-400 py-4 text-center">Loading patients...</p>
              ) : patients.length === 0 ? (
                <p className="text-xs text-slate-400 py-4 text-center">
                  No patients yet. Click <b>Add</b> to register your first patient.
                </p>
              ) : (
                <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
                  {patients.map(p => {
                    const active = selected?.phone === p.phone
                    return (
                      <button
                        key={p.phone}
                        type="button"
                        onClick={() => {
                          setSelected(p)
                          setLatestQR(null)
                        }}
                        className={`w-full text-left p-3.5 rounded-2xl border-2 transition-all ${
                          active
                            ? 'border-emeraldBg bg-emerald-50/70'
                            : 'border-line bg-white hover:border-indigoBg/30'
                        }`}
                      >
                        <div className="font-extrabold text-sm text-ink">{p.name}</div>
                        <div className="text-[11px] font-mono text-slate-500">+91 {p.phone}</div>
                        {p.condition && (
                          <span className="inline-block mt-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigoBg">
                            {p.condition}
                          </span>
                        )}
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Right: Assign Medicine & QR Sticker */}
          <div className="lg:col-span-8 space-y-6">
            {!selected ? (
              <div className="bento-card p-10 text-center space-y-2">
                <Users size={36} className="text-slate-300 mx-auto" />
                <h2 className="font-extrabold text-indigoBg">Select or Add a Patient</h2>
                <p className="text-xs text-slate-500">
                  Choose a patient from the left panel to assign medicines and generate QR stickers.
                </p>
              </div>
            ) : (
              <>
                <form onSubmit={handleAssignMed} className="bento-card p-6 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        Assigning Prescription For
                      </p>
                      <h2 className="text-xl font-extrabold text-indigoBg">
                        {selected.name} <span className="text-xs font-mono text-slate-500">(+91 {selected.phone})</span>
                      </h2>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <label className="block space-y-1 text-xs font-bold text-slate-700">
                      Medicine Name & Strength *
                      <input
                        required
                        placeholder="e.g. Metformin 500mg"
                        value={medForm.name}
                        onChange={e => setMedForm(m => ({ ...m, name: e.target.value }))}
                      />
                    </label>
                    <label className="block space-y-1 text-xs font-bold text-slate-700">
                      Dosage *
                      <input
                        required
                        placeholder="e.g. 1 tablet"
                        value={medForm.dose}
                        onChange={e => setMedForm(m => ({ ...m, dose: e.target.value }))}
                      />
                    </label>
                    <label className="block space-y-1 text-xs font-bold text-slate-700">
                      Food Timing
                      <select
                        value={medForm.food}
                        onChange={e => setMedForm(m => ({ ...m, food: e.target.value }))}
                      >
                        <option value="after">After food</option>
                        <option value="before">Before food</option>
                        <option value="with">With food</option>
                      </select>
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      <label className="block space-y-1 text-xs font-bold text-slate-700">
                        Stock Qty
                        <input
                          type="number"
                          min="1"
                          value={medForm.stock}
                          onChange={e => setMedForm(m => ({ ...m, stock: e.target.value }))}
                        />
                      </label>
                      <label className="block space-y-1 text-xs font-bold text-slate-700">
                        Expiry Date
                        <input
                          type="date"
                          value={medForm.expiry}
                          onClick={e => e.target.showPicker?.()}
                          onChange={e => setMedForm(m => ({ ...m, expiry: e.target.value }))}
                          className="w-full cursor-pointer"
                        />
                      </label>
                    </div>
                  </div>

                  <TypePicker value={medForm.dose} onChange={dose => setMedForm(m => ({ ...m, dose }))} />

                  <div className="space-y-1.5">
                    <span className="text-xs font-bold text-slate-700">Daily Schedule Slots</span>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { id: 'morning', label: 'Morning', Icon: Sunrise },
                        { id: 'noon', label: 'Afternoon', Icon: Sun },
                        { id: 'night', label: 'Night', Icon: Moon }
                      ].map(({ id, label, Icon }) => {
                        const on = medForm.slots.includes(id)
                        return (
                          <button
                            key={id}
                            type="button"
                            onClick={() => toggleSlot(id)}
                            className={`p-2.5 rounded-xl border-2 text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                              on
                                ? 'border-emeraldBg bg-emerald-50 text-emerald-800'
                                : 'border-line bg-white text-slate-500'
                            }`}
                          >
                            <Icon size={15} /> {label}
                          </button>
                        )
                      })}
                    </div>
                  </div>

                  <button type="submit" className="btn-emerald w-full">
                    <QrCode size={18} /> Publish to {selected.name} & Generate QR
                  </button>
                </form>

                {latestQR && (
                  <div className="bento-card p-6 flex flex-wrap items-center justify-between gap-4 border-2 border-emeraldBg">
                    <div className="flex items-center gap-4">
                      <div className="p-2 bg-white rounded-xl border border-line">
                        <QRCodeCanvas value={latestQR.id} size={96} />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-emeraldBg">Ready to Print Sticker</div>
                        <div className="font-extrabold text-lg text-ink">{latestQR.name}</div>
                        <div className="text-xs font-mono text-slate-500">{latestQR.id}</div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="btn-indigo !min-h-[42px] text-xs"
                    >
                      <Printer size={16} /> Print Sticker
                    </button>
                  </div>
                )}

                <div className="bento-card p-6 space-y-3">
                  <div className="flex items-center gap-2 font-extrabold text-indigoBg">
                    <Pill size={18} />
                    <h3>Active Medicines for {selected.name} ({meds.length})</h3>
                  </div>
                  {meds.length === 0 ? (
                    <p className="text-xs text-slate-400 py-3">No medicines assigned to this patient yet.</p>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {meds.map(m => (
                        <div key={m.id} className="p-3.5 rounded-xl bg-alabaster border border-line space-y-1">
                          <div className="font-bold text-sm text-ink">{m.name}</div>
                          <div className="text-xs text-slate-500">{m.dose} • {m.food} food • Stock: {m.stock}</div>
                          <div className="text-[11px] font-mono text-slate-400">{m.id}</div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </Layout>
  )
}