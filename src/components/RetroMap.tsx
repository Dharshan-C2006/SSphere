import { MapContainer, TileLayer, CircleMarker, Popup, useMap, Polyline } from 'react-leaflet';
import { ReflectivityReading, RoutePoint } from '../types';
import { useEffect, useMemo, useState } from 'react';
import { Play } from 'lucide-react';
import L from 'leaflet';

interface RetroMapProps {
  readings: ReflectivityReading[];
  currentPos: [number, number];
  routeHistory?: RoutePoint[];
}

function MapController({ readings, currentPos, routeHistory = [] }: RetroMapProps) {
  const map = useMap();
  
  useEffect(() => {
    // Collect all points of interest for bounds
    const allPoints: [number, number][] = [currentPos];
    if (readings.length > 0) {
      allPoints.push(...readings.map(r => [r.lat, r.lon] as [number, number]));
    }
    if (routeHistory.length > 0) {
      allPoints.push(...routeHistory.map(r => [r.lat, r.lon] as [number, number]));
    }

    if (allPoints.length <= 1) {
      map.setView(currentPos, 16);
      return;
    }

    const bounds = L.latLngBounds(allPoints);
    map.fitBounds(bounds, { padding: [50, 50], maxZoom: 18 });
  }, [readings, currentPos, routeHistory, map]);

  return null;
}

export default function RetroMap({ readings, currentPos, routeHistory = [] }: RetroMapProps) {
  const [replayIdx, setReplayIdx] = useState(-1);

  useEffect(() => {
    if (replayIdx >= 0 && replayIdx < routeHistory.length) {
      const timer = setTimeout(() => {
        setReplayIdx(prev => prev + 1);
      }, 50); // fast playback
      return () => clearTimeout(timer);
    } else if (replayIdx >= routeHistory.length) {
      setReplayIdx(-1);
    }
  }, [replayIdx, routeHistory]);

  const getColor = (status: string) => {
    switch (status) {
      case 'GOOD': return '#10b981';
      case 'MEDIUM': return '#f59e0b';
      case 'BAD': return '#ef4444';
      default: return '#ccc';
    }
  };

  const trailPositions = useMemo(() => {
    return routeHistory.map(r => [r.lat, r.lon] as [number, number]);
  }, [routeHistory]);

  return (
    <div className="h-full w-full rounded-xl overflow-hidden border border-scanner-border relative shadow-[0_0_50px_rgba(0,0,0,0.5)]">
      {/* Cyberpunk Overlay Effects */}
      <div className="absolute inset-0 pointer-events-none z-[400] shadow-[inset_0_0_50px_rgba(0,0,0,0.8)] mix-blend-overlay"></div>
      <div className="absolute top-0 left-0 w-full h-[1px] bg-cyan-400/50 shadow-[0_0_10px_#22d3ee] z-[400]"></div>
      
      <MapContainer 
        center={currentPos} 
        zoom={16} 
        scrollWheelZoom={true}
        zoomControl={false}
        className="h-full w-full"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.google.com/maps">Google Maps</a>'
          url="https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}"
        />
        <MapController readings={readings} currentPos={currentPos} routeHistory={routeHistory} />
        
        {trailPositions.length > 1 && (
          <Polyline 
            positions={trailPositions} 
            pathOptions={{ 
              color: '#22d3ee', // Cyan
              weight: 4, 
              opacity: 0.8,
              lineCap: 'round',
              lineJoin: 'round',
              className: 'pulse-line'
            }} 
          />
        )}

        {readings.map((reading) => (
          <CircleMarker
            key={reading.id}
            center={[reading.lat, reading.lon]}
            radius={8}
            pathOptions={{ 
              fillColor: getColor(reading.status), 
              fillOpacity: 1,
              color: '#000',
              weight: 2
            }}
          >
            <Popup className="cyber-popup">
              <div className="text-[10px] font-mono p-1">
                <p className="font-bold border-b border-gray-700 pb-1 mb-1 text-cyan-400 uppercase tracking-wider">{reading.label}</p>
                <p className="text-gray-300">Reflectivity: <span className="text-white">{reading.reflectivity.toFixed(1)}%</span></p>
                <p className="text-gray-300">Status: <span className="text-white font-bold" style={{ color: getColor(reading.status) }}>{reading.status}</span></p>
                <p className="mt-2 text-[8px] opacity-40">{reading.lat.toFixed(5)}, {reading.lon.toFixed(5)}</p>
              </div>
            </Popup>
          </CircleMarker>
        ))}

        {/* Current Vehicle Position */}
        <CircleMarker
          center={currentPos}
          radius={8}
          pathOptions={{
            fillColor: '#fff',
            fillOpacity: 1,
            color: '#22d3ee',
            weight: 3,
            className: 'vehicle-marker-pulse'
          }}
        />

        {/* Replay Marker */}
        {replayIdx >= 0 && routeHistory[replayIdx] && (
          <CircleMarker
            center={[routeHistory[replayIdx].lat, routeHistory[replayIdx].lon]}
            radius={10}
            pathOptions={{
              fillColor: '#f59e0b',
              fillOpacity: 1,
              color: '#000',
              weight: 2,
              className: 'pulse-line'
            }}
          />
        )}
      </MapContainer>
      
      <div className="absolute top-4 left-4 z-[1000] bg-black/80 p-3 border border-scanner-border/50 backdrop-blur-md rounded-lg">
        <p className="text-[9px] font-mono uppercase tracking-widest text-cyan-500 font-bold mb-2 flex items-center gap-2">
          <div className="w-1.5 h-1.5 bg-cyan-500 rounded-full animate-pulse"></div> Live Map Feed
        </p>
        <div className="flex flex-col gap-1.5 mt-2">
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full bg-scanner-good border border-black shadow-[0_0_5px_var(--color-scanner-good)]"></div>
            <span className="text-[9px] font-mono text-gray-300">GOOD (&gt;70%)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full bg-scanner-medium border border-black shadow-[0_0_5px_var(--color-scanner-medium)]"></div>
            <span className="text-[9px] font-mono text-gray-300">MED (40-70%)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full bg-scanner-bad border border-black shadow-[0_0_5px_var(--color-scanner-bad)]"></div>
            <span className="text-[9px] font-mono text-gray-300">BAD (&lt;40%)</span>
          </div>
        </div>

        {routeHistory.length > 0 && (
          <button 
            onClick={() => setReplayIdx(0)}
            disabled={replayIdx >= 0}
            className="w-full flex items-center justify-center gap-2 py-1.5 mt-2 bg-cyan-950/50 hover:bg-cyan-900 border border-cyan-500/50 rounded text-[9px] font-mono text-cyan-400 uppercase transition-colors disabled:opacity-50"
          >
            <Play className="w-3 h-3" /> {replayIdx >= 0 ? 'Replaying...' : 'Replay Route'}
          </button>
        )}
      </div>
    </div>
  );
}
