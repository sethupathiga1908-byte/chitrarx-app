import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// --- Existing Medicine Helpers ---

export async function fetchMedicines() {
  const { data, error } = await supabase
    .from('medicines')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data || []
}

export async function upsertMedicine(med) {
  const { data, error } = await supabase
    .from('medicines')
    .upsert(med, { onConflict: 'id' })
    .select()
    .single()
  if (error) throw error
  return data
}

export async function addMedicine(med) {
  return upsertMedicine(med)
}

export async function logDose(entry) {
  const { data, error } = await supabase
    .from('dose_logs')
    .insert(entry)
    .select()
    .single()
  if (error) throw error
  return data
}

// --- Multi-Patient Helpers ---

export async function upsertPatient(patient) {
  const { data, error } = await supabase
    .from('patients')
    .upsert(patient, { onConflict: 'phone' })
    .select()
    .single()
  if (error) throw error
  return data
}

export async function fetchAllPatients() {
  const { data, error } = await supabase
    .from('patients')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) throw error
  return data || []
}

export async function fetchMedicinesByPhone(phone) {
  const { data, error } = await supabase
    .from('medicines')
    .select('*')
    .eq('patient_phone', phone)
    .order('created_at', { ascending: false })
  if (error) throw error
  return data || []
}

export async function sendAlertToDb(patientPhone, message) {
  const { data, error } = await supabase
    .from('alerts')
    .insert({ patient_phone: patientPhone, message })
    .select()
    .single()
  if (error) throw error
  return data
}

export async function fetchAlertsByPhone(phone) {
  const { data, error } = await supabase
    .from('alerts')
    .select('*')
    .eq('patient_phone', phone)
    .order('created_at', { ascending: false })
  if (error) throw error
  return data || []
}
export async function decrementStock(medId, amount = 1) {
  const { data: current, error: readErr } = await supabase
    .from('medicines')
    .select('stock')
    .eq('id', medId)
    .single()
  if (readErr) throw readErr

  const nextStock = Math.max(0, (Number(current?.stock) || 0) - amount)
  const { data, error } = await supabase
    .from('medicines')
    .update({ stock: nextStock })
    .eq('id', medId)
    .select()
    .single()
  if (error) throw error
  return data
}