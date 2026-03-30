import React, { useState, useEffect } from 'react';
import { X, Calendar, MapPin, Clock, Tag } from 'lucide-react';

const CATEGORY_COLORS = {
  workshop: '#6366f1',
  placement: '#22c55e',
  cultural: '#f59e0b',
  seminar: '#8b5cf6',
  sports: '#ef4444',
};

export default function EventsPanel({ onClose }) {
  const [events, setEvents] = useState([]);

  useEffect(() => {
    fetch('/api/events')
      .then(r => r.json())
      .then(setEvents)
      .catch(console.error);
  }, []);

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center" style={{ background: 'rgba(0,0,0,0.5)' }}>
      <div className="w-full max-w-lg mx-4 rounded-3xl overflow-hidden animate-slide-up shadow-2xl max-h-[80vh] flex flex-col" style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)' }}>
        <div className="p-6 shrink-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-brand-500/10 rounded-xl flex items-center justify-center">
                <Calendar className="w-5 h-5 text-brand-500" />
              </div>
              <div>
                <h2 className="font-extrabold" style={{ color: 'var(--text-primary)' }}>Campus Events</h2>
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Upcoming events & activities</p>
              </div>
            </div>
            <button onClick={onClose} className="w-8 h-8 rounded-lg flex items-center justify-center transition-all hover:scale-110" style={{ background: 'var(--bg-tertiary)' }}>
              <X size={16} style={{ color: 'var(--text-secondary)' }} />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-6 pb-6 space-y-3 custom-scroll">
          {events.map((evt) => {
            const catColor = CATEGORY_COLORS[evt.category] || '#6366f1';
            return (
              <div
                key={evt.id}
                className="p-4 rounded-2xl transition-all hover:scale-[1.01]"
                style={{ background: 'var(--bg-tertiary)', border: '1px solid var(--border)' }}
              >
                <div className="flex items-start justify-between mb-2">
                  <h3 className="font-bold text-sm" style={{ color: 'var(--text-primary)' }}>{evt.title}</h3>
                  <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase" style={{ background: catColor + '15', color: catColor }}>
                    {evt.category}
                  </span>
                </div>
                <p className="text-xs mb-3" style={{ color: 'var(--text-muted)' }}>{evt.description}</p>
                <div className="flex flex-wrap gap-3 text-xs" style={{ color: 'var(--text-secondary)' }}>
                  <span className="flex items-center gap-1"><Calendar size={12} /> {evt.date}</span>
                  <span className="flex items-center gap-1"><Clock size={12} /> {evt.time}</span>
                  <span className="flex items-center gap-1"><Tag size={12} /> {evt.host}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
