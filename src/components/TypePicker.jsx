const TYPES = [
  { label: 'Tablet', dose: '1 tablet' },
  { label: 'Capsule', dose: '1 capsule' },
  { label: 'Syrup', dose: '5 ml' },
  { label: 'Drops', dose: '2 drops' }
]

export default function TypePicker({ value = '', onChange }) {
  return (
    <div className="grid grid-cols-4 gap-2">
      {TYPES.map(t => {
        const on = (value || '').toLowerCase().includes(t.dose.split(' ')[1])
        return (
          <button
            key={t.label}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(t.dose)}
            className={`min-h-[44px] rounded-xl border-2 text-xs font-bold transition-all ${
              on
                ? 'border-emeraldBg bg-emerald-50 text-emerald-800'
                : 'border-slate-200 bg-white text-slate-500 hover:border-slate-300'
            }`}
          >
            {t.label}
          </button>
        )
      })}
    </div>
  )
}