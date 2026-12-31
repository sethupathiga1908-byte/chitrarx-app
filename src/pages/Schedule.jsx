import { useState } from 'react'
import { Sunrise, Sun, Moon, Check } from 'lucide-react'
import { getMeds, status, take, SLOTS } from '../services/storage.js'
import { logDose, decrementStock } from '../services/supabase.js'
import Layout from '../components/Layout.jsx'
import { StatusBadge } from '../components/ui.jsx'

const GROUPS = [
  { key: 'morning', title: 'Morning', time: '8:00 AM', icon: Sunrise, color: 'text-amberBg bg-amber-50' },
  { key: 'noon', title: 'Afternoon', time: '1:00 PM', icon: Sun, color: 'text-blue-600 bg-blue-50' },
  { key: 'night', title: 'Night', time: '9:00 PM', icon: Moon, color: 'text-indigoBg bg-indigo-50' }
]

export default function Schedule() {
  const [, refresh] = useState(0)
  const meds = getMeds()

  const markTaken = (id, slot) => {
    take(id, slot)
    logDose(id, slot, 'Taken')
    decrementStock(id)
    refresh(n => n + 1)
  }

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-extrabold text-indigoBg">Daily Medication Schedule</h1>
          <p className="text-sm text-slate-500">Tap “Mark as Taken” to log your dose and sync live with Supabase.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {GROUPS.map(({ key, title, time, icon: Icon, color }) => {
            const items = meds.filter(m => Array.isArray(m.slots) && m.slots.includes(key))
            return (
              <section key={key} className="bento-card p-5 space-y-4">
                <div className="flex items-center gap-3 pb-3 border-b border-line">
                  <div className={`w-11 h-11 rounded-2xl flex items-center justify-center ${color}`}>
                    <Icon size={24} aria-hidden="true" />
                  </div>
                  <div>
                    <h2 className="text-lg font-extrabold text-ink">{title}</h2>
                    <p className="text-xs font-semibold text-slate-500">{time} • {SLOTS[key].ta}</p>
                  </div>
                </div>

                {items.length === 0 ? (
                  <p className="text-xs text-slate-400 py-4 text-center">No medicines scheduled</p>
                ) : (
                  <div className="space-y-3">
                    {items.map(m => {
                      const st = status(m.id, key)
                      return (
                        <div key={m.id} className="p-3.5 rounded-2xl bg-alabaster border border-line space-y-2.5">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="font-bold text-ink text-sm">{m.name}</div>
                              <div className="text-xs text-slate-500">
                                {m.dose} • {m.food === 'after' ? 'After food' : 'Before food'}
                              </div>
                            </div>
                            <StatusBadge status={st} />
                          </div>

                          {st !== 'Taken' && (
                            <button
                              type="button"
                              onClick={() => markTaken(m.id, key)}
                              className="btn-emerald w-full !min-h-[42px] text-xs"
                            >
                              <Check size={16} strokeWidth={3} aria-hidden="true" />
                              Mark as Taken
                            </button>
                          )}
                        </div>
                      )
                    })}
                  </div>
                )}
              </section>
            )
          })}
        </div>
      </div>
    </Layout>
  )
}