import React, { useState, useEffect, useCallback, useRef } from 'react';
import CampusMap from './components/CampusMap';
import ChatPanel from './components/ChatPanel';
import SearchBar from './components/SearchBar';
import EmergencyPanel from './components/EmergencyPanel';
import EventsPanel from './components/EventsPanel';
import DirectoryPanel from './components/DirectoryPanel';
import AboutPanel from './components/AboutPanel';
import { useTrafficSimulation } from './hooks/useTrafficSimulation';
import { Sun, Moon, Navigation, Menu, X, MapPin, Info, Activity } from 'lucide-react';

export default function App() {
  const [dark, setDark] = useState(true);
  const [mapActions, setMapActions] = useState(null);
  const [selectedBuilding, setSelectedBuilding] = useState(null);
  const [buildings, setBuildings] = useState([]);
  const [showEmergency, setShowEmergency] = useState(false);
  const [showEvents, setShowEvents] = useState(false);
  const [showDirectory, setShowDirectory] = useState(false);
  const [showAbout, setShowAbout] = useState(false);
  const [showTraffic, setShowTraffic] = useState(false);
  const [chatOpen, setChatOpen] = useState(true);

  const trafficData = useTrafficSimulation(showTraffic ? buildings : null);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
  }, [dark]);

  useEffect(() => {
    fetch('/api/campus/buildings')
      .then(r => r.json())
      .then(setBuildings)
      .catch(console.error);
  }, []);

  const handleMapAction = useCallback((actions) => {
    setMapActions(actions);
  }, []);

  const handleBuildingSelect = useCallback((building) => {
    setSelectedBuilding(building);
    setMapActions([{ type: 'zoom', building }]);
  }, []);

  return (
    <div className="h-screen flex flex-col" style={{ background: 'var(--bg-primary)' }}>
      {/* Header */}
      <header className="glass h-14 flex items-center justify-between px-4 z-50 shrink-0" style={{ borderBottom: '1px solid var(--border)' }}>
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-gradient-to-br from-brand-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg shadow-brand-500/20">
            <Navigation className="w-5 h-5 text-white" />
          </div>
          <div className="flex flex-col justify-center">
            <h1 className="text-lg leading-none font-extrabold tracking-tight" style={{ color: 'var(--text-primary)' }}>Cognix</h1>
            <p className="text-[10px] mt-0.5 font-bold uppercase tracking-wider hidden sm:block opacity-70" style={{ color: 'var(--text-muted)' }}>Smart Campus • Chitkara University</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowTraffic(!showTraffic)}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all hover:scale-105 flex items-center gap-1.5 shadow-sm hidden lg:flex ${showTraffic ? 'text-white' : ''}`}
            style={{ background: showTraffic ? 'var(--danger)' : 'var(--bg-tertiary)', color: showTraffic ? '#fff' : 'var(--text-secondary)' }}
          >
            <Activity size={14} className={showTraffic ? 'animate-pulse' : ''} /> Live Traffic
          </button>
          <button
            onClick={() => setShowAbout(!showAbout)}
            className="px-3 py-1.5 rounded-xl text-xs font-bold transition-all hover:scale-105 flex items-center gap-1.5 shadow-sm hidden md:flex"
            style={{ background: 'var(--bg-tertiary)', color: 'var(--text-secondary)' }}
          >
            <Info size={14} /> About
          </button>
          <button
            onClick={() => setShowDirectory(!showDirectory)}
            className="px-3 py-1.5 rounded-xl text-xs font-bold transition-all hover:scale-105 flex items-center gap-1.5 shadow-sm"
            style={{ background: 'var(--bg-tertiary)', color: 'var(--text-secondary)' }}
          >
            <MapPin size={14} /> Directory
          </button>
          <button
            onClick={() => setShowEvents(!showEvents)}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold transition-all hover:scale-105"
            style={{ background: 'var(--bg-tertiary)', color: 'var(--text-secondary)' }}
          >
            📅 Events
          </button>
          <button
            onClick={() => setShowEmergency(!showEmergency)}
            className="px-3 py-1.5 rounded-lg text-xs font-bold text-white bg-red-500 hover:bg-red-600 transition-all hover:scale-105 shadow-md shadow-red-500/20"
          >
            🚨 SOS
          </button>
          <button
            onClick={() => setChatOpen(!chatOpen)}
            className="md:hidden px-3 py-1.5 rounded-lg text-xs font-semibold transition-all"
            style={{ background: 'var(--bg-tertiary)', color: 'var(--text-secondary)' }}
          >
            💬
          </button>
          <button
            onClick={() => setDark(!dark)}
            className="w-9 h-9 rounded-xl flex items-center justify-center transition-all hover:scale-110"
            style={{ background: 'var(--bg-tertiary)', color: 'var(--text-secondary)' }}
          >
            {dark ? <Sun size={16} /> : <Moon size={16} />}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden relative">
        {/* Chat Panel */}
        <div className={`${chatOpen ? 'w-full md:w-[420px]' : 'hidden'} shrink-0 flex flex-col z-10`}
          style={{ borderRight: '1px solid var(--border)', background: 'var(--bg-secondary)' }}>
          <SearchBar buildings={buildings} onSelect={handleBuildingSelect} />
          <ChatPanel
            onMapAction={handleMapAction}
            selectedBuilding={selectedBuilding}
          />
        </div>

        {/* Map */}
        <div className="flex-1 relative">
          <CampusMap
            buildings={buildings}
            actions={mapActions}
            onBuildingClick={handleBuildingSelect}
            trafficData={showTraffic ? trafficData : null}
          />
        </div>

        {/* Emergency Panel (Overlay) */}
        {showEmergency && (
          <EmergencyPanel onClose={() => setShowEmergency(false)} />
        )}

        {/* Events Panel (Overlay) */}
        {showEvents && (
          <EventsPanel onClose={() => setShowEvents(false)} />
        )}

        {/* Directory Panel (Overlay) */}
        {showDirectory && (
          <DirectoryPanel buildings={buildings} onClose={() => setShowDirectory(false)} trafficData={showTraffic ? trafficData : null} />
        )}

        {/* About Panel (Overlay) */}
        {showAbout && (
          <AboutPanel onClose={() => setShowAbout(false)} />
        )}
      </div>
    </div>
  );
}
