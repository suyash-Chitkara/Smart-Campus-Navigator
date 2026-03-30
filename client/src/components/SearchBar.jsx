import React, { useState, useRef, useEffect } from 'react';
import { Search, X, MapPin } from 'lucide-react';

const TYPE_COLORS = {
  academic: '#6366f1',
  hostel: '#f59e0b',
  admin: '#10b981',
  library: '#8b5cf6',
  medical: '#ef4444',
  ground: '#22c55e',
  cafeteria: '#f97316',
  parking: '#64748b',
  entrance: '#06b6d4',
};

export default function SearchBar({ buildings, onSelect }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [show, setShow] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }
    const q = query.toLowerCase();
    const filtered = buildings.filter(b => {
      const text = `${b.name} ${b.type} ${(b.departments || []).join(' ')} ${(b.amenities || []).join(' ')}`.toLowerCase();
      return text.includes(q);
    });
    setResults(filtered.slice(0, 6));
    setShow(true);
  }, [query, buildings]);

  const handleSelect = (building) => {
    onSelect(building);
    setQuery('');
    setShow(false);
  };

  return (
    <div className="relative p-3" style={{ borderBottom: '1px solid var(--border)' }}>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: 'var(--text-muted)' }} />
        <input
          ref={inputRef}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => query && setShow(true)}
          onBlur={() => setTimeout(() => setShow(false), 200)}
          placeholder="Search buildings, labs, hostels..."
          className="w-full pl-10 pr-8 py-2.5 rounded-xl text-sm font-medium transition-all focus:outline-none focus:ring-2 focus:ring-brand-500/30"
          style={{ background: 'var(--bg-tertiary)', color: 'var(--text-primary)', border: '1px solid var(--border)' }}
        />
        {query && (
          <button onClick={() => { setQuery(''); setShow(false); }} className="absolute right-3 top-1/2 -translate-y-1/2">
            <X size={14} style={{ color: 'var(--text-muted)' }} />
          </button>
        )}
      </div>

      {/* Dropdown */}
      {show && results.length > 0 && (
        <div
          className="absolute left-3 right-3 top-[calc(100%+4px)] rounded-xl overflow-hidden z-50 shadow-lg border animate-slide-up"
          style={{ background: 'var(--bg-secondary)', borderColor: 'var(--border)' }}
        >
          {results.map((b) => (
            <button
              key={b.id}
              onClick={() => handleSelect(b)}
              className="w-full flex items-center gap-3 px-4 py-3 text-left transition-all hover:brightness-95"
              style={{ background: 'var(--bg-secondary)' }}
            >
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                style={{ background: TYPE_COLORS[b.type] + '22', color: TYPE_COLORS[b.type] }}
              >
                <MapPin size={14} />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold truncate" style={{ color: 'var(--text-primary)' }}>{b.name}</p>
                <p className="text-xs truncate" style={{ color: 'var(--text-muted)' }}>{b.type} • {b.floors > 0 ? `${b.floors} floors` : 'Open area'}</p>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
