import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Home, Scan } from './pages/Entry.jsx'
import Patient from './pages/Patient.jsx'
import Pharmacist from './pages/Pharmacist.jsx'
import Caregiver from './pages/Caregiver.jsx'
import './index.css'

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/scan" element={<Scan />} />
      <Route path="/patient/:id" element={<Patient />} />
      <Route path="/pharmacist" element={<Pharmacist />} />
      <Route path="/caregiver" element={<Caregiver />} />
      <Route path="*" element={<Home />} />
    </Routes>
  </BrowserRouter>
)

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register('/sw.js')
}