import { useEffect, useState } from 'react';
import { Cpu, HardDrive, Wifi, Battery, BatteryCharging, Server, Radio } from 'lucide-react';
import { motion } from 'motion/react';

interface TelemetryData {
  cpuLoad: number;
  memoryLoad: number;
  latency: number;
  batteryLevel: number;
  isCharging: boolean;
  sensorHealth: number;
}

export default function SystemTelemetry() {
  const [data, setData] = useState<TelemetryData>({
    cpuLoad: 12,
    memoryLoad: 45,
    latency: 24,
    batteryLevel: 100,
    isCharging: true,
    sensorHealth: 98
  });

  useEffect(() => {
    // Attempt to get real battery data if supported
    if ('getBattery' in navigator) {
      (navigator as any).getBattery().then((battery: any) => {
        setData(prev => ({ ...prev, batteryLevel: battery.level * 100, isCharging: battery.charging }));
        battery.addEventListener('levelchange', () => {
          setData(prev => ({ ...prev, batteryLevel: battery.level * 100 }));
        });
        battery.addEventListener('chargingchange', () => {
          setData(prev => ({ ...prev, isCharging: battery.charging }));
        });
      });
    }

    // Simulate fluctuating telemetry
    const interval = setInterval(() => {
      setData(prev => ({
        ...prev,
        cpuLoad: Math.min(100, Math.max(5, prev.cpuLoad + (Math.random() * 10 - 5))),
        memoryLoad: Math.min(95, Math.max(30, prev.memoryLoad + (Math.random() * 2 - 1))),
        latency: Math.min(200, Math.max(10, prev.latency + (Math.random() * 15 - 7))),
        sensorHealth: Math.min(100, Math.max(80, prev.sensorHealth + (Math.random() * 2 - 0.5)))
      }));
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  const getStatusColor = (val: number, inverse = false) => {
    if (inverse) {
      return val > 80 ? 'text-scanner-bad' : val > 50 ? 'text-scanner-medium' : 'text-scanner-good';
    }
    return val > 80 ? 'text-scanner-good' : val > 50 ? 'text-scanner-medium' : 'text-scanner-bad';
  };

  return (
    <div className="bg-black/60 backdrop-blur-xl border border-cyan-900/50 rounded-xl p-4 shadow-[0_0_20px_rgba(0,0,0,0.8)] h-full flex flex-col">
      <div className="flex items-center gap-2 mb-4 pb-2 border-b border-cyan-900/50">
        <Server className="w-4 h-4 text-cyan-400" />
        <h3 className="text-[10px] font-mono font-bold uppercase tracking-widest text-cyan-400">System Telemetry</h3>
      </div>

      <div className="grid grid-cols-2 gap-4 flex-1">
        {/* CPU */}
        <div className="flex flex-col gap-1 border border-cyan-900/30 p-2 rounded bg-black/40">
          <div className="flex justify-between items-center text-[9px] font-mono uppercase text-gray-500">
            <span className="flex items-center gap-1"><Cpu className="w-3 h-3" /> CPU Load</span>
            <span className={getStatusColor(data.cpuLoad, true)}>{data.cpuLoad.toFixed(1)}%</span>
          </div>
          <div className="h-1 w-full bg-black/50 rounded overflow-hidden mt-1">
            <motion.div 
              className={`h-full ${data.cpuLoad > 80 ? 'bg-scanner-bad' : 'bg-cyan-400'}`}
              animate={{ width: `${data.cpuLoad}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>
        </div>

        {/* Memory */}
        <div className="flex flex-col gap-1 border border-cyan-900/30 p-2 rounded bg-black/40">
          <div className="flex justify-between items-center text-[9px] font-mono uppercase text-gray-500">
            <span className="flex items-center gap-1"><HardDrive className="w-3 h-3" /> Memory</span>
            <span className={getStatusColor(data.memoryLoad, true)}>{data.memoryLoad.toFixed(1)}%</span>
          </div>
          <div className="h-1 w-full bg-black/50 rounded overflow-hidden mt-1">
            <motion.div 
              className="h-full bg-cyan-400"
              animate={{ width: `${data.memoryLoad}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>
        </div>

        {/* Network */}
        <div className="flex flex-col gap-1 border border-cyan-900/30 p-2 rounded bg-black/40">
          <div className="flex justify-between items-center text-[9px] font-mono uppercase text-gray-500">
            <span className="flex items-center gap-1"><Wifi className="w-3 h-3" /> Uplink Ping</span>
            <span className={getStatusColor(data.latency, true)}>{data.latency.toFixed(0)}ms</span>
          </div>
          <div className="h-1 w-full bg-black/50 rounded overflow-hidden mt-1">
            <motion.div 
              className={`h-full ${data.latency > 100 ? 'bg-scanner-bad' : 'bg-scanner-good'}`}
              animate={{ width: `${Math.min(100, (data.latency / 200) * 100)}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>
        </div>

        {/* Sensor Health */}
        <div className="flex flex-col gap-1 border border-cyan-900/30 p-2 rounded bg-black/40">
          <div className="flex justify-between items-center text-[9px] font-mono uppercase text-gray-500">
            <span className="flex items-center gap-1"><Radio className="w-3 h-3" /> Sensors</span>
            <span className={getStatusColor(data.sensorHealth)}>{data.sensorHealth.toFixed(1)}%</span>
          </div>
          <div className="h-1 w-full bg-black/50 rounded overflow-hidden mt-1">
            <motion.div 
              className={`h-full ${data.sensorHealth > 90 ? 'bg-scanner-good' : 'bg-scanner-medium'}`}
              animate={{ width: `${data.sensorHealth}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-cyan-900/50 flex justify-between items-center">
        <div className="flex items-center gap-2">
          {data.isCharging ? <BatteryCharging className="w-4 h-4 text-scanner-good" /> : <Battery className="w-4 h-4 text-cyan-400" />}
          <span className="text-[10px] font-mono uppercase text-gray-400">PWR: {data.batteryLevel.toFixed(0)}%</span>
        </div>
        <div className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-scanner-good animate-pulse"></span>
          <span className="text-[9px] font-mono text-gray-500 uppercase">Sys Nominal</span>
        </div>
      </div>
    </div>
  );
}
