import React, { useState, useMemo } from 'react';
import { X, MapPin, Compass, Navigation } from 'lucide-react';
import { calculateDistance, calculateBearing, getCompassDirection } from '../utils/geo';

export default function DirectoryPanel({ buildings, onClose, trafficData }) {
  const [refId, setRefId] = useState(buildings[0]?.id || '');
  const [searchQuery, setSearchQuery] = useState('');

  const referenceBuilding = useMemo(() => 
    buildings.find(b => b.id === refId) || buildings[0], 
  [buildings, refId]);

  const directoryList = useMemo(() => {
    if (!referenceBuilding) return [];
    
    return buildings
      .filter(b => b.id !== referenceBuilding.id)
      .map(b => {
        const dist = calculateDistance(
          referenceBuilding.coordinates.lat,
          referenceBuilding.coordinates.lng,
          b.coordinates.lat,
          b.coordinates.lng
        );
        const bear = calculateBearing(
          referenceBuilding.coordinates.lat,
          referenceBuilding.coordinates.lng,
          b.coordinates.lat,
          b.coordinates.lng
        );
        const dir = getCompassDirection(bear);
        
        return { ...b, distance: dist, direction: dir, bearing: bear };
      })
      .filter(b => b.name.toLowerCase().includes(searchQuery.toLowerCase()))
      .sort((a, b) => a.distance - b.distance);
  }, [buildings, referenceBuilding, searchQuery]);

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center p-4 sm:p-6" style={{ background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(4px)' }}>
      <div className="w-full max-w-5xl h-[90vh] sm:h-[85vh] flex flex-col rounded-3xl overflow-hidden animate-slide-up shadow-2xl" style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)' }}>
        
        {/* Header */}
        <div className="p-6 shrink-0 z-10 shadow-sm" style={{ background: 'var(--bg-secondary)', borderBottom: '1px solid var(--border)' }}>
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-brand-500/10 rounded-2xl flex items-center justify-center">
                <MapPin className="w-6 h-6 text-brand-500" />
              </div>
              <div>
                <h2 className="font-extrabold text-2xl tracking-tight" style={{ color: 'var(--text-primary)' }}>Campus Directory</h2>
                <p className="text-sm font-medium" style={{ color: 'var(--text-muted)' }}>Find distances and directions across campus</p>
              </div>
            </div>
            <button onClick={onClose} className="w-10 h-10 rounded-xl flex items-center justify-center transition-all hover:bg-white/10 hover:rotate-90" style={{ background: 'var(--bg-tertiary)' }}>
              <X size={20} style={{ color: 'var(--text-secondary)' }} />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-3xl">
            <div>
              <label className="block text-xs font-bold mb-2 uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>From (Reference Location)</label>
              <select 
                value={refId} 
                onChange={e => setRefId(e.target.value)}
                className="w-full px-4 py-3.5 rounded-xl text-sm font-bold appearance-none outline-none transition-all shadow-sm cursor-pointer"
                style={{ background: 'var(--bg-tertiary)', color: 'var(--text-primary)', border: '1px solid var(--border)' }}
              >
                {buildings.map(b => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold mb-2 uppercase tracking-wider" style={{ color: 'var(--text-muted)' }}>Search Destinations</label>
              <input 
                type="text" 
                placeholder="Search buildings..." 
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full px-4 py-3.5 rounded-xl text-sm font-semibold outline-none transition-all shadow-sm"
                style={{ background: 'var(--bg-tertiary)', color: 'var(--text-primary)', border: '1px solid var(--border)' }}
              />
            </div>
          </div>
        </div>

        {/* List Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-3" style={{ background: 'var(--bg-primary)' }}>
          {directoryList.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full py-10" style={{ color: 'var(--text-muted)' }}>
              <Compass className="w-12 h-12 mb-4 opacity-20" />
              <p className="font-bold">No locations found.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
              {directoryList.map(b => {
                let badgeColor = '#3b82f6';
                if (b.type === 'academic') badgeColor = '#8b5cf6';
                if (b.type === 'hostel') badgeColor = '#10b981';
                if (b.type === 'cafeteria') badgeColor = '#f59e0b';
                if (b.type === 'medical') badgeColor = '#ef4444';
                if (b.type === 'ground' || b.type === 'parking') badgeColor = '#64748b';

                return (
                  <div key={b.id} className="p-5 rounded-2xl flex flex-col gap-4 transition-all hover:-translate-y-1.5 hover:shadow-xl group cursor-pointer" style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)' }}>
                    
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-extrabold text-base leading-tight mb-2 tracking-tight" style={{ color: 'var(--text-primary)' }}>{b.name}</h3>
                        <span className="text-[10px] font-bold px-2.5 py-1 rounded-md uppercase tracking-wider shadow-sm" style={{ background: badgeColor + '15', color: badgeColor, border: `1px solid ${badgeColor}25` }}>
                          {b.type}
                        </span>
                      </div>
                      <div className="flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center shadow-inner" style={{ background: 'var(--bg-tertiary)', border: '1px solid var(--border)' }}>
                         <Navigation size={16} style={{ color: 'var(--text-secondary)', transform: `rotate(${b.bearing}deg)`, transition: 'transform 0.5s ease-out' }} />
                      </div>
                    </div>

                    <div className="mt-auto pt-4 flex items-center justify-between" style={{ borderTop: '1px dotted var(--border)' }}>
                      <div className="flex items-center gap-1.5 text-brand-500 font-black text-lg">
                        <span>{b.distance > 1000 ? (b.distance / 1000).toFixed(1) + ' km' : b.distance + ' m'}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        {trafficData && trafficData[b.id] && (
                           <span className="text-[10px] font-bold tracking-wider uppercase px-2 py-1 rounded-md flex items-center gap-1" style={{ color: trafficData[b.id].color, background: trafficData[b.id].color + '15' }}>
                             <div className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ background: trafficData[b.id].color }}></div> {trafficData[b.id].status}
                           </span>
                        )}
                        <div className="flex items-center gap-1.5 text-xs font-bold tracking-wide uppercase px-2 py-1 rounded-lg" style={{ background: 'var(--bg-tertiary)', color: 'var(--text-secondary)' }}>
                          <Compass size={14} />
                          <span>{b.direction}</span>
                        </div>
                      </div>
                    </div>

                  </div>
                );
              })}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
