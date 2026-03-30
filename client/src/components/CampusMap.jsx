import React, { useEffect, useRef, useMemo, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';

// Center of Chitkara University Punjab (Rajpura, NH-64)
const CENTER = [30.5165, 76.6592];
const ZOOM = 17;

// Color map for building types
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

// Type emoji map
const TYPE_EMOJI = {
  academic: '🏫', hostel: '🏠', admin: '🏛️', library: '📚',
  medical: '🏥', ground: '⚽', cafeteria: '🍔', parking: '🅿️', entrance: '🚪',
};

// Get a short label for the marker
function getShortName(name) {
  // Remove parenthetical suffixes for compact label
  return name.replace(/\s*\(.*\)/, '').trim();
}

function createIcon(type, name, isHighlighted = false, trafficInfo = null) {
  const color = TYPE_COLORS[type] || '#6366f1';
  const emoji = TYPE_EMOJI[type] || '📍';
  const shortName = getShortName(name);
  
  const fontSize = isHighlighted ? 11 : 9;
  const maxWidth = 130;
  const containerHeight = 35; // Fixed height container
  const pointerSize = isHighlighted ? 6 : 5; // Size of the bottom triangle

  const trafficHtml = trafficInfo ? `
    <div class="traffic-ring traffic-${trafficInfo.status.toLowerCase()}" style="position: absolute; bottom: -5px; left: 50%;"></div>
  ` : '';

  return L.divIcon({
    className: '',
    html: `<div style="
      width: ${maxWidth}px;
      height: ${containerHeight}px;
      display: flex; flex-direction: column; justify-content: flex-end; align-items: center;
      pointer-events: auto; cursor: pointer;
      position: relative;
      ${isHighlighted ? 'z-index: 1000;' : ''}
    ">
      ${trafficHtml}
      <!-- Badge -->
      <div style="
        background: ${color}; color: white;
        padding: 2px 5px; border-radius: 4px;
        font-family: 'Inter', sans-serif; font-size: ${fontSize}px; font-weight: 700;
        white-space: nowrap; max-width: ${maxWidth - 10}px; overflow: hidden; text-overflow: ellipsis;
        box-shadow: 0 2px 5px rgba(0,0,0,0.3);
        border: 1px solid rgba(255,255,255,0.8);
        ${isHighlighted ? 'animation: pulse 1.5s infinite; transform: scale(1.1); transform-origin: bottom center;' : ''}
        line-height: 1.2;
      ">${emoji} ${shortName}</div>
      
      <!-- Tiny Pointer Triangle (points to exact coordinate) -->
      <div style="
        width: 0; height: 0;
        border-left: ${pointerSize}px solid transparent;
        border-right: ${pointerSize}px solid transparent;
        border-top: ${pointerSize + 2}px solid ${color};
        filter: drop-shadow(0 2px 1px rgba(0,0,0,0.4));
        flex-shrink: 0;
      "></div>
    </div>`,
    iconSize: [maxWidth, containerHeight],
    iconAnchor: [maxWidth / 2, containerHeight], // Anchor to the exact bottom tip of the triangle
  });
}

// Component to handle map actions (zoom, highlight, route)
function MapController({ actions, buildings }) {
  const map = useMap();

  useEffect(() => {
    if (!actions || actions.length === 0) return;
    
    actions.forEach((action) => {
      if (action.type === 'zoom' && action.building) {
        const { lat, lng } = action.building.coordinates;
        map.flyTo([lat, lng], 18, { duration: 1.5 });
      }
      if (action.type === 'route' && action.waypoints) {
        const bounds = action.waypoints.map(w => [w.coordinates.lat, w.coordinates.lng]);
        map.flyToBounds(bounds, { padding: [60, 60], duration: 1.5 });
      }
      if (action.type === 'highlight' && action.buildings) {
        const bounds = action.buildings.map(b => [b.coordinates.lat, b.coordinates.lng]);
        if (bounds.length > 0) map.flyToBounds(bounds, { padding: [60, 60], duration: 1.5 });
      }
    });
  }, [actions, map]);

  return null;
}

export default function CampusMap({ buildings, actions, onBuildingClick, trafficData }) {
  const [walkerPos, setWalkerPos] = useState(null);
  const [isWalking, setIsWalking] = useState(false);
  const animationRef = useRef(null);
  // Extract route waypoints from actions
  const routePositions = useMemo(() => {
    if (!actions) return [];
    for (const a of actions) {
      if (a.type === 'route' && a.waypoints) {
        return a.waypoints.map(w => [w.coordinates.lat, w.coordinates.lng]);
      }
    }
    return [];
  }, [actions]);

  // Determine highlighted building IDs
  const highlightedIds = useMemo(() => {
    if (!actions) return new Set();
    const ids = new Set();
    for (const a of actions) {
      if (a.type === 'zoom' && a.building) ids.add(a.building.id);
      if (a.type === 'route' && a.from && a.to) { ids.add(a.from.id); ids.add(a.to.id); }
      if (a.type === 'highlight' && a.buildings) a.buildings.forEach(b => ids.add(b.id));
    }
    return ids;
  }, [actions]);

  // Handle path animation
  const startWalking = () => {
    if (routePositions.length < 2) return;
    setIsWalking(true);
    let step = 0;
    const totalSteps = routePositions.length * 20; // 20 interpolations per segment

    const animate = () => {
      if (step > totalSteps) {
        setIsWalking(false);
        setWalkerPos(null);
        return;
      }

      const segmentIndex = Math.floor(step / 20);
      const segmentProgress = (step % 20) / 20;

      if (segmentIndex < routePositions.length - 1) {
        const start = routePositions[segmentIndex];
        const end = routePositions[segmentIndex + 1];
        const lat = start[0] + (end[0] - start[0]) * segmentProgress;
        const lng = start[1] + (end[1] - start[1]) * segmentProgress;
        setWalkerPos([lat, lng]);
      } else {
        setWalkerPos(routePositions[routePositions.length - 1]);
      }

      step++;
      animationRef.current = setTimeout(animate, 50);
    };

    animate();
  };

  useEffect(() => {
    return () => {
      if (animationRef.current) clearTimeout(animationRef.current);
    };
  }, []);

  useEffect(() => {
    if (animationRef.current) clearTimeout(animationRef.current);
    setIsWalking(false);
    setWalkerPos(null);
  }, [actions]);

  return (
    <MapContainer center={CENTER} zoom={ZOOM} className="w-full h-full" zoomControl={false}>
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      <MapController actions={actions} buildings={buildings} />

      {/* Building Markers */}
      {buildings.map((b) => (
        <Marker
          key={b.id}
          position={[b.coordinates.lat, b.coordinates.lng]}
          icon={createIcon(b.type, b.name, highlightedIds.has(b.id), trafficData ? trafficData[b.id] : null)}
          eventHandlers={{
            click: () => onBuildingClick?.(b),
          }}
        >
          <Popup>
            <div style={{ minWidth: 200, fontFamily: 'Inter, sans-serif' }}>
              <h3 style={{ fontWeight: 800, fontSize: 15, marginBottom: 4 }}>{b.name}</h3>
              {trafficData && trafficData[b.id] && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8, fontSize: 11, fontWeight: 700, color: trafficData[b.id].color }}>
                  <div style={{ width: 8, height: 8, borderRadius: '50%', background: trafficData[b.id].color, boxShadow: `0 0 5px ${trafficData[b.id].color}` }}></div>
                  Live Status: {trafficData[b.id].status} ({trafficData[b.id].busyness}% Busy)
                </div>
              )}
              <p style={{ fontSize: 12, opacity: 0.7, marginBottom: 8 }}>{b.description?.slice(0, 100)}...</p>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <span style={{
                  padding: '2px 8px', borderRadius: 6, fontSize: 10, fontWeight: 700,
                  background: TYPE_COLORS[b.type] + '22', color: TYPE_COLORS[b.type],
                  textTransform: 'uppercase',
                }}>{b.type}</span>
                {b.floors > 0 && (
                  <span style={{ padding: '2px 8px', borderRadius: 6, fontSize: 10, fontWeight: 600, background: '#f1f5f9', color: '#475569' }}>
                    {b.floors} Floors
                  </span>
                )}
              </div>
              
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  startWalking();
                }}
                disabled={isWalking || routePositions.length === 0}
                className="mt-3 w-full py-2 rounded-xl text-xs font-bold transition-all hover:scale-105 disabled:opacity-50"
                style={{ background: 'var(--brand)', color: 'white' }}
              >
                {isWalking ? 'Walking...' : '🚶 Start Walk'}
              </button>
            </div>
          </Popup>
        </Marker>
      ))}

      {/* Walker Marker */}
      {walkerPos && (
        <Marker 
          position={walkerPos} 
          icon={L.divIcon({
            className: '',
            html: `
              <div style="font-size: 24px; filter: drop-shadow(0 2px 4px rgba(0,0,0,0.3)); transform: translate(-50%, -50%);">
                🚶‍♂️
              </div>
            `
          })}
          zIndexOffset={2000}
        />
      )}

      {/* Route Polyline */}
      {routePositions.length > 1 && (
        <Polyline
          positions={routePositions}
          pathOptions={{
            color: '#6366f1',
            weight: 5,
            opacity: 0.8,
            dashArray: '12, 8',
            lineCap: 'round',
          }}
        />
      )}
    </MapContainer>
  );
}
