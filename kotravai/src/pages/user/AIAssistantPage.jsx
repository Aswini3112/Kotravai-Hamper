import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Send, Sparkles, Leaf, MessageCircle } from 'lucide-react'
import { aiService } from '../../services/aiService'
import DemoBanner from '../../components/common/DemoBanner'

const SUGGESTIONS = [
  'What eco-friendly options do you have for 100 employees?',
  'Suggest a Diwali hamper under ₹1,000',
  'Compare sustainable stationery products',
  'What is the minimum order for hampers?',
]

function Message({ msg }) {
  const isUser = msg.role === 'user'
  return (
    <motion.div
      className={`flex gap-3 ${isUser ? 'flex-row-reverse' : ''}`}
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
    >
      <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${isUser ? 'bg-forest text-white' : 'bg-sage text-forest'}`}>
        {isUser ? '👤' : <Sparkles size={15} />}
      </div>
      <div className={`max-w-[75%] rounded-2xl px-4 py-3 ${isUser ? 'bg-forest text-white rounded-tr-sm' : 'bg-cream border border-sage/40 text-charcoal rounded-tl-sm'}`}>
        <p className="text-sm leading-relaxed">{msg.text}</p>
        <p className={`text-[11px] mt-1 ${isUser ? 'text-white/60 text-right' : 'text-muted'}`}>{msg.time}</p>
      </div>
    </motion.div>
  )
}

function TypingIndicator() {
  return (
    <div className="flex gap-3">
      <div className="w-8 h-8 rounded-xl bg-sage flex items-center justify-center shrink-0">
        <Sparkles size={15} className="text-forest" />
      </div>
      <div className="bg-cream border border-sage/40 rounded-2xl rounded-tl-sm px-4 py-3">
        <div className="flex gap-1 items-center h-4">
          {[0, 1, 2].map(i => (
            <div key={i} className="w-1.5 h-1.5 bg-muted rounded-full animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
          ))}
        </div>
      </div>
    </div>
  )
}

function getTime() {
  return new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })
}

export default function AIAssistantPage() {
  const [messages, setMessages] = useState([
    {
      id: 1,
      role: 'assistant',
      text: "Hello! I'm Kotravai Hamper's AI gifting assistant. I can help you discover sustainable corporate gifts, estimate budgets, and curate personalised hampers. What can I help you with today?",
      time: getTime(),
    },
  ])
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const bottomRef = useRef(null)
  const history = messages.map(m => ({ role: m.role, content: m.text }))

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, typing])

  async function sendMessage(text) {
    const userMsg = { id: Date.now(), role: 'user', text, time: getTime() }
    setMessages(prev => [...prev, userMsg])
    setInput('')
    setTyping(true)
    try {
      const response = await aiService.chat(text, history)
      setMessages(prev => [...prev, { id: Date.now() + 1, role: 'assistant', text: response, time: getTime() }])
    } catch {
      setMessages(prev => [...prev, { id: Date.now() + 1, role: 'assistant', text: 'Sorry, I encountered an issue. Please try again.', time: getTime() }])
    } finally {
      setTyping(false)
    }
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      if (input.trim()) sendMessage(input.trim())
    }
  }

  return (
    <div className="max-w-3xl space-y-4">
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 rounded-xl bg-sage flex items-center justify-center">
          <MessageCircle size={16} className="text-forest" />
        </div>
        <div>
          <h1 className="font-heading text-2xl font-800 text-charcoal">AI Assistant</h1>
          <p className="text-muted text-sm">Get instant gifting advice powered by AI.</p>
        </div>
      </div>

      <DemoBanner message="AI Assistant is in demo mode. Responses are pre-configured for demonstration. Connect the Python AI service for live responses." />

      {/* Chat window */}
      <div className="card flex flex-col" style={{ height: 'calc(100vh - 300px)', minHeight: 400 }}>
        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {messages.map(msg => <Message key={msg.id} msg={msg} />)}
          {typing && <TypingIndicator />}
          <div ref={bottomRef} />
        </div>

        {/* Suggestions */}
        {messages.length <= 1 && (
          <div className="px-5 pb-3 border-t border-sage/30 pt-3">
            <p className="text-xs text-muted mb-2 font-medium">Suggested questions</p>
            <div className="flex flex-wrap gap-2">
              {SUGGESTIONS.map(s => (
                <button
                  key={s}
                  onClick={() => sendMessage(s)}
                  className="text-xs px-3 py-1.5 bg-cream border border-sage rounded-full hover:bg-sage hover:border-forest transition-colors text-charcoal"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Input */}
        <div className="p-4 border-t border-sage/30">
          <div className="flex gap-3">
            <textarea
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask about products, budgets, or sustainable gifting…"
              rows={2}
              className="flex-1 input-field resize-none text-sm"
              disabled={typing}
            />
            <button
              onClick={() => input.trim() && sendMessage(input.trim())}
              disabled={!input.trim() || typing}
              className="w-10 h-10 self-end rounded-xl bg-forest text-white flex items-center justify-center hover:bg-forest-dark transition-colors disabled:opacity-40 shrink-0"
            >
              <Send size={16} />
            </button>
          </div>
          <p className="text-[11px] text-muted mt-1.5">Press Enter to send, Shift+Enter for a new line.</p>
        </div>
      </div>
    </div>
  )
}
