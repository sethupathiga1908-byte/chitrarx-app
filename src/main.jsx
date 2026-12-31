import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Home, Scan } from './pages/Entry.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Schedule from './pages/Schedule.jsx'
import Meds from './pages/Meds.jsx'
import Chat from './pages/Chat.jsx'
import Profile from './pages/Profile.jsx'
import Patient from './pages/Patient.jsx'
import Pharmacist from './pages/Pharmacist.jsx'
import Caregiver from './pages/Caregiver.jsx'
import './index.css'

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/home" element={<Dashboard />} />
      <Route path="/schedule" element={<Schedule />} />
      <Route path="/meds" element={<Meds />} />
      <Route path="/chat" element={<Chat />} />
      <Route path="/profile" element={<Profile />} />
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