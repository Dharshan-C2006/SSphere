export interface ReflectivityReading {
  id: string;
  timestamp: number;
  type: 'lane' | 'sign';
  label: string;
  brightness: number;
  reflectivity: number;
  status: 'GOOD' | 'MEDIUM' | 'BAD';
  lat: number;
  lon: number;
}

export interface RoutePoint {
  lat: number;
  lon: number;
  timestamp: number;
  speed: number;
  heading: number | null;
}

export interface ProcessingStats {
  fps: number;
  framesProcessed: number;
  detectionsCount: number;
  avgReflectivity: number;
  totalDistance: number;
  currentSpeed: number; // m/s
  avgSpeed: number; // m/s
  tripTime: number; // seconds
}
