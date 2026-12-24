export const SLOTS = { morning: { hour: 8, en: 'morning', ta: 'காலை' }, noon: { hour: 13, en: 'afternoon', ta: 'மதியம்' }, night: { hour: 20, en: 'night', ta: 'இரவு' } }
export const TAGS = [{ symbol: '●', color: '#0F766E' }, { symbol: '▲', color: '#D97706' }, { symbol: '■', color: '#7C2D12' }, { symbol: '★', color: '#1E293B' }]
export const INTERACTIONS = [['amlodipine', 'simvastatin', 'Simvastatin dose may need a limit'], ['amlodipine', 'clarithromycin', 'Risk of low blood pressure'], ['metformin', 'cimetidine', 'Metformin levels may rise']]

const seed = [
  { id: 'chitra-rx-001', name: 'Metformin 500mg', dose: '1 tablet', route: 'By mouth', food: 'after', slots: ['morning', 'night'], tag: 0, stock: 18, total: 60, expiry: '2027-08-31' },
  { id: 'chitra-rx-002', name: 'Amlodipine 5mg', dose: '1 tablet', route: 'By mouth', food: 'after', slots: ['morning'], tag: 1, stock: 5, total: 30, expiry: '2027-03-31' },
  { id: 'chitra-rx-003', name: 'Paracetamol 650mg', dose: '1 tablet', route: 'By mouth', food: 'after', slots: ['noon'], tag: 2, stock: 8, total: 10, expiry: '2027-01-15' }
]
const read = (k, d) => { try { return JSON.parse(localStorage.getItem('crx_' + k)) ?? d } catch { return d } }
export const write = (k, v) => { try { localStorage.setItem('crx_' + k, JSON.stringify(v)); return true } catch { return false } }
export { read }
export const getMeds = () => read('meds', seed)
export const addMed = m => { const all = getMeds(); const med = { ...m, id: `chitra-rx-${String(all.length + 1).padStart(3, '0')}` }; write('meds', [...all, med]); return med }
export const today = () => new Date().toLocaleDateString('en-CA')
export const status = (id, slot) => {
  if (read('log', {})[`${today()}|${id}|${slot}`]) return 'Taken'
  return new Date().getHours() >= SLOTS[slot].hour + 2 ? 'Missed' : 'Pending'
}
export const take = (id, slot) => {
  if (status(id, slot) === 'Taken') return
  write('log', { ...read('log', {}), [`${today()}|${id}|${slot}`]: new Date().toISOString() })
  write('meds', getMeds().map(m => m.id === id ? { ...m, stock: Math.max(0, m.stock - 1) } : m))
}
export const speech = (m, lang) => lang === 'ta'
  ? `${m.name}. ${m.slots.map(s => SLOTS[s].ta).join(', ')} வேளையில், உணவுக்கு ${m.food === 'after' ? 'பின்' : 'முன்'} எடுத்துக்கொள்ளவும். அளவு: ${m.dose.replace('tablet', 'மாத்திரை')}.`
  : `${m.name}. Take ${m.dose} in the ${m.slots.map(s => SLOTS[s].en).join(' and ')}, ${m.food} food.`
