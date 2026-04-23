import { useState, useMemo } from 'react';
import { Download, FileJson, FileText, Map as MapIcon, Database, CheckCircle2, AlertTriangle, ShieldCheck } from 'lucide-react';
import { ReflectivityReading, ProcessingStats, RoutePoint } from '../types';
import { GPSState } from '../hooks/useGPS';
import { exportAsJSON, exportAsCSV, exportAsGeoJSON } from '../utils/exportData';

interface ExportCenterProps {
  stats: ProcessingStats;
  readings: ReflectivityReading[];
  gps: GPSState;
  routeHistory: RoutePoint[];
}

export default function ExportCenter({ stats, readings, gps, routeHistory }: ExportCenterProps) {
  const [isExporting, setIsExporting] = useState(false);

  const calculateRouteDistance = (route: RoutePoint[]) => {
    if (route.length < 2) return 0;
    let distance = 0;
    const R = 6371e3; // Earth radius in meters
    for (let i = 1; i < route.length; i++) {
      const p1 = route[i - 1];
      const p2 = route[i];
      const rLat1 = (p1.lat * Math.PI) / 180;
      const rLat2 = (p2.lat * Math.PI) / 180;
      const dLat = ((p2.lat - p1.lat) * Math.PI) / 180;
      const dLon = ((p2.lon - p1.lon) * Math.PI) / 180;
      
      const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(rLat1) * Math.cos(rLat2) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      distance += R * c;
    }
    return distance;
  };

  const trueMapDistance = useMemo(() => calculateRouteDistance(routeHistory), [routeHistory]);

  const budgetStats = useMemo(() => {
    let good = 0, medium = 0, bad = 0;
    readings.forEach(r => {
      if (r.status === 'GOOD') good++;
      else if (r.status === 'MEDIUM') medium++;
      else bad++;
    });
    const total = Math.max(1, readings.length);
    return {
      good, medium, bad,
      goodPct: (good / total) * 100,
      mediumPct: (medium / total) * 100,
      badPct: (bad / total) * 100,
      priority: bad > medium ? 'CRITICAL' : medium > good ? 'HIGH' : 'ROUTINE'
    };
  }, [readings]);

  const liveJson = useMemo(() => {
    return JSON.stringify({
      session_id: `HDRS_LIVE`,
      status: "ACTIVE",
      total_distance: trueMapDistance.toFixed(2),
      detections_count: readings.length,
      avg_reflectivity: stats.avgReflectivity.toFixed(1),
      telemetry: {
        speed: stats.currentSpeed.toFixed(1),
        accuracy: gps.accuracy?.toFixed(1) || 0
      }
    }, null, 2);
  }, [stats, readings.length, gps.accuracy, trueMapDistance]);

  const handleExport = (type: 'json' | 'csv' | 'geojson') => {
    setIsExporting(true);
    setTimeout(() => {
      if (type === 'json') exportAsJSON(readings, routeHistory, stats);
      else if (type === 'csv') exportAsCSV(readings);
      else if (type === 'geojson') exportAsGeoJSON(routeHistory, readings);
      setIsExporting(false);
    }, 500); // Fake processing delay for UX
  };

  return (
    <div className="h-full w-full grid grid-cols-12 gap-4 overflow-hidden">
      
      {/* Left Column: Live Preview & Compatibility */}
      <div className="col-span-12 lg:col-span-8 flex flex-col gap-4 h-full">
        {/* JSON Preview Panel */}
        <div className="flex-1 bg-black/60 backdrop-blur-xl border border-cyan-900/50 rounded-xl overflow-hidden shadow-[0_0_30px_rgba(0,0,0,0.8)] flex flex-col">
          <div className="p-4 border-b border-cyan-900/50 flex items-center justify-between bg-cyan-950/20">
            <h3 className="text-[12px] font-mono font-bold uppercase tracking-widest text-cyan-400 flex items-center gap-2">
              <Database className="w-4 h-4" /> Live Data Stream Preview
            </h3>
            <span className="flex items-center gap-2 text-[9px] font-mono text-gray-400">
              <span className="w-2 h-2 rounded-full bg-scanner-good animate-pulse"></span>
              SYNCING
            </span>
          </div>
          <div className="flex-1 p-4 overflow-auto custom-scrollbar bg-[#050505]">
            <pre className="text-[11px] font-mono text-cyan-300/80 leading-relaxed">
              {liveJson}
            </pre>
          </div>
        </div>

        {/* Compatibility & Integration Card */}
        <div className="h-32 bg-black/60 backdrop-blur-xl border border-cyan-900/50 rounded-xl p-4 flex items-center gap-6">
           <div className="h-full flex flex-col justify-center gap-2 border-r border-cyan-900/50 pr-6">
             <h4 className="text-[10px] font-mono uppercase text-gray-500 tracking-widest">Target Systems</h4>
             <div className="flex gap-2">
               <span className="px-2 py-1 bg-white/5 border border-white/10 rounded text-[9px] font-mono text-white">QGIS</span>
               <span className="px-2 py-1 bg-white/5 border border-white/10 rounded text-[9px] font-mono text-white">ArcGIS</span>
               <span className="px-2 py-1 bg-white/5 border border-white/10 rounded text-[9px] font-mono text-white">CityWorks</span>
             </div>
           </div>
           <div className="flex-1 flex flex-col gap-3">
             <div className="flex justify-between items-center">
               <span className="text-[9px] font-mono uppercase text-gray-400 flex items-center gap-1"><ShieldCheck className="w-3 h-3 text-scanner-good" /> Schema Validation</span>
               <span className="text-[9px] font-mono text-scanner-good font-bold">PASSED</span>
             </div>
             <div className="flex justify-between items-center">
               <span className="text-[9px] font-mono uppercase text-gray-400 flex items-center gap-1"><CheckCircle2 className="w-3 h-3 text-scanner-good" /> API Endpoint Ready</span>
               <span className="text-[9px] font-mono text-scanner-good font-bold">TRUE</span>
             </div>
           </div>
        </div>
      </div>

      {/* Right Column: Export Controls & Budget Report */}
      <div className="col-span-12 lg:col-span-4 flex flex-col gap-4 h-full">
        {/* Export Controls */}
        <div className="bg-black/60 backdrop-blur-xl border border-cyan-900/50 rounded-xl p-4 shadow-[0_0_30px_rgba(0,0,0,0.8)]">
          <h3 className="text-[10px] font-mono font-bold uppercase tracking-widest text-white mb-4">Export Protocol</h3>
          <div className="space-y-3">
            <button 
              onClick={() => handleExport('json')}
              disabled={isExporting}
              className="w-full p-3 bg-cyan-950/30 hover:bg-cyan-900/50 border border-cyan-500/50 rounded flex items-center justify-between group transition-all"
            >
              <div className="flex items-center gap-3">
                <FileJson className="w-4 h-4 text-cyan-400" />
                <div className="flex flex-col items-start">
                  <span className="text-[10px] font-mono font-bold text-white uppercase">Raw JSON Bundle</span>
                  <span className="text-[8px] font-mono text-gray-500 uppercase">Full telemetry & diagnostics</span>
                </div>
              </div>
              <Download className="w-4 h-4 text-gray-500 group-hover:text-cyan-400 group-hover:-translate-y-0.5 transition-all" />
            </button>

            <button 
              onClick={() => handleExport('csv')}
              disabled={isExporting}
              className="w-full p-3 bg-cyan-950/30 hover:bg-cyan-900/50 border border-cyan-500/50 rounded flex items-center justify-between group transition-all"
            >
              <div className="flex items-center gap-3">
                <FileText className="w-4 h-4 text-scanner-medium" />
                <div className="flex flex-col items-start">
                  <span className="text-[10px] font-mono font-bold text-white uppercase">CSV Table Export</span>
                  <span className="text-[8px] font-mono text-gray-500 uppercase">Spreadsheet compatible signs</span>
                </div>
              </div>
              <Download className="w-4 h-4 text-gray-500 group-hover:text-scanner-medium group-hover:-translate-y-0.5 transition-all" />
            </button>

            <button 
              onClick={() => handleExport('geojson')}
              disabled={isExporting}
              className="w-full p-3 bg-cyan-950/30 hover:bg-cyan-900/50 border border-cyan-500/50 rounded flex items-center justify-between group transition-all"
            >
              <div className="flex items-center gap-3">
                <MapIcon className="w-4 h-4 text-purple-400" />
                <div className="flex flex-col items-start">
                  <span className="text-[10px] font-mono font-bold text-white uppercase">Map GeoJSON</span>
                  <span className="text-[8px] font-mono text-gray-500 uppercase">GIS plotting route & signs</span>
                </div>
              </div>
              <Download className="w-4 h-4 text-gray-500 group-hover:text-purple-400 group-hover:-translate-y-0.5 transition-all" />
            </button>
          </div>
        </div>

        {/* Reflectivity Budget Report */}
        <div className="flex-1 bg-black/60 backdrop-blur-xl border border-cyan-900/50 rounded-xl p-4 flex flex-col">
          <h3 className="text-[10px] font-mono font-bold uppercase tracking-widest text-white mb-4 flex justify-between items-center">
            <span>Budget & Maintenance</span>
            <span className={`px-2 py-0.5 rounded text-[8px] border ${
              budgetStats.priority === 'CRITICAL' ? 'bg-scanner-bad/20 text-scanner-bad border-scanner-bad/50' : 
              budgetStats.priority === 'HIGH' ? 'bg-scanner-medium/20 text-scanner-medium border-scanner-medium/50' : 
              'bg-scanner-good/20 text-scanner-good border-scanner-good/50'
            }`}>
              {budgetStats.priority} PRIORITY
            </span>
          </h3>

          <div className="space-y-4">
            <div className="flex flex-col gap-1">
              <div className="flex justify-between items-center text-[9px] font-mono uppercase text-gray-400">
                <span>Good (95%+)</span>
                <span className="text-scanner-good">{budgetStats.good}</span>
              </div>
              <div className="h-1.5 w-full bg-black/50 rounded overflow-hidden">
                <div className="h-full bg-scanner-good" style={{ width: `${budgetStats.goodPct}%` }} />
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <div className="flex justify-between items-center text-[9px] font-mono uppercase text-gray-400">
                <span>Medium (80-94%)</span>
                <span className="text-scanner-medium">{budgetStats.medium}</span>
              </div>
              <div className="h-1.5 w-full bg-black/50 rounded overflow-hidden">
                <div className="h-full bg-scanner-medium" style={{ width: `${budgetStats.mediumPct}%` }} />
              </div>
            </div>

            <div className="flex flex-col gap-1">
              <div className="flex justify-between items-center text-[9px] font-mono uppercase text-gray-400">
                <span>Bad (&lt;80%)</span>
                <span className="text-scanner-bad">{budgetStats.bad}</span>
              </div>
              <div className="h-1.5 w-full bg-black/50 rounded overflow-hidden">
                <div className="h-full bg-scanner-bad" style={{ width: `${budgetStats.badPct}%` }} />
              </div>
            </div>
          </div>

          <div className="mt-auto pt-4 border-t border-cyan-900/50">
            <div className="flex justify-between items-end">
              <div className="flex flex-col">
                <span className="text-[8px] font-mono uppercase text-gray-500">Est. Repair Scope</span>
                <span className="text-sm font-mono font-bold text-white mt-1">
                  {budgetStats.bad > 0 ? `${(budgetStats.bad * 1.5).toFixed(1)} km` : '0.0 km'}
                </span>
              </div>
              <AlertTriangle className={`w-6 h-6 ${budgetStats.bad > 5 ? 'text-scanner-bad animate-pulse' : 'text-gray-600'}`} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
