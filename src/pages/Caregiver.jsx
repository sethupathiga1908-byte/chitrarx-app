import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { getMeds, status, read, write, today, SLOTS } from '../services/storage.js'

const COLORS = { Taken: 'text-teal', Pending: 'text-amber', Missed: 'text-coral' }

export default function Caregiver() {
  const [, refresh] = useState(0)
  useEffect(() => {
    const bump = () => refresh(n => n + 1)
    const timer = setInterval(bump, 30000)
    window.addEventListener('storage', bump)
    return () => { clearInterval(timer); window.removeEventListener('storage', bump) }
  }, [])
  if (read('role') !== 'caregiver') return <Navigate to="/" />
  const meds = getMeds(), alerts = read('alerts', [])
  const doses = meds.flatMap(m => m.slots.map(s => ({ m, s, st: status(m.id, s) })))
  const send = text => { write('alerts', [`${new Date().toLocaleString()}: ${text} (simulated, nothing sent)`, ...alerts].slice(0, 20)); refresh(n => n + 1) }
  return <>
    <div className="card"><h1 className="text-xl font-extrabold">Today</h1>{doses.map(({ m, s, st }) => <p key={m.id + s} className="flex justify-between py-2 border-b border-line">{m.name}, {SLOTS[s].en}<b className={COLORS[st]}>{st}</b></p>)}</div>
    <div className="card space-y-2"><h2 className="font-extrabold">WhatsApp / SMS alerts</h2>
      <div className="flex gap-2 flex-wrap"><button className="btn" onClick={() => send('Test alert')}>Send Test Alert</button>
        <button className="btn2" disabled={!doses.some(d => d.st === 'Missed')} onClick={() => send('Missed: ' + doses.filter(d => d.st === 'Missed').map(d => d.m.name).join(', '))}>Alert missed doses</button></div>
      {alerts.map((a, i) => <p key={i} className="text-sm">{a}</p>)}</div>
    <div className="card space-y-3"><h2 className="font-extrabold">Refill and expiry</h2>{meds.map(m => {
      const days = Math.ceil((new Date(m.expiry) - new Date(today())) / 86400000)
      return <div key={m.id}><p className="flex justify-between">{m.name}<span>{m.stock}/{m.total} tablets</span></p>
        <progress className="w-full accent-teal" value={m.stock} max={m.total} />
        {m.stock <= m.slots.length * 7 && <span className="text-coral font-bold mr-3">Low stock</span>}
        <span className={days <= 30 ? 'text-coral' : ''}>{days < 0 ? 'Expired' : `Expires in ${days} days`}</span></div>
    })}</div>
    <p className="text-sm text-slate-500">Saved for offline use on this device {'serviceWorker' in navigator && navigator.serviceWorker.controller ? '✓' : '(after next reload, on the deployed site)'}</p>
  </>
}
