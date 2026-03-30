import React, { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, Sparkles } from 'lucide-react';

export default function ChatPanel({ onMapAction, selectedBuilding }) {
  const [messages, setMessages] = useState([
    {
      role: 'bot',
      text: `👋 Hi! I'm **Cognix**, your smart campus assistant for Chitkara University.\n\nI can help you:\n• 📍 Find locations — *"Where is Block A?"*\n• 🗺️ Navigate — *"Route from Library to Block C"*\n• 🏥 Find facilities — *"Nearest medical room"*\n• 📋 Get info — *"Tell me about the Auditorium"*\n\nWhat would you like to know?`,
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);
  const inputRef = useRef(null);

  const triviaFacts = [
    "🎓 Chitkara University was established in 2010 by the Punjab State Legislature.",
    "🌳 The sprawling campus is spread over 50 acres on the Chandigarh-Patiala National Highway.",
    "🚀 The Exploretorium is an interactive science and tech museum built to stimulate curiosity.",
    "💡 Over 250+ patents have been filed by Chitkara students and faculty in recent years!",
    "🌍 Chitkara hosts a massive 'Global Week' where professors from 50+ international universities come to teach.",
    "🍕 Square One is the most popular hub for food, socializing, and student events.",
    "💼 The university has a strong focus on entrepreneurship, supported by the CEED incubator."
  ];
  const [trivia, setTrivia] = useState('');

  useEffect(() => {
    setTrivia(triviaFacts[Math.floor(Math.random() * triviaFacts.length)]);
  }, []);

  // Auto-scroll on new message
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages]);

  // When a building is clicked on map, add context
  useEffect(() => {
    if (selectedBuilding) {
      setInput(`Tell me about ${selectedBuilding.name}`);
      inputRef.current?.focus();
    }
  }, [selectedBuilding]);

  const handleSend = async () => {
    const msg = input.trim();
    if (!msg || loading) return;

    setMessages(prev => [...prev, { role: 'user', text: msg }]);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: msg }),
      });
      const data = await res.json();
      setMessages(prev => [...prev, { role: 'bot', text: data.text }]);

      // Trigger map actions
      if (data.actions?.length > 0) {
        onMapAction?.(data.actions);
      }
    } catch (err) {
      setMessages(prev => [...prev, { role: 'bot', text: '❌ Unable to connect to server. Make sure the backend is running.' }]);
    } finally {
      setLoading(false);
    }
  };

  const quickActions = [
    'Where is Block A?',
    'Route from Library to Block C',
    'Nearest cafeteria',
    'Show all hostels',
  ];

  // Parse markdown-style bold
  const formatText = (text) => {
    return text.split('\n').map((line, i) => {
      const parts = line.split(/(\*\*[^*]+\*\*)/g).map((part, j) => {
        if (part.startsWith('**') && part.endsWith('**')) {
          return <strong key={j} style={{ color: 'var(--text-primary)' }}>{part.slice(2, -2)}</strong>;
        }
        if (part.startsWith('*') && part.endsWith('*')) {
          return <em key={j} style={{ opacity: 0.8 }}>{part.slice(1, -1)}</em>;
        }
        return part;
      });
      return <div key={i}>{parts}</div>;
    });
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-4 shrink-0" style={{ borderBottom: '1px solid var(--border)' }}>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-brand-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg shadow-brand-500/20">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className="font-extrabold text-sm" style={{ color: 'var(--text-primary)' }}>Cognix AI Assistant</h2>
            <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Smart Campus Navigation</p>
          </div>
        </div>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 custom-scroll">
        {messages.map((msg, i) => (
          <div key={i} className={`flex gap-3 animate-slide-up ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
            <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
              msg.role === 'user'
                ? 'bg-brand-500 text-white'
                : 'text-white bg-gradient-to-br from-brand-500 to-purple-600'
            }`}>
              {msg.role === 'user' ? <User size={14} /> : <Bot size={14} />}
            </div>
            <div
              className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                msg.role === 'user' ? 'rounded-tr-md' : 'rounded-tl-md'
              }`}
              style={{
                background: msg.role === 'user' ? 'var(--brand)' : 'var(--bg-tertiary)',
                color: msg.role === 'user' ? 'white' : 'var(--text-secondary)',
              }}
            >
              {formatText(msg.text)}
            </div>
          </div>
        ))}

        {/* Typing indicator */}
        {loading && (
          <div className="flex gap-3 animate-fade-in">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0 bg-gradient-to-br from-brand-500 to-purple-600 text-white">
              <Bot size={14} />
            </div>
            <div className="rounded-2xl rounded-tl-md px-4 py-3 flex gap-1" style={{ background: 'var(--bg-tertiary)' }}>
              <div className="w-2 h-2 rounded-full typing-dot" style={{ background: 'var(--text-muted)' }}></div>
              <div className="w-2 h-2 rounded-full typing-dot" style={{ background: 'var(--text-muted)' }}></div>
              <div className="w-2 h-2 rounded-full typing-dot" style={{ background: 'var(--text-muted)' }}></div>
            </div>
          </div>
        )}

        {/* Quick actions & Trivia */}
        {messages.length <= 1 && (
          <div className="space-y-4 pt-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider mb-2" style={{ color: 'var(--text-muted)' }}>Try asking:</p>
              <div className="flex flex-wrap gap-2">
                {quickActions.map((q, i) => (
                  <button
                    key={i}
                    onClick={() => { setInput(q); inputRef.current?.focus(); }}
                    className="px-3 py-2 rounded-xl text-xs font-semibold transition-all hover:scale-105 cursor-pointer shadow-sm"
                    style={{ background: 'var(--bg-tertiary)', color: 'var(--text-secondary)', border: '1px solid var(--border)' }}
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-4 rounded-xl transition-all shadow-sm" style={{ background: 'var(--bg-tertiary)', border: '1px solid var(--border)' }}>
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-brand-500 mb-2 flex items-center gap-1.5">
                <Sparkles size={14} /> Did you know?
              </h3>
              <p className="text-xs font-medium leading-relaxed italic" style={{ color: 'var(--text-secondary)' }}>
                {trivia}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Input */}
      <div className="p-4 shrink-0" style={{ borderTop: '1px solid var(--border)' }}>
        <div className="flex gap-2">
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Ask about campus locations..."
            className="flex-1 px-4 py-3 rounded-2xl text-sm font-medium transition-all focus:outline-none focus:ring-2 focus:ring-brand-500/30"
            style={{ background: 'var(--bg-tertiary)', color: 'var(--text-primary)', border: '1px solid var(--border)' }}
          />
          <button
            onClick={handleSend}
            disabled={loading || !input.trim()}
            className="w-11 h-11 rounded-2xl flex items-center justify-center transition-all hover:scale-110 disabled:opacity-40 disabled:hover:scale-100 bg-gradient-to-br from-brand-500 to-purple-600 text-white shadow-lg shadow-brand-500/20"
          >
            <Send size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
