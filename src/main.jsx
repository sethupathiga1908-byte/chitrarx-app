import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom'
import { Home, Scan } from './pages/Entry.jsx'
import Patient from './pages/Patient.jsx'
import Pharmacist from './pages/Pharmacist.jsx'
import Caregiver from './pages/Caregiver.jsx'
import './index.css'

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <header className="border-b border-line bg-white"><Link to="/" className="block max-w-3xl mx-auto p-4 text-xl font-extrabold text-teal">ChitraRx</Link></header>
    <main className="max-w-3xl mx-auto p-4 space-y-4">
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/scan" element={<Scan />} />
        <Route path="/patient/:id" element={<Patient />} />
        <Route path="/pharmacist" element={<Pharmacist />} />
        <Route path="/caregiver" element={<Caregiver />} />
        <Route path="*" element={<Home />} />
      </Routes>
      <p className="text-sm text-slate-500">Demo prototype with sample data. Not for real medication decisions.</p>
    </main>
  </BrowserRouter>
)
if (import.meta.env.PROD && 'serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js')
