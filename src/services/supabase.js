import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase =
  supabaseUrl && supabaseAnonKey
    ? createClient(supabaseUrl, supabaseAnonKey)
    : null

console.log('Supabase connected:', Boolean(supabaseUrl && supabaseAnonKey))

// 1. Medicines fetch pannuradhuku
export async function fetchMedicines() {
  if (!supabase) return []
  const { data, error } = await supabase
    .from('medicines')
    .select('*')
    .order('created_at', { ascending: false })
  if (error) {
    console.error('Error fetching medicines:', error.message)
    return []
  }
  return data
}

// 2. Oru puthu medicine add pannuradhuku (Pharmacist)
export async function addMedicine(med) {
  if (!supabase) {
    console.error('Supabase client is not initialized. Check VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.')
    return null
  }
  const { data, error } = await supabase
    .from('medicines')
    .insert([med])
    .select()
    .single()
  if (error) {
    console.error('Error adding medicine:', error.message)
    return null
  }
  console.log('Medicine saved to Supabase:', data)
  return data
}

// 3. Dose taken log pannuradhuku (Patient)
export async function logDose(medicineId, slot, status = 'Taken') {
  if (!supabase) return null
  const today = new Date().toISOString().split('T')[0]
  const { data, error } = await supabase
    .from('dose_logs')
    .upsert(
      { medicine_id: medicineId, slot, dose_date: today, status },
      { onConflict: 'medicine_id,slot,dose_date' }
    )
    .select()
  if (error) {
    console.error('Error logging dose:', error.message)
    return null
  }
  return data
}

// 4. Stock auto-decrease pannuradhuku (Patient takes a dose)
export async function decrementStock(medicineId) {
  if (!supabase) return null
  const { data: current, error: fetchError } = await supabase
    .from('medicines')
    .select('stock')
    .eq('id', medicineId)
    .single()

  if (fetchError || !current) {
    console.error('Error fetching stock:', fetchError?.message)
    return null
  }

  const nextStock = Math.max(0, Number(current.stock) - 1)
  const { data, error } = await supabase
    .from('medicines')
    .update({ stock: nextStock })
    .eq('id', medicineId)
    .select()
    .single()

  if (error) {
    console.error('Error updating stock:', error.message)
    return null
  }
  return data
}

// 5. Alerts fetch & add pannuradhuku (Caregiver)
export async function fetchAlerts() {
  if (!supabase) return []
  const { data, error } = await supabase
    .from('alerts')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(20)
  if (error) {
    console.error('Error fetching alerts:', error.message)
    return []
  }
  return data
}

export async function addAlert(message) {
  if (!supabase) return null
  const { data, error } = await supabase
    .from('alerts')
    .insert([{ message }])
    .select()
    .single()
  if (error) {
    console.error('Error adding alert:', error.message)
    return null
  }
  return data
}