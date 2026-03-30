import React from 'react';
import { X, Info, Map, GraduationCap, Heart } from 'lucide-react';

export default function AboutPanel({ onClose }) {
  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center p-4 sm:p-6" style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }}>
      <div className="w-full max-w-2xl flex flex-col rounded-3xl overflow-hidden animate-slide-up shadow-2xl" style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)' }}>
        
        {/* Header */}
        <div className="p-6 shrink-0 z-10 shadow-sm" style={{ background: 'var(--bg-secondary)', borderBottom: '1px solid var(--border)' }}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-blue-500/10 rounded-2xl flex items-center justify-center">
                <Info className="w-6 h-6 text-blue-500" />
              </div>
              <div>
                <h2 className="font-extrabold text-2xl tracking-tight" style={{ color: 'var(--text-primary)' }}>About</h2>
                <p className="text-sm font-medium" style={{ color: 'var(--text-muted)' }}>Cognix & Chitkara University</p>
              </div>
            </div>
            <button onClick={onClose} className="w-10 h-10 rounded-xl flex items-center justify-center transition-all hover:bg-white/10 hover:rotate-90 shadow-sm" style={{ background: 'var(--bg-tertiary)' }}>
              <X size={20} style={{ color: 'var(--text-secondary)' }} />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 md:p-8 space-y-8 overflow-y-auto custom-scroll" style={{ background: 'var(--bg-primary)' }}>
          
          <section className="space-y-3">
            <h3 className="font-extrabold flex items-center gap-2 text-lg" style={{ color: 'var(--text-primary)' }}>
              <Map className="w-5 h-5 text-brand-500" />
              About Cognix
            </h3>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              <strong>Cognix</strong> is a next-generation Smart Campus Navigation System designed exclusively for Chitkara University. 
              It provides a highly interactive 3D-like map of the campus, integrating precise geolocation, a typo-tolerant spatial AI chatbot, and real-time Dijkstra-based route planning. 
              Whether you are looking for the shortest path to your next class, the nearest cafeteria, or emergency contacts, Cognix handles it instantly.
            </p>
          </section>

          <section className="space-y-3">
            <h3 className="font-extrabold flex items-center gap-2 text-lg" style={{ color: 'var(--text-primary)' }}>
              <GraduationCap className="w-5 h-5 text-purple-500" />
              About Chitkara University
            </h3>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              Established in 2010 by the Punjab State Legislature, <strong>Chitkara University</strong> (Punjab Campus) is a leading non-profit private university. 
              Spanning over 50 acres of land on the Chandigarh-Patiala National Highway (NH-64), the campus is renowned for its world-class infrastructure.
            </p>
            <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
              It features state-of-the-art academic blocks like Edison and Turing, the interactive science museum (Exploretorium), top-tier medical facilities at Neelam Hospital, and massive sports complexes. Chitkara is celebrated for its strong focus on research, entrepreneurship (CEED), and global academic integration.
            </p>
          </section>

        </div>

        {/* Footer */}
        <div className="p-4 text-center text-xs font-bold" style={{ background: 'var(--bg-tertiary)', color: 'var(--text-muted)', borderTop: '1px solid var(--border)' }}>
          <p className="flex items-center justify-center gap-1">
            Built with <Heart size={14} className="text-red-500 fill-red-500 animate-pulse" /> for Chitkara University
          </p>
        </div>

      </div>
    </div>
  );
}
