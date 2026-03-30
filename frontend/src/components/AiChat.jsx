import { useState, useRef, useEffect } from 'react'
import { Send, Brain, User, Loader, Trash2, Sparkles } from 'lucide-react'
import API from '../api'

const SUGGESTIONS = [
  'Produk mana yang stoknya paling kritis?',
  'Berikan analisis penjualan minggu ini',
  'Rekomendasi strategi restock',
  'Produk mana yang paling laris?',
]

export default function AiChat() {
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const messagesEndRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const sendMessage = async (text) => {
    const userMsg = text || input.trim()
    if (!userMsg || loading) return

    const newMessages = [...messages, { role: 'user', content: userMsg }]
    setMessages(newMessages)
    setInput('')
    setLoading(true)

    try {
      const apiMessages = newMessages.map(m => ({ role: m.role, content: m.content }))
      const data = await API.sendAiChat(apiMessages)
      setMessages([...newMessages, { role: 'assistant', content: data.reply }])
    } catch (err) {
      setMessages([...newMessages, { role: 'assistant', content: 'Maaf, terjadi kesalahan. Coba lagi nanti.', isError: true }])
    } finally {
      setLoading(false)
      inputRef.current?.focus()
    }
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      sendMessage()
    }
  }

  const clearChat = () => {
    setMessages([])
    setInput('')
  }

  return (
    <div className="ai-chat">
      {/* Header */}
      <div className="ai-chat-header">
        <div className="ai-chat-header-left">
          <div className="ai-chat-avatar">
            <Brain size={18} />
          </div>
          <div>
            <div className="ai-chat-title">AI Assistant</div>
            <div className="ai-chat-subtitle">Tanya apapun tentang inventori</div>
          </div>
        </div>
        {messages.length > 0 && (
          <button className="ai-chat-clear" onClick={clearChat} title="Hapus percakapan">
            <Trash2 size={14} />
          </button>
        )}
      </div>

      {/* Messages */}
      <div className="ai-chat-messages">
        {messages.length === 0 ? (
          <div className="ai-chat-empty">
            <div className="ai-chat-empty-icon">
              <Sparkles size={28} />
            </div>
            <div className="ai-chat-empty-title">Halo! Saya AI Assistant EHA</div>
            <div className="ai-chat-empty-desc">
              Saya bisa membantu analisis inventori, rekomendasi restock, dan insight bisnis berdasarkan data real-time.
            </div>
            <div className="ai-chat-suggestions">
              {SUGGESTIONS.map((s, i) => (
                <button key={i} className="ai-chat-suggestion" onClick={() => sendMessage(s)}>
                  {s}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map((msg, i) => (
            <div key={i} className={`ai-chat-msg ${msg.role}`}>
              <div className="ai-chat-msg-avatar">
                {msg.role === 'user' ? <User size={14} /> : <Brain size={14} />}
              </div>
              <div className={`ai-chat-msg-bubble ${msg.isError ? 'error' : ''}`}>
                {msg.role === 'assistant' ? (
                  <div className="ai-chat-msg-text" dangerouslySetInnerHTML={{ __html: formatMarkdown(msg.content) }} />
                ) : (
                  <div className="ai-chat-msg-text">{msg.content}</div>
                )}
              </div>
            </div>
          ))
        )}
        {loading && (
          <div className="ai-chat-msg assistant">
            <div className="ai-chat-msg-avatar"><Brain size={14} /></div>
            <div className="ai-chat-msg-bubble">
              <div className="ai-chat-typing">
                <span /><span /><span />
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="ai-chat-input-wrap">
        <textarea
          ref={inputRef}
          className="ai-chat-input"
          placeholder="Tanya sesuatu tentang inventori..."
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          rows={1}
          disabled={loading}
        />
        <button
          className="ai-chat-send"
          onClick={() => sendMessage()}
          disabled={!input.trim() || loading}
        >
          {loading ? <Loader size={16} className="spinning" /> : <Send size={16} />}
        </button>
      </div>
    </div>
  )
}

// Simple markdown → HTML
function formatMarkdown(text) {
  return text
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\*(.+?)\*/g, '<em>$1</em>')
    .replace(/`(.+?)`/g, '<code>$1</code>')
    .replace(/^- (.+)$/gm, '<li>$1</li>')
    .replace(/(<li>.*<\/li>)/s, '<ul>$1</ul>')
    .replace(/\n/g, '<br>')
}
