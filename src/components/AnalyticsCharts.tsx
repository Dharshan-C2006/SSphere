import { useMemo } from 'react';
import { RoutePoint } from '../types';
import { TrendingUp, Activity } from 'lucide-react';

interface AnalyticsChartsProps {
  routeHistory: RoutePoint[];
  maxSpeed?: number;
}

export default function AnalyticsCharts({ routeHistory, maxSpeed = 120 }: AnalyticsChartsProps) {
  // Take last 50 points for the moving chart
  const data = useMemo(() => routeHistory.slice(-50), [routeHistory]);

  const generatePath = (points: RoutePoint[], valueKey: 'speed' | 'accuracy', maxY: number) => {
    if (points.length < 2) return '';
    
    const width = 300; // viewBox width
    const height = 100; // viewBox height
    const dx = width / Math.max(1, points.length - 1);
    
    const path = points.map((p, i) => {
      const x = i * dx;
      // Provide a fallback for accuracy if it's missing (assume 100% stable if missing for demo)
      const val = valueKey === 'speed' ? p.speed * 3.6 : (p as any).accuracy || 10;
      const normalizedY = Math.max(0, Math.min(1, val / maxY));
      const y = height - (normalizedY * height);
      return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
    }).join(' ');

    return path;
  };

  const speedPath = generatePath(data, 'speed', maxSpeed);
  // For stability, lower number (accuracy in meters) is better. Let's invert it for the chart.
  // We'll treat 0m as 100 height, and 50m as 0 height. MaxY = 50.
  const stabilityPath = generatePath(data, 'accuracy', 50);

  return (
    <div className="bg-black/60 backdrop-blur-xl border border-cyan-900/50 rounded-xl p-4 shadow-[0_0_20px_rgba(0,0,0,0.8)] h-full flex flex-col gap-4">
      <div className="flex-1 border border-cyan-900/30 bg-black/40 rounded p-3 relative overflow-hidden group">
        <div className="flex justify-between items-center mb-2">
          <span className="text-[9px] font-mono text-cyan-500 uppercase tracking-widest flex items-center gap-1">
            <TrendingUp className="w-3 h-3" /> Speed Trend (km/h)
          </span>
          <span className="text-[9px] text-gray-500 font-mono">Last 50s</span>
        </div>
        
        <div className="w-full h-16 relative">
          {/* Background Grid */}
          <div className="absolute inset-0 grid grid-rows-4 grid-cols-4 opacity-10">
            {[...Array(16)].map((_, i) => <div key={i} className="border-[0.5px] border-cyan-400"></div>)}
          </div>
          
          <svg viewBox="0 0 300 100" preserveAspectRatio="none" className="w-full h-full overflow-visible">
            {/* Area Fill */}
            <path 
              d={`${speedPath} L 300 100 L 0 100 Z`} 
              fill="url(#speedGradient)" 
              opacity="0.3" 
            />
            {/* Line */}
            <path 
              d={speedPath} 
              fill="none" 
              stroke="#22d3ee" 
              strokeWidth="3" 
              strokeLinejoin="round" 
              strokeLinecap="round" 
              className="drop-shadow-[0_0_8px_rgba(34,211,238,0.8)]"
            />
            <defs>
              <linearGradient id="speedGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#22d3ee" stopOpacity="1" />
                <stop offset="100%" stopColor="#22d3ee" stopOpacity="0" />
              </linearGradient>
            </defs>
          </svg>
        </div>
      </div>

      <div className="flex-1 border border-cyan-900/30 bg-black/40 rounded p-3 relative overflow-hidden">
        <div className="flex justify-between items-center mb-2">
          <span className="text-[9px] font-mono text-purple-400 uppercase tracking-widest flex items-center gap-1">
            <Activity className="w-3 h-3" /> Signal Stability
          </span>
        </div>
        
        <div className="w-full h-16 relative">
          <svg viewBox="0 0 300 100" preserveAspectRatio="none" className="w-full h-full overflow-visible">
            <path 
              d={`${stabilityPath} L 300 100 L 0 100 Z`} 
              fill="url(#stabilityGradient)" 
              opacity="0.2" 
            />
            <path 
              d={stabilityPath} 
              fill="none" 
              stroke="#a855f7" 
              strokeWidth="2" 
              strokeLinejoin="round" 
              className="drop-shadow-[0_0_5px_rgba(168,85,247,0.8)]"
            />
            <defs>
              <linearGradient id="stabilityGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#a855f7" stopOpacity="1" />
                <stop offset="100%" stopColor="#a855f7" stopOpacity="0" />
              </linearGradient>
            </defs>
          </svg>
        </div>
      </div>
    </div>
  );
}
