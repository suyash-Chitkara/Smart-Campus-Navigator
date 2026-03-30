import React from 'react';
import { X, Phone, Shield, Heart, AlertTriangle } from 'lucide-react';

const emergencyContacts = [
  { label: 'Campus Security', number: '0172-2750001', icon: Shield, color: '#6366f1', desc: '24/7 campus patrol & control room' },
  { label: 'Medical Emergency', number: '0172-2750002', icon: Heart, color: '#ef4444', desc: 'Health center & ambulance' },
  { label: 'Fire Emergency', number: '101', icon: AlertTriangle, color: '#f59e0b', desc: 'Fire department dispatch' },
  { label: 'Women Helpline', number: '181', icon: Phone, color: '#ec4899', desc: 'Women safety helpline' },
  { label: 'Police', number: '100', icon: Shield, color: '#3b82f6', desc: 'Local police station' },
  { label: 'Ambulance', number: '108', icon: Heart, color: '#22c55e', desc: 'Emergency medical services' },
];

export default function EmergencyPanel({ onClose }) {
  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center" style={{ background: 'rgba(0,0,0,0.5)' }}>
      <div className="w-full max-w-md mx-4 rounded-3xl overflow-hidden animate-slide-up shadow-2xl" style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)' }}>
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-red-500/10 rounded-xl flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-red-500" />
              </div>
              <div>
                <h2 className="font-extrabold" style={{ color: 'var(--text-primary)' }}>Emergency Hub</h2>
                <p className="text-xs" style={{ color: 'var(--text-muted)' }}>Quick access to emergency services</p>
              </div>
            </div>
            <button onClick={onClose} className="w-8 h-8 rounded-lg flex items-center justify-center transition-all hover:scale-110" style={{ background: 'var(--bg-tertiary)' }}>
              <X size={16} style={{ color: 'var(--text-secondary)' }} />
            </button>
          </div>

          <div className="space-y-3">
            {emergencyContacts.map((c, i) => {
              const Icon = c.icon;
              return (
                <a
                  key={i}
                  href={`tel:${c.number}`}
                  className="flex items-center gap-4 p-4 rounded-2xl transition-all hover:scale-[1.02] group"
                  style={{ background: 'var(--bg-tertiary)', border: '1px solid var(--border)' }}
                >
                  <div className="w-11 h-11 rounded-xl flex items-center justify-center" style={{ background: c.color + '15', color: c.color }}>
                    <Icon size={20} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-sm" style={{ color: 'var(--text-primary)' }}>{c.label}</p>
                    <p className="text-xs" style={{ color: 'var(--text-muted)' }}>{c.desc}</p>
                  </div>
                  <div className="px-3 py-1.5 rounded-lg text-xs font-bold" style={{ background: c.color + '15', color: c.color }}>
                    {c.number}
                  </div>
                </a>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
