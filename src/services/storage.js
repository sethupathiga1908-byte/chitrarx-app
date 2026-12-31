import { supabase, fetchMedicines, addMedicine, logDose } from './supabase.js'

export const SLOTS = {
  morning: { hour: 8, en: 'morning', ta: 'காலை' },
  noon: { hour: 13, en: 'afternoon', ta: 'மதியம்' },
  night: { hour: 20, en: 'night', ta: 'இரவு' }
}

export const TAGS = [
  { symbol: '●', color: '#0F766E' },
  { symbol: '▲', color: '#D97706' },
  { symbol: '■', color: '#7C2D12' },
  { symbol: '★', color: '#1E293B' }
]

export const INTERACTIONS = [
  ['amlodipine', 'simvastatin', 'Simvastatin dose may need a limit'],
  ['amlodipine', 'clarithromycin', 'Risk of low blood pressure'],
  ['metformin', 'cimetidine', 'Metformin levels may rise']
]

const seed = [
  { id: 'chitra-rx-001', name: 'Metformin 500mg', dose: '1 tablet', route: 'By mouth', food: 'after', slots: ['morning', 'night'], tag: 0, stock: 18, total: 60, expiry: '2027-08-31' },
  { id: 'chitra-rx-002', name: 'Amlodipine 5mg', dose: '1 tablet', route: 'By mouth', food: 'after', slots: ['morning'], tag: 1, stock: 5, total: 30, expiry: '2027-03-31' },
  { id: 'chitra-rx-003', name: 'Paracetamol 650mg', dose: '1 tablet', route: 'By mouth', food: 'after', slots: ['noon'], tag: 2, stock: 8, total: 10, expiry: '2027-01-15' }
]

const read = (k, d) => {
  try {
    return JSON.parse(localStorage.getItem('crx_' + k)) ?? d
  } catch {
    return d
  }
}

export const write = (k, v) => {
  try {
    localStorage.setItem('crx_' + k, JSON.stringify(v))
    return true
  } catch {
    return false
  }
}

export { read }

export const getMeds = () => read('meds', seed)

export const today = () => new Date().toLocaleDateString('en-CA')

export const addMed = m => {
  const all = getMeds()
  const med = {
    ...m,
    id: m.id || `chitra-rx-${String(all.length + 1).padStart(3, '0')}`
  }
  write('meds', [...all, med])

  // Background sync to Supabase
  addMedicine({
    id: med.id,
    name: med.name,
    dose: med.dose,
    route: med.route || 'By mouth',
    food: med.food || 'after',
    slots: med.slots || [],
    tag: med.tag ?? 0,
    stock: Number(med.stock ?? 30),
    total: Number(med.total ?? 30),
    expiry: med.expiry
  }).catch(err => console.error('Supabase addMedicine error:', err))

  return med
}

export const status = (id, slot) => {
  if (read('log', {})[`${today()}|${id}|${slot}`]) return 'Taken'
  return new Date().getHours() >= SLOTS[slot].hour + 2 ? 'Missed' : 'Pending'
}

export const take = (id, slot) => {
  if (status(id, slot) === 'Taken') return
  const updatedLog = {
    ...read('log', {}),
    [`${today()}|${id}|${slot}`]: new Date().toISOString()
  }
  write('log', updatedLog)

  const currentMeds = getMeds()
  const target = currentMeds.find(m => m.id === id)
  const newStock = target ? Math.max(0, target.stock - 1) : 0

  write(
    'meds',
    currentMeds.map(m => (m.id === id ? { ...m, stock: newStock } : m))
  )

  // Background sync to Supabase (dose log + stock update)
  logDose(id, slot, 'Taken').catch(err => console.error('Supabase logDose error:', err))
  if (supabase && target) {
    supabase
      .from('medicines')
      .update({ stock: newStock })
      .eq('id', id)
      .then(({ error }) => {
        if (error) console.error('Supabase stock update error:', error.message)
      })
  }
}

// Supabase-la irundhu latest medicines & today's dose logs pull pannum
export async function syncFromSupabase() {
  if (!supabase) return false
  try {
    const remoteMeds = await fetchMedicines()
    if (remoteMeds && remoteMeds.length > 0) {
      write('meds', remoteMeds)
    }

    const { data: logs, error } = await supabase
      .from('dose_logs')
      .select('*')
      .eq('dose_date', today())

    if (!error && logs && logs.length > 0) {
      const mergedLog = { ...read('log', {}) }
      logs.forEach(row => {
        mergedLog[`${row.dose_date}|${row.medicine_id}|${row.slot}`] = row.confirmed_at
      })
      write('log', mergedLog)
    }
    return true
  } catch (err) {
    console.error('Supabase sync failed:', err)
    return false
  }
}

export const speech = (m, lang) =>
  lang === 'ta'
    ? `${m.name}. ${m.slots.map(s => SLOTS[s].ta).join(', ')} வேளையில், உணவுக்கு ${m.food === 'after' ? 'பின்' : 'முன்'} எடுத்துக்கொள்ளவும். அளவு: ${m.dose.replace(/tablets/gi, 'மாத்திரைகள்').replace(/tablet/gi, 'மாத்திரை')}.`
    : `${m.name}. Take ${m.dose} in the ${m.slots.map(s => SLOTS[s].en).join(' and ')}, ${m.food} food.`