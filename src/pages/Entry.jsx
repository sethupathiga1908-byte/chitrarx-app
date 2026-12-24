import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { QrCode, Camera } from 'lucide-react'
import jsQR from 'jsqr'
import { getMeds, write, TAGS } from '../services/storage.js'

export function Home() {
  const go = useNavigate()
  const [role, setRole] = useState('patient')
  const enter = () => { if (role !== 'patient') write('role', role); go(role === 'patient' ? '/scan' : '/' + role) }
  return <>
    <Link to="/scan" className="btn w-full !min-h-[120px] text-2xl"><QrCode size={40} />Scan Medicine QR</Link>
    <div className="card space-y-3">
      <div className="grid grid-cols-3 gap-2">{['pharmacist', 'caregiver', 'patient'].map(r => <button key={r} onClick={() => setRole(r)} className={`btn2 capitalize !px-1 ${role === r ? '!border-teal text-teal' : ''}`}>{r}</button>)}</div>
      <button className="btn w-full" onClick={enter}>{role === 'patient' ? 'Quick access' : `Demo login as ${role}`}</button>
    </div>
  </>
}

export function Scan() {
  const go = useNavigate()
  const video = useRef(null)
  const [on, setOn] = useState(false)
  const [msg, setMsg] = useState('')
  useEffect(() => {
    if (!on) return
    let stream, timer, stopped = false
    const canvas = document.createElement('canvas')
    const tick = () => {
      const v = video.current
      if (v.videoWidth) {
        canvas.width = v.videoWidth; canvas.height = v.videoHeight
        const ctx = canvas.getContext('2d'); ctx.drawImage(v, 0, 0)
        const hit = jsQR(ctx.getImageData(0, 0, canvas.width, canvas.height).data, canvas.width, canvas.height)
        if (hit) {
          if (getMeds().some(m => m.id === hit.data)) return go('/patient/' + hit.data)
          setMsg('This QR is not a medicine saved on this device.')
        }
      }
      timer = setTimeout(tick, 300)
    }
    navigator.mediaDevices?.getUserMedia({ video: { facingMode: 'environment' } }).then(s => {
      if (stopped) return s.getTracks().forEach(t => t.stop())
      stream = s; video.current.srcObject = s; tick()
    }).catch(() => setMsg('Camera not available. Allow camera access or use a sample below.'))
    return () => { stopped = true; clearTimeout(timer); stream?.getTracks().forEach(t => t.stop()) }
  }, [on, go])
  return <>
    <div className="card space-y-3">
      {on ? <video ref={video} autoPlay muted playsInline className="w-full rounded-xl" /> : <button className="btn w-full" onClick={() => setOn(true)}><Camera />Open camera</button>}
      {msg && <p role="alert" className="text-coral">{msg}</p>}
    </div>
    <h2 className="font-extrabold">Simulate QR Scan</h2>
    <div className="grid sm:grid-cols-3 gap-3">{getMeds().slice(0, 3).map(m => <Link key={m.id} to={'/patient/' + m.id} className="card min-h-[56px] font-semibold"><span style={{ color: TAGS[m.tag].color }} className="text-3xl">{TAGS[m.tag].symbol}</span> {m.name}</Link>)}</div>
  </>
}
