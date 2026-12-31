import { useEffect, useState, useCallback } from 'react'
import { Navigate } from 'react-router-dom'
import { BellRing, Send, PackageCheck, HeartPulse, Clock } from 'lucide-react'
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

  const nextDose = doses
    .filter(d => d.st === 'Pending' && SLOTS[d.s])
    .sort((a, b) => SLOTS[a.s].hour - SLOTS[b.s].hour)[0]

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
            <span className="inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full bg-teal-50 text-teal border border-teal/15">
              <HeartPulse size={14} aria-hidden="true" /> Caregiver Dashboard
            </span>
          </div>
        </div>

        <section className="surface-card p-5 space-y-3" aria-label="Medicine completion">
          <div className="grid grid-cols-3 gap-2 text-center">
            {[
              ['Taken', 'bg-emerald-50 text-emerald-800'],
              ['Pending', 'bg-amber-50 text-amber-800'],
              ['Missed', 'bg-rose-50 text-rose-800']
            ].map(([k, style]) => (
              <div key={k} className={`rounded-2xl p-3 ${style}`}>
                <div className="text-3xl font-extrabold">{counts[k]}</div>
                <div className="text-base font-bold">{k}</div>
              </div>
            ))}
          </div>
          <div className="flex justify-between text-base font-bold">
            <span>Today’s completion</span>
            <span>{counts.Taken} of {doses.length} doses</span>
          </div>
          <ProgressBar value={counts.Taken} max={doses.length} label="Doses taken today" />
          {nextDose && (
            <p className="flex items-center gap-2 text-base">
              <Clock size={20} className="shrink-0 text-teal" aria-hidden="true" />
              <span>Next dose: <b>{nextDose.m.name}</b>, {SLOTS[nextDose.s].en}</span>
            </p>
          )}
        </section>

        <section className="surface-card p-5 space-y-3">
          <div>
            <h1 className="text-xl font-extrabold text-slate-900">Today’s Medicine Schedule</h1>
            <p className="text-sm text-slate-700">{isLive ? 'Updates automatically when medicine records change.' : 'Live updates are not connected. Reload to see the latest records.'}</p>
          </div>
          {doses.length === 0 ? (
            <EmptyState
              title="No medicines scheduled"
              description="Add a medicine in the Pharmacist workspace to start tracking."
            />
          ) : (
            <div className="divide-y divide-line">
              {doses.map(({ m, s, st }) => (
                <div key={m.id + s} className="flex items-center justify-between py-3 gap-3">
                  <div>
                    <div className="font-bold text-slate-900 text-lg">{m.name}</div>
                    <div className="text-base text-slate-700 capitalize">{SLOTS[s]?.en || s} · {m.dose}</div>
                  </div>
                  <StatusBadge status={st} />
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="surface-card p-5 space-y-4">
          <div className="flex items-center gap-2">
            <BellRing size={20} className="text-teal" aria-hidden="true" />
            <h2 className="text-lg font-extrabold text-slate-900">Missed Dose Alerts</h2>
          </div>
          <p className="text-sm text-slate-700">
            Demo mode: alerts are only recorded here. No WhatsApp or SMS message is sent to any phone.
          </p>
          <div className="flex gap-2.5 flex-wrap">
            <PrimaryButton onClick={() => send('Test alert')}>
              <Send size={16} aria-hidden="true" /> Send Test Alert
            </PrimaryButton>
            <SecondaryButton
              disabled={counts.Missed === 0}
              onClick={() => send('Missed: ' + doses.filter(d => d.st === 'Missed').map(d => d.m.name).join(', '))}
            >
              Record Missed Dose Alert
            </SecondaryButton>
          </div>
          {alerts.length > 0 && (
            <div className="space-y-1.5 pt-2 border-t border-line">
              {alerts.map((a, i) => (
                <p key={i} className="text-sm text-slate-700 bg-paper px-3 py-2 rounded-xl border border-line">
                  {a}
                </p>
              ))}
            </div>
          )}
        </section>

        <section className="surface-card p-5 space-y-4">
          <div className="flex items-center gap-2">
            <PackageCheck size={20} className="text-teal" aria-hidden="true" />
            <h2 className="text-lg font-extrabold text-slate-900">Stock and Expiry</h2>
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
                  <div className="flex items-center gap-3 text-sm font-bold">
                    {low && <span className="text-rose-700">Low stock: refill soon</span>}
                    <span className={days <= 30 ? 'text-rose-700' : 'text-slate-500'}>
                      {days < 0 ? 'Expired' : `Expires in ${days} days`}
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        </section>

        <p className="text-sm text-center text-slate-700">
          Saved for offline use on this device{' '}
          {'serviceWorker' in navigator && navigator.serviceWorker.controller
            ? '✓'
            : '(after next reload, on the deployed site)'}
        </p>
      </div>
    </Layout>
  )
}