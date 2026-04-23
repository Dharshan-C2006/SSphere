import { useState, useEffect, useRef, useCallback } from 'react';
import { KalmanFilter } from '../lib/kalman';
import { RoutePoint } from '../types';

export interface GPSState {
  coords: [number, number];
  isSignalLost: boolean;
  accuracy: number | null;
  lastUpdate: number;
  speed: number;
  heading: number | null;
  routeHistory: RoutePoint[];
}

export function useGPS(initialCoords: [number, number] = [37.7749, -122.4194]) {
  const [state, setState] = useState<GPSState>({
    coords: initialCoords,
    isSignalLost: false,
    accuracy: null,
    lastUpdate: Date.now(),
    speed: 0,
    heading: null,
    routeHistory: []
  });

  const latFilter = useRef(new KalmanFilter(0.000001, 0.00001, initialCoords[0]));
  const lonFilter = useRef(new KalmanFilter(0.000001, 0.00001, initialCoords[1]));
  const lastUpdateRef = useRef<number>(Date.now());
  const routeRef = useRef<RoutePoint[]>([]);

  // Function to simulate movement (approx meters to degrees)
  const simulateStep = useCallback((meters: number) => {
    // 1 meter is approx 0.000009 degrees of latitude
    // We add a tiny bit of random jitter to make it look "real"
    const latStep = (meters * 0.000009) + (Math.random() - 0.5) * 0.000001;
    const lonStep = (Math.random() - 0.5) * 0.000001;
    
    setState(prev => {
      const newLat = prev.coords[0] + latStep;
      const newLon = prev.coords[1] + lonStep;
      
      // Update filters so manual jumps aren't filtered out as noise
      latFilter.current.filter(newLat);
      lonFilter.current.filter(newLon);
      
      const now = Date.now();
      const dt = (now - lastUpdateRef.current) / 1000 || 1;
      const speed = meters / dt;
      lastUpdateRef.current = now;

      // Approximate heading based on lat/lon changes
      const heading = Math.atan2(lonStep, latStep) * (180 / Math.PI);
      
      const newPoint: RoutePoint = { lat: newLat, lon: newLon, timestamp: now, speed, heading };
      routeRef.current = [...routeRef.current, newPoint].slice(-1000); // Keep last 1000 points
      
      return {
        ...prev,
        coords: [newLat, newLon],
        lastUpdate: now,
        isSignalLost: false,
        speed,
        heading,
        routeHistory: routeRef.current
      };
    });
  }, []);

  useEffect(() => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setState(prev => ({ ...prev, isSignalLost: true }));
      return;
    }

    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        const { latitude, longitude, accuracy, speed: gpsSpeed, heading: gpsHeading } = pos.coords;
        
        // Apply Kalman filtering
        const filteredLat = latFilter.current.filter(latitude);
        const filteredLon = lonFilter.current.filter(longitude);

        const now = Date.now();
        lastUpdateRef.current = now;

        const newPoint: RoutePoint = { 
          lat: filteredLat, 
          lon: filteredLon, 
          timestamp: now, 
          speed: gpsSpeed || 0, 
          heading: gpsHeading 
        };
        routeRef.current = [...routeRef.current, newPoint].slice(-1000); // Keep last 1000 points
        
        setState(prev => ({
          ...prev,
          coords: [filteredLat, filteredLon],
          isSignalLost: false,
          accuracy: accuracy,
          lastUpdate: now,
          speed: gpsSpeed || prev.speed,
          heading: gpsHeading || prev.heading,
          routeHistory: routeRef.current
        }));
      },
      (err) => {
        console.error("GPS Hardware Error:", err);
        setState(prev => ({ ...prev, isSignalLost: true }));
      },
      { 
        enableHighAccuracy: true,
        timeout: 5000,
        maximumAge: 0
      }
    );

    // Watchdog for signal loss
    const watchdog = setInterval(() => {
      const now = Date.now();
      if (now - lastUpdateRef.current > 5000) {
        setState(prev => ({ ...prev, isSignalLost: true }));
      }
    }, 2000);

    return () => {
      navigator.geolocation.clearWatch(watchId);
      clearInterval(watchdog);
    };
  }, []);

  return { ...state, simulateStep };
}
