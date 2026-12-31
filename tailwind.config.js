/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        indigoBg: '#1E1B4B',     // Royal Indigo (Header / Nav / Primary Accent)
        emeraldBg: '#10B981',    // Electric Emerald (Mark as Taken / Active / Success)
        amberBg: '#F59E0B',      // Warm Amber (Morning / Pending / Alert)
        alabaster: '#F8FAFC',    // Soft Alabaster (Main Background)
        line: '#E2E8F0',         // Subtle Card Borders
        ink: '#0F172A'           // Crisp Dark Text
      },
      boxShadow: {
        bento: '0 4px 20px -2px rgba(30, 27, 75, 0.06), 0 2px 6px -1px rgba(30, 27, 75, 0.04)'
      }
    }
  },
  plugins: []
}