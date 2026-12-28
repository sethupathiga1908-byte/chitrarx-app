# ChitraRx — Accessible Medication Guidance System

An AI-assisted, pharmacist-verified, visual and regional-language voice medication guidance web application designed to help elderly and low-literacy patients take the right medicine safely, with real-time caregiver synchronization.

**Live Demo:** [https://chitrarx-app.vercel.app](https://chitrarx-app.vercel.app)  
**Built by:** Sethupathi G A

---

## Key Features

### Pharmacist Studio (`/pharmacist`)
- 6-step guided prescription entry workflow with auto-saved drafts
- Drug-interaction warning checks (sample list)
- Visual color & shape symbols for easy patient recognition
- Live saving to Supabase `medicines` table
- Clean, print-ready **QR Sticker Layout** (`@media print`) showing symbol, QR code, medicine name, dose, food timing, and ID

### Patient View (`/patient/:id`)
- Fetches live medicine instructions directly from Supabase using the scanned QR ID
- Bilingual **Tamil (`தமிழ்`) & English** voice instructions (Web Speech API)
- Large visual icons for Morning / Noon / Night slots and Before / After Food timing
- Expiry blocking and simulated blister-pack verification
- **"I Took This Medicine"** button logs doses to `dose_logs` and automatically decreases tablet stock in Supabase
- Family voice note recording support

### Caregiver Dashboard (`/caregiver`)
- **Supabase Realtime** auto-subscription with a live status indicator (`● Live`)
- Real-time `Taken`, `Pending`, and `Missed` dose counts
- Live **WhatsApp / SMS Alert** simulation saved to the `alerts` table
- **Refill & Expiry Tracker** with automatic low-stock warnings

---

## Tech Stack
- **Frontend:** React, Vite, Tailwind CSS, Lucide Icons, `qrcode.react`
- **Backend & Realtime DB:** Supabase (PostgreSQL + Realtime)
- **Deployment:** Vercel

---

## Database Schema (Supabase)
- `medicines` — stores medicine plans, slots, symbols, stock, total count, and expiry dates
- `dose_logs` — stores daily patient dose confirmations (`Taken`)
- `alerts` — stores simulated caregiver alert logs

---

## Local Setup

```bash
git clone [https://github.com/sethupathiga1908-byte/chitrarx-app.git](https://github.com/sethupathiga1908-byte/chitrarx-app.git)
cd chitrarx-app
npm install