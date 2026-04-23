import { motion } from 'motion/react';
import { Activity, Gauge, Map, Clock, Navigation, Zap, Database, Download, CheckCircle2 } from 'lucide-react';
import { ProcessingStats } from '../types';
import { GPSState } from '../hooks/useGPS';

interface AnalyticsHUDProps {
  stats: ProcessingStats;
  gps: GPSState;
  isScanning: boolean;
  onExport: () => void;
}

export default function AnalyticsHUD({ stats, gps, isScanning, onExport }: AnalyticsHUDProps) {
  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = Math.floor(seconds % 60);
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const speedKmH = stats.currentSpeed * 3.6;
  const avgSpeedKmH = stats.avgSpeed * 3.6;

  return (
    <div className="flex flex-col gap-4 h-full">
      {/* Odometer Panel */}
      <div className="bg-scanner-panel/80 backdrop-blur-xl border border-scanner-border rounded-xl p-4 flex flex-col relative overflow-hidden shadow-[0_0_20px_rgba(0,0,0,0.5)]">
        <div className="absolute top-0 right-0 p-2 opacity-10">
          <Gauge className="w-24 h-24" />
        </div>
        
        <div className="flex justify-between items-center mb-4 z-10">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-scanner-accent" />
            <h3 className="text-[10px] font-mono font-bold uppercase tracking-widest text-scanner-accent">Live Telemetry</h3>
          </div>
          <div className={`px-2 py-0.5 rounded text-[8px] font-mono uppercase tracking-widest border ${
            isScanning ? 'bg-scanner-good/20 text-scanner-good border-scanner-good/50' : 'bg-gray-800 text-gray-400 border-gray-600'
          }`}>
            {isScanning ? 'DATA STREAM ACTIVE' : 'STANDBY'}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 z-10">
          <div>
            <p className="text-[9px] font-mono uppercase text-gray-500 tracking-wider">Current Speed</p>
            <div className="flex items-baseline gap-1">
              <span className="text-3xl font-mono text-white font-bold tracking-tighter">{speedKmH.toFixed(1)}</span>
              <span className="text-[10px] font-mono text-gray-400 uppercase">km/h</span>
            </div>
            <div className="w-full h-1 bg-black/40 rounded overflow-hidden mt-1">
              <motion.div 
                className="h-full bg-cyan-400"
                initial={{ width: 0 }}
                animate={{ width: `${Math.min(100, (speedKmH / 120) * 100)}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
          </div>

          <div>
            <p className="text-[9px] font-mono uppercase text-gray-500 tracking-wider">Total Distance</p>
            <div className="flex items-baseline gap-1">
              <span className="text-3xl font-mono text-scanner-accent font-bold tracking-tighter">
                {stats.totalDistance > 1000 ? (stats.totalDistance / 1000).toFixed(2) : stats.totalDistance.toFixed(0)}
              </span>
              <span className="text-[10px] font-mono text-scanner-accent/60 uppercase">
                {stats.totalDistance > 1000 ? 'km' : 'm'}
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-white/5 z-10">
          <div className="flex flex-col">
            <span className="text-[8px] font-mono uppercase text-gray-500 flex items-center gap-1"><Clock className="w-3 h-3" /> Trip Time</span>
            <span className="text-sm font-mono text-white mt-1">{formatTime(stats.tripTime)}</span>
          </div>
          <div className="flex flex-col">
            <span className="text-[8px] font-mono uppercase text-gray-500 flex items-center gap-1"><Zap className="w-3 h-3" /> Avg Speed</span>
            <span className="text-sm font-mono text-white mt-1">{avgSpeedKmH.toFixed(1)} <span className="text-[8px] opacity-50">km/h</span></span>
          </div>
          <div className="flex flex-col">
            <span className="text-[8px] font-mono uppercase text-gray-500 flex items-center gap-1"><Navigation className="w-3 h-3" /> Heading</span>
            <span className="text-sm font-mono text-white mt-1">
              {gps.heading !== null ? `${gps.heading.toFixed(0)}°` : '---'}
            </span>
          </div>
        </div>
      </div>

      {/* Analytics Widget */}
      <div className="bg-scanner-panel/80 backdrop-blur-xl border border-scanner-border rounded-xl p-4 flex flex-col flex-1 shadow-[0_0_20px_rgba(0,0,0,0.5)]">
         <div className="flex items-center gap-2 mb-4">
            <Database className="w-4 h-4 text-cyan-400" />
            <h3 className="text-[10px] font-mono font-bold uppercase tracking-widest text-cyan-400">System Analytics</h3>
         </div>
         
         <div className="space-y-4">
            <div>
              <div className="flex justify-between items-center mb-1">
                <span className="text-[9px] font-mono uppercase text-gray-400">GPS Signal Integrity</span>
                <span className="text-[9px] font-mono text-scanner-good">{gps.accuracy ? `${gps.accuracy.toFixed(1)}m` : 'SEARCHING'}</span>
              </div>
              <div className="h-1.5 w-full bg-black/50 rounded overflow-hidden">
                <div className={`h-full ${!gps.isSignalLost && gps.accuracy && gps.accuracy < 20 ? 'bg-scanner-good' : 'bg-scanner-medium'} shadow-[0_0_8px_currentColor] w-[85%]`} />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1">
                <span className="text-[9px] font-mono uppercase text-gray-400">Reflectivity Health</span>
                <span className={`text-[9px] font-mono font-bold ${stats.avgReflectivity >= 95 ? 'text-scanner-good' : stats.avgReflectivity >= 80 ? 'text-scanner-medium' : 'text-scanner-bad'}`}>
                  {stats.avgReflectivity.toFixed(1)}% {stats.avgReflectivity >= 95 ? '(EXCELLENT)' : stats.avgReflectivity >= 80 ? '(WARNING)' : '(CRITICAL)'}
                </span>
              </div>
              <div className="h-1.5 w-full bg-black/50 rounded overflow-hidden">
                <div 
                  className={`h-full ${stats.avgReflectivity >= 95 ? 'bg-scanner-good shadow-[0_0_8px_var(--color-scanner-good)]' : stats.avgReflectivity >= 80 ? 'bg-scanner-medium shadow-[0_0_8px_var(--color-scanner-medium)]' : 'bg-scanner-bad shadow-[0_0_8px_var(--color-scanner-bad)]'}`}
                  style={{ width: `${Math.min(100, stats.avgReflectivity)}%` }}
                />
              </div>
            </div>
            
            <div>
              <div className="flex justify-between items-center mb-1">
                <span className="text-[9px] font-mono uppercase text-gray-400">Route Progress</span>
                <span className="text-[9px] font-mono text-purple-400">{Math.min(100, (stats.totalDistance / 5000) * 100).toFixed(1)}%</span>
              </div>
              <div className="h-1.5 w-full bg-black/50 rounded overflow-hidden">
                <div 
                  className="h-full bg-purple-500 shadow-[0_0_8px_var(--color-purple-500)]" 
                  style={{ width: `${Math.min(100, (stats.totalDistance / 5000) * 100)}%` }}
                />
              </div>
            </div>
         </div>

         {/* Survey Export */}
         <div className="mt-auto pt-4">
           <button 
             onClick={onExport}
             className="w-full py-2.5 bg-gradient-to-r from-scanner-accent/20 to-cyan-500/20 border border-scanner-accent/40 rounded hover:bg-scanner-accent/30 transition-all flex items-center justify-center gap-2 group"
           >
             <Download className="w-4 h-4 text-scanner-accent group-hover:-translate-y-1 transition-transform" />
             <span className="text-[10px] font-mono font-bold uppercase tracking-widest text-white">Export Survey Data</span>
           </button>
         </div>
      </div>
    </div>
  );
}
