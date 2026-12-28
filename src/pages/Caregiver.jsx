import { useEffect, useState, useCallback } from 'react'
import { Navigate } from 'react-router-dom'
import { BellRing, Send, PackageCheck, HeartPulse } from 'lucide-react'
import { getMeds, status as localStatus, read, write, today, SLOTS } from '../services/storage.js'
import { supabase, fetchMedicines, fetchAlerts, addAlert } from '../services/supabase.js'
import Layout from '../components/Layout.jsx'
import { BackButton, PrimaryButton, SecondaryButton, StatusBadge, ProgressBar, EmptyState } from '../components/ui.jsx'

export default function Caregiver() {
  const [remoteMeds, setRemoteMeds] = useState(null)
  const [remoteLogs, setRemoteLogs] = useState([])
  const [remoteAlerts, setRemoteAlerts] = useState(null)
  const [isLive, setIsLive] = useState(false)

  const loadLiveData = useCallback(async () => {
    if (!supabase) return
    const todayStr = new Date().toISOString().split('T')[0]

    const [medsData, alertsData, logsRes] = await Promise.all([
      fetchMedicines(),
      fetchAlerts(),
      supabase.from('dose_logs').select('*').eq('dose_date', todayStr)
    ])

    if (medsData && medsData.length > 0) setRemoteMeds(medsData)
    if (alertsData) setRemoteAlerts(alertsData)
    if (logsRes?.data) setRemoteLogs(logsRes.data)
  }, [])

  useEffect(() => {
    loadLiveData()
    window.addEventListener('storage', loadLiveData)

    if (!supabase) {
      return () => window.removeEventListener('storage', loadLiveData)
    }

    const channel = supabase
      .channel('chitrarx-caregiver-live')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'medicines' }, loadLiveData)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'dose_logs' }, loadLiveData)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'alerts' }, loadLiveData)
      .subscribe(status => {
        setIsLive(status === 'SUBSCRIBED')
      })

    return () => {
      window.removeEventListener('storage', loadLiveData)
      supabase.removeChannel(channel)
    }
  }, [loadLiveData])

  if (read('role') !== 'caregiver') return <Navigate to="/" />

  const meds = remoteMeds || getMeds()
  const localAlerts = read('alerts', [])
  const alerts =
    remoteAlerts !== null
      ? remoteAlerts.map(a => `${new Date(a.created_at).toLocaleString()}: ${a.message}`)
      : localAlerts

  const getStatus = (medId, slot) => {
    const found = remoteLogs.find(l => l.medicine_id === medId && l.slot === slot)
    if (found?.status) return found.status
    return localStatus(medId, slot)
  }

  const doses = meds.flatMap(m =>
    (Array.isArray(m.slots) ? m.slots : []).map(s => ({
      m,
      s,
      st: getStatus(m.id, s)
    }))
  )

  const counts = {
    Taken: doses.filter(d => d.st === 'Taken').length,
    Pending: doses.filter(d => d.st === 'Pending').length,
    Missed: doses.filter(d => d.st === 'Missed').length
  }

  const send = async text => {
    const msg = `${text} (simulated)`
    write('alerts', [`${new Date().toLocaleString()}: ${msg}`, ...localAlerts].slice(0, 20))
    await addAlert(msg)
  }

  return (
    <Layout>
      <div className="space-y-5">
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <BackButton to="/" label="Home" />
          <div className="flex items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1.5 rounded-full border ${
                isLive
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-slate-50 text-slate-500 border-slate-200'
              }`}
            >
              <span
                className={`h-2 w-2 rounded-full ${
                  isLive ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'
                }`}
                aria-hidden="true"
              />
              {isLive ? 'Live' : 'Syncing...'}
            </span>
            <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full bg-[#e6f4f1] text-[#0f766e] border border-[#0f766e]/15">
              <HeartPulse size={14} aria-hidden="true" /> Caregiver Dashboard
            </span>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="surface-card p-4 text-center">
            <div className="text-2xl font-extrabold text-emerald-700">{counts.Taken}</div>
            <div className="text-xs font-bold text-slate-600">Taken</div>
          </div>
          <div className="surface-card p-4 text-center">
            <div className="text-2xl font-extrabold text-amber-700">{counts.Pending}</div>
            <div className="text-xs font-bold text-slate-600">Pending</div>
          </div>
          <div className="surface-card p-4 text-center">
            <div className="text-2xl font-extrabold text-rose-700">{counts.Missed}</div>
            <div className="text-xs font-bold text-slate-600">Missed</div>
          </div>
        </div>

        <section className="surface-card p-5 space-y-3">
          <div>
            <h1 className="text-xl font-extrabold text-slate-900">Today’s Medicine Schedule</h1>
            <p className="text-xs text-slate-500">Live real-time updates synced with Supabase.</p>
          </div>
          {doses.length === 0 ? (
            <EmptyState
              title="No medicines scheduled"
              description="Add a medicine in the Pharmacist workspace to start tracking."
            />
          ) : (
            <div className="divide-y divide-[#e5e2dc]">
              {doses.map(({ m, s, st }) => (
                <div key={m.id + s} className="flex items-center justify-between py-3 gap-3">
                  <div>
                    <div className="font-bold text-slate-900 text-sm">{m.name}</div>
                    <div className="text-xs text-slate-500">{SLOTS[s]?.en || s} dose</div>
                  </div>
                  <StatusBadge status={st} />
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="surface-card p-5 space-y-4">
          <div className="flex items-center gap-2">
            <BellRing size={20} className="text-[#0f766e]" aria-hidden="true" />
            <h2 className="text-lg font-extrabold text-slate-900">WhatsApp / SMS Alerts</h2>
          </div>
          <p className="text-xs text-slate-500">
            Demo mode: alerts are saved live to Supabase and are not sent to external phones.
          </p>
          <div className="flex gap-2.5 flex-wrap">
            <PrimaryButton onClick={() => send('Test alert')}>
              <Send size={16} aria-hidden="true" /> Send Test Alert
            </PrimaryButton>
            <SecondaryButton
              disabled={counts.Missed === 0}
              onClick={() => send('Missed: ' + doses.filter(d => d.st === 'Missed').map(d => d.m.name).join(', '))}
            >
              Alert Missed Doses
            </SecondaryButton>
          </div>
          {alerts.length > 0 && (
            <div className="space-y-1.5 pt-2 border-t border-[#e5e2dc]">
              {alerts.map((a, i) => (
                <p key={i} className="text-xs text-slate-600 bg-[#faf8f4] px-3 py-2 rounded-xl border border-[#e5e2dc]">
                  {a}
                </p>
              ))}
            </div>
          )}
        </section>

        <section className="surface-card p-5 space-y-4">
          <div className="flex items-center gap-2">
            <PackageCheck size={20} className="text-[#0f766e]" aria-hidden="true" />
            <h2 className="text-lg font-extrabold text-slate-900">Refill & Expiry Tracker</h2>
          </div>
          <div className="space-y-4">
            {meds.map(m => {
              const slotsCount = Array.isArray(m.slots) ? m.slots.length : 1
              const days = Math.ceil((new Date(m.expiry) - new Date(today())) / 86400000)
              const low = m.stock <= slotsCount * 7
              return (
                <div key={m.id} className="space-y-1.5">
                  <div className="flex justify-between text-sm">
                    <span className="font-bold text-slate-900">{m.name}</span>
                    <span className="text-slate-600 font-medium">
                      {m.stock} / {m.total} tablets
                    </span>
                  </div>
                  <ProgressBar value={m.stock} max={m.total} warning={low} label={`${m.name} remaining tablets`} />
                  <div className="flex items-center gap-3 text-xs font-bold">
                    {low && <span className="text-rose-700">Low stock</span>}
                    <span className={days <= 30 ? 'text-rose-700' : 'text-slate-500'}>
                      {days < 0 ? 'Expired' : `Expires in ${days} days`}
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        </section>

        <p className="text-xs text-center text-slate-500">
          Saved for offline use on this device{' '}
          {'serviceWorker' in navigator && navigator.serviceWorker.controller
            ? '✓'
            : '(after next reload, on the deployed site)'}
        </p>
      </div>
    </Layout>
  )
}