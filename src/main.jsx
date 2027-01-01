import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import './index.css'

import { Home, Scan } from './pages/Entry.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Meds from './pages/Meds.jsx'
import Pharmacist from './pages/Pharmacist.jsx'
import Caregiver from './pages/Caregiver.jsx'
import Chat from './pages/Chat.jsx'
import Profile from './pages/Profile.jsx'
import Patient from './pages/Patient.jsx'
import Schedule from './pages/Schedule.jsx'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/home" element={<Dashboard />} />
        <Route path="/schedule" element={<Schedule />} />
        <Route path="/scan" element={<Scan />} />
        <Route path="/meds" element={<Meds />} />
        <Route path="/pharmacist" element={<Pharmacist />} />
        <Route path="/caregiver" element={<Caregiver />} />
        <Route path="/chat" element={<Chat />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/patient/:id" element={<Patient />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
)