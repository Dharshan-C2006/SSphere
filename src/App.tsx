/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useCallback, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Activity, 
  Map as MapIcon, 
  Settings, 
  Info, 
  Terminal, 
  Download,
  Play,
  Square,
  RefreshCw,
  Search,
  LayoutDashboard,
  Cpu,
  Database
} from 'lucide-react';
import VideoFeed from './components/VideoFeed';
import RetroMap from './components/RetroMap';
import AnalyticsHUD from './components/AnalyticsHUD';
import SystemTelemetry from './components/SystemTelemetry';
import AnalyticsCharts from './components/AnalyticsCharts';
import ExportCenter from './components/ExportCenter';
import { useGPS } from './hooks/useGPS';
import { ReflectivityReading, ProcessingStats } from './types';

export default function App() {
  const [readings, setReadings] = useState<ReflectivityReading[]>([]);
  const [isScanning, setIsScanning] = useState(false);
  const [tripStartTime, setTripStartTime] = useState<number | null>(null);
  const [stats, setStats] = useState<ProcessingStats>({
    fps: 0,
    framesProcessed: 0,
    detectionsCount: 0,
    avgReflectivity: 0,
    totalDistance: 0,
    currentSpeed: 0,
    avgSpeed: 0,
    tripTime: 0
  });
  
  const gps = useGPS([37.7749, -122.4194]);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'map' | 'code' | 'export'>('dashboard');

  // Sync GPS speed/time with stats
  useEffect(() => {
    if (isScanning && tripStartTime) {
      const now = Date.now();
      const elapsedSec = (now - tripStartTime) / 1000;
      setStats(prev => ({
        ...prev,
        currentSpeed: gps.speed,
        tripTime: elapsedSec,
        avgSpeed: prev.totalDistance / Math.max(1, elapsedSec)
      }));
    }
  }, [gps.speed, gps.lastUpdate, isScanning, tripStartTime]);

  const toggleScan = () => {
    if (!isScanning) {
      setTripStartTime(Date.now());
      setIsScanning(true);
    } else {
      setIsScanning(false);
    }
  };

  const handleNewReading = useCallback((reading: ReflectivityReading) => {
    setReadings(prev => [reading, ...prev].slice(0, 50));
  }, []);

  const handleStatsUpdate = useCallback((newStats: ProcessingStats) => {
    setStats(prev => {
      const distanceDiff = newStats.totalDistance - prev.totalDistance;
      if (distanceDiff > 0 && isScanning) {
        gps.simulateStep(distanceDiff);
      }

      return {
        ...prev,
        fps: newStats.fps,
        framesProcessed: prev.framesProcessed + newStats.framesProcessed,
        detectionsCount: newStats.detectionsCount,
        avgReflectivity: newStats.avgReflectivity,
        totalDistance: newStats.totalDistance
      };
    });
  }, [gps, isScanning]);

  const downloadReport = () => {
    setActiveTab('export');
  };

  const pythonCode = `# HDRS V2: Semantic Segmentation Engine
import cv2
import numpy as np

def segment_lanes(frame):
    """
    SHIFT: Deep Semantic Segmentation approach
    Produces pixel-mask of road surface features.
    """
    mask = apply_segmentation_model(frame)
    lane_points = np.where(mask > 0.5)
    return lane_points

def estimate_visual_odometry(prev_pts, curr_pts):
    """
    LVO (Lane Visual Odometry): Calculates real-world distance 
    based on the pixel-displacement.
    """
    dy = np.mean(curr_pts[:, 1]) - np.mean(prev_pts[:, 1])
    return dy * SCALE_FACTOR
`;

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-[#020617] cyberpunk-grid relative text-gray-200">
      {/* Global Cyberpunk Overlay */}
      <div className="pointer-events-none absolute inset-0 z-0 bg-gradient-to-b from-[#020617]/50 via-transparent to-[#020617] mix-blend-overlay"></div>
      
      {/* Top Header */}
      <header className="h-16 border-b border-cyan-500/30 bg-[#020617]/80 backdrop-blur-md flex items-center justify-between px-6 z-50 relative shadow-[0_4px_30px_rgba(34,211,238,0.15)]">
        <div className="absolute bottom-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-cyan-400 to-transparent opacity-50"></div>
        
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 bg-black border border-cyan-400 rounded-lg flex items-center justify-center font-bold text-cyan-400 shadow-[0_0_15px_rgba(34,211,238,0.5)] relative overflow-hidden group">
            <div className="absolute inset-0 bg-cyan-400/20 group-hover:bg-cyan-400/40 transition-colors"></div>
            H
          </div>
          <div>
            <h1 className="text-sm font-bold tracking-widest uppercase text-white drop-shadow-[0_0_8px_rgba(255,255,255,0.5)] flex items-center gap-2">
              Autonomous HDRS <span className="px-1.5 py-0.5 rounded text-[8px] bg-cyan-500/20 text-cyan-400 border border-cyan-500/30">V3.0</span>
            </h1>
            <p className="text-[10px] font-mono text-cyan-400/70 uppercase tracking-[0.2em]">System ID: PRIME-04 // Kalman Filter Active</p>
          </div>
        </div>

        <nav className="flex items-center gap-2 bg-black/40 p-1.5 rounded-lg border border-cyan-900/50 shadow-inner">
           {[
             { id: 'dashboard', icon: LayoutDashboard, label: 'Dash' },
             { id: 'map', icon: MapIcon, label: 'Map' },
             { id: 'code', icon: Terminal, label: 'Core' },
             { id: 'export', icon: Database, label: 'Export' }
           ].map(tab => (
             <button
               key={tab.id}
               onClick={() => setActiveTab(tab.id as any)}
               className={`flex items-center gap-2 px-4 py-1.5 rounded-md text-[10px] font-mono uppercase tracking-widest transition-all ${
                 activeTab === tab.id 
                 ? 'bg-cyan-950/80 text-cyan-300 border border-cyan-500/50 shadow-[0_0_10px_rgba(34,211,238,0.3)]' 
                 : 'text-gray-500 hover:text-cyan-400 hover:bg-cyan-950/30 border border-transparent'
               }`}
             >
               <tab.icon className="w-3.5 h-3.5" />
               <span className="hidden sm:inline">{tab.label}</span>
             </button>
           ))}
        </nav>

        <div className="flex items-center gap-6">
           <div className="flex flex-col items-end">
              <span className="text-[9px] font-mono text-cyan-400 animate-pulse tracking-[0.3em] font-bold">SYSTEM ONLINE</span>
              <span className="text-[10px] font-mono text-gray-400">{new Date().toLocaleTimeString()}</span>
           </div>
           <button 
             onClick={toggleScan}
             className={`flex items-center gap-2 px-6 py-2.5 rounded-md font-mono text-[10px] font-bold uppercase tracking-widest transition-all relative overflow-hidden group ${
               isScanning 
               ? 'bg-red-950/50 text-red-400 border border-red-500 shadow-[0_0_20px_rgba(239,68,68,0.4)]' 
               : 'bg-cyan-950/50 text-cyan-400 border border-cyan-500 shadow-[0_0_20px_rgba(34,211,238,0.4)] hover:bg-cyan-900/80'
             }`}
           >
             <div className="absolute inset-0 bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity"></div>
             {isScanning ? <Square className="w-3 h-3 fill-current" /> : <Play className="w-3 h-3 fill-current" />}
             {isScanning ? 'Halt Scan' : 'Init Scan'}
           </button>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 overflow-hidden relative p-4 z-10">
        <AnimatePresence mode="wait">
          {activeTab === 'dashboard' ? (
            <motion.div 
              key="dashboard"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="w-full h-full flex flex-col gap-4 overflow-y-auto custom-scrollbar overflow-x-hidden pr-2"
            >
              {/* Top Row: Vision & HUD */}
              <div className="grid grid-cols-12 gap-4 h-[65vh] shrink-0">
                {/* Vision Panel */}
                <div className="col-span-12 lg:col-span-8 h-full rounded-xl overflow-hidden border border-cyan-900/50 shadow-[0_0_30px_rgba(0,0,0,0.8)] relative group">
                  <div className="absolute inset-0 border border-cyan-400/20 rounded-xl pointer-events-none z-50"></div>
                  <VideoFeed 
                     isScanning={isScanning}
                     onNewReading={handleNewReading}
                     onStatsUpdate={handleStatsUpdate}
                     currentGPS={gps.coords}
                     stats={stats}
                     readings={readings}
                  />
                </div>

                {/* Analytics HUD Sidebar */}
                <div className="col-span-12 lg:col-span-4 h-full">
                  <AnalyticsHUD stats={stats} gps={gps} isScanning={isScanning} onExport={downloadReport} />
                </div>
              </div>

              {/* Bottom Row: Telemetry & Charts */}
              <div className="grid grid-cols-12 gap-4 h-[250px] shrink-0 mb-4">
                 <div className="col-span-12 lg:col-span-4 h-full">
                   <SystemTelemetry />
                 </div>
                 <div className="col-span-12 lg:col-span-8 h-full">
                   <AnalyticsCharts routeHistory={gps.routeHistory} maxSpeed={120} />
                 </div>
              </div>
            </motion.div>
          ) : activeTab === 'export' ? (
            <motion.div 
              key="export"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              className="w-full h-full"
            >
              <ExportCenter stats={stats} readings={readings} gps={gps} routeHistory={gps.routeHistory} />
            </motion.div>
          ) : (
            <motion.div 
              key="other"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="h-full grid grid-cols-12 gap-4 overflow-hidden"
            >
              {/* Left Column: Map/Code */}
              <div className={`${activeTab === 'map' ? 'col-span-12' : 'col-span-12 lg:col-span-8'} flex flex-col gap-4 h-full overflow-hidden`}>
                <div className="flex-1 min-h-0 overflow-hidden bg-black/40 backdrop-blur-xl rounded-xl border border-cyan-900/50 shadow-[0_0_30px_rgba(0,0,0,0.8)] relative">
                  {activeTab === 'map' ? (
                    <RetroMap readings={readings} currentPos={gps.coords} routeHistory={gps.routeHistory} />
                  ) : (
                    <div className="h-full p-6 overflow-auto font-mono custom-scrollbar">
                      <div className="flex items-center justify-between mb-6 pb-2 border-b border-cyan-900/50">
                        <div className="flex items-center gap-3">
                          <Terminal className="w-5 h-5 text-cyan-400" />
                          <span className="text-sm font-bold uppercase tracking-widest text-cyan-100">hdrs_core.py</span>
                        </div>
                        <span className="text-[10px] text-cyan-500/50 px-2 py-1 border border-cyan-900/50 rounded">READ_ONLY</span>
                      </div>
                      <pre className="text-xs text-cyan-300/80 whitespace-pre-wrap leading-relaxed">
                        {pythonCode}
                      </pre>
                    </div>
                  )}
                </div>
              </div>

              {/* Right Column: Analysis Sidebar for Map/Code view */}
              {activeTab !== 'map' && (
                <div className="col-span-12 lg:col-span-4 flex flex-col gap-4 h-full overflow-hidden">
                   <div className="flex-1 bg-black/40 backdrop-blur-xl rounded-xl border border-cyan-900/50 flex flex-col overflow-hidden shadow-[0_0_30px_rgba(0,0,0,0.8)]">
                      <div className="p-4 border-b border-cyan-900/50 flex items-center justify-between bg-cyan-950/20">
                        <h2 className="text-[10px] font-mono font-bold uppercase tracking-widest text-cyan-300 flex items-center gap-2">
                          <Cpu className="w-3.5 h-3.5" /> Live Data Stream
                        </h2>
                      </div>
                      <div className="flex-1 overflow-y-auto p-4 space-y-2 custom-scrollbar">
                         {readings.map((r) => (
                           <div key={r.id} className="p-2.5 bg-black/60 border border-cyan-900/30 rounded flex justify-between items-center font-mono text-[10px] hover:border-cyan-500/50 transition-colors">
                              <span className="text-gray-300 truncate max-w-[140px] uppercase font-bold tracking-wider">{r.label}</span>
                              <span className={`px-2 py-0.5 rounded font-bold ${r.status === 'GOOD' ? 'bg-scanner-good/20 text-scanner-good' : 'bg-scanner-bad/20 text-scanner-bad'}`}>
                                {r.reflectivity.toFixed(0)}%
                              </span>
                           </div>
                         ))}
                         {readings.length === 0 && (
                           <div className="h-full flex items-center justify-center text-[10px] font-mono text-cyan-500/40 uppercase tracking-widest">
                             Waiting for telemetry...
                           </div>
                         )}
                      </div>
                   </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer / Status Bar */}
      <footer className="h-8 border-t border-cyan-900/50 bg-[#020617]/90 flex items-center justify-between px-6 z-50 overflow-hidden text-[9px] font-mono text-cyan-500/60 uppercase tracking-widest">
         <div className="flex items-center gap-6">
            <span className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 bg-cyan-500 rounded-full animate-pulse"></span> CPU: {isScanning ? 42 : 12}%</span>
            <span>MEM: 1.2GB</span>
            <span>FPS: {stats.fps.toFixed(1)}</span>
         </div>
         <div className="flex items-center gap-4">
            <span>HDRS VER 3.0 // AUTONOMOUS_HUD</span>
         </div>
      </footer>
    </div>
  );
}
