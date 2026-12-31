import { useState } from 'react'
import { Send, Bot, UserRound } from 'lucide-react'
import Layout from '../components/Layout.jsx'

export default function Chat() {
  const [text, setText] = useState('')
  const [messages, setMessages] = useState([
    { role: 'bot', content: 'Vanakkam! I am your ChitraRx Care Assistant. Ask me about dosage timing, food instructions, or refills.' }
  ])

  const send = e => {
    e.preventDefault()
    const clean = text.trim()
    if (!clean) return
    const next = [...messages, { role: 'user', content: clean }]
    const reply = clean.toLowerCase().includes('food')
      ? 'Most prescribed tablets are taken after food unless marked "Before food" on your QR label.'
      : clean.toLowerCase().includes('miss')
        ? 'Do not take a double dose. Check with your licensed pharmacist or caregiver first.'
        : 'Noted! Your caregiver and pharmacist can review this message in the Care Circle.'
    setMessages([...next, { role: 'bot', content: reply }])
    setText('')
  }

  return (
    <Layout>
      <div className="max-w-3xl mx-auto bento-card flex flex-col h-[72vh] overflow-hidden">
        <div className="px-5 py-4 bg-indigoBg text-white flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emeraldBg flex items-center justify-center">
            <Bot size={22} />
          </div>
          <div>
            <h1 className="font-extrabold text-base leading-tight">ChitraRx Care & AI Assistant</h1>
            <p className="text-[11px] text-indigo-200">Patient • Caregiver • Pharmacist</p>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-3 bg-alabaster">
          {messages.map((m, i) => (
            <div key={i} className={`flex items-start gap-2.5 ${m.role === 'user' ? 'justify-end' : ''}`}>
              {m.role === 'bot' && (
                <div className="w-8 h-8 rounded-full bg-indigoBg/10 text-indigoBg flex items-center justify-center shrink-0">
                  <Bot size={16} />
                </div>
              )}
              <div
                className={`max-w-[78%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                  m.role === 'user'
                    ? 'bg-emeraldBg text-white rounded-br-sm font-medium'
                    : 'bg-white border border-line text-ink rounded-bl-sm shadow-sm'
                }`}
              >
                {m.content}
              </div>
              {m.role === 'user' && (
                <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                  <UserRound size={16} />
                </div>
              )}
            </div>
          ))}
        </div>

        <form onSubmit={send} className="p-3 bg-white border-t border-line flex gap-2">
          <input
            type="text"
            value={text}
            onChange={e => setText(e.target.value)}
            placeholder="Ask about food timing, missed dose..."
            className="flex-1"
          />
          <button type="submit" className="btn-emerald px-4 shrink-0" aria-label="Send message">
            <Send size={18} />
          </button>
        </form>
      </div>
    </Layout>
  )
}