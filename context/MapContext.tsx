import React, { createContext, useContext, useState, useEffect, ReactNode, useRef } from 'react';
import * as Location from 'expo-location';
import { collection, onSnapshot, query, where, doc, DocumentSnapshot, getDoc, getDocs, updateDoc, setDoc, writeBatch } from 'firebase/firestore';
import { db } from '@/firebase/config';
import { Bus, Route, Ride } from '@/types';
import { api } from '@/utils/api';
import { useAuth } from './AuthContext';

interface MapContextType {
  buses: Bus[];
  routes: Route[];
  activeRoute: Route | null;
  selectedBus: Bus | null;
  activeRide: Ride | null;
  isLoading: boolean;
  userLocation: { lat: number; lng: number } | null;

  setActiveRoute: (routeId: string | null) => Promise<void>;
  setSelectedBus: (bus: Bus | null) => void;
  refreshBuses: () => void;
  boardBus: (busId: string, stopId: string) => Promise<boolean>;
  requestDesembark: (stopId: string) => Promise<boolean>;
  getStopName: (routeId: string, stopId: string) => string;
}

const MapContext = createContext<MapContextType | undefined>(undefined);

export function MapProvider({ children }: { children: ReactNode }) {
  const [buses, setBuses] = useState<Bus[]>([]);
  const [routes, setRoutes] = useState<Route[]>([]);
  const [activeRoute, setActiveRouteState] = useState<Route | null>(null);
  const [selectedBus, setSelectedBus] = useState<Bus | null>(null);
  const [activeRide, setActiveRide] = useState<Ride | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isLeader, setIsLeader] = useState(false);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const { user } = useAuth();
  
  const busesRef = useRef<Bus[]>([]);
  const routesRef = useRef<Route[]>([]);
  const simIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const syncRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    busesRef.current = buses;
  }, [buses]);

  useEffect(() => {
    routesRef.current = routes;
  }, [routes]);

  useEffect(() => {
    // ── Location tracking ──────────────────────────────────────────────────
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        console.warn('Permission to access location was denied');
        return;
      }

      // Initial position
      let location = await Location.getCurrentPositionAsync({});
      setUserLocation({
        lat: location.coords.latitude,
        lng: location.coords.longitude,
      });

      // Watch for changes
      const watcher = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.Balanced,
          timeInterval: 5000,
          distanceInterval: 10,
        },
        (location) => {
          setUserLocation({
            lat: location.coords.latitude,
            lng: location.coords.longitude,
          });
        }
      );

      return () => watcher.remove();
    })();

    // ── Real-time listener: routes ──────────────────────────────────────────
    const unsubRoutes = onSnapshot(collection(db, 'routes'), (snap) => {
      const data = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Route));
      setRoutes(data);
      setIsLoading(false);
    });

    // ── Real-time listener: active buses ───────────────────────────────────
    const busQuery = query(collection(db, 'buses'), where('active', '==', true));
    const unsubBuses = onSnapshot(busQuery, (snap) => {
      const data = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Bus));
      setBuses(data);
    });

    // Cleanup listeners when component unmounts
    return () => {
      unsubRoutes();
      unsubBuses();
    };
  }, []);

  // ── Real-time listener: active ride ────────────────────────────────────
  useEffect(() => {
    if (!activeRide?.id) return;

    const unsubRide = onSnapshot(doc(db, 'rides', activeRide.id), (snap: DocumentSnapshot) => {
      if (snap.exists()) {
        const rideData = { id: snap.id, ...snap.data() } as Ride;
        if (rideData.status === 'completed') {
          setActiveRide(null);
        } else {
          setActiveRide(rideData);
        }
      } else {
        setActiveRide(null);
      }
    });

    return () => unsubRide();
  }, [activeRide?.id]);

  // ── Distributed Simulation: Leader Election ─────────────────────────────
  useEffect(() => {
    if (!user?.id) return;

    const checkLeadership = async () => {
      try {
        const simRef = doc(db, 'system', 'simulation');
        const simSnap = await getDoc(simRef);
        
        const now = Date.now();
        let shouldClaim = false;

        if (simSnap.exists()) {
          const data = simSnap.data();
          const lastHeartbeat = new Date(data.lastHeartbeat).getTime();
          // Claim if heartbeat is stale (10s) or if I am already the leader
          if (now - lastHeartbeat > 10000 || (user?.id && data.leaderId === user.id)) {
            shouldClaim = true;
          } else {
            setIsLeader(false);
            console.log(`📡 Simulation: Following Leader (${data.leaderId})`);
          }
        } else {
          shouldClaim = true;
        }

        if (shouldClaim) {
          await setDoc(simRef, {
            leaderId: user?.id || 'anonymous',
            lastHeartbeat: new Date().toISOString(),
          }, { merge: true });
          setIsLeader(true);
          console.log('👑 Simulation: Leadership claimed.');
        }
      } catch (e) {
        console.error('Leadership check failed:', e);
      }
    };

    checkLeadership();
    syncRef.current = setInterval(checkLeadership, 5000);

    return () => {
      if (syncRef.current) clearInterval(syncRef.current);
    };
  }, [user?.id]);

  // ── Distributed Simulation: Simulation Loop ─────────────────────────────
  useEffect(() => {
    if (!isLeader) {
      if (simIntervalRef.current) {
        clearInterval(simIntervalRef.current);
        simIntervalRef.current = null;
      }
      return;
    }

    const simulationTick = async () => {
      try {
        const currentBuses = busesRef.current;
        const currentRoutes = routesRef.current;
        
        if (currentBuses.length === 0 || currentRoutes.length === 0) {
          console.log('⏳ Simulation: Waiting for data...', { buses: currentBuses.length, routes: currentRoutes.length });
          return;
        }

        const batch = writeBatch(db);
        let updatedCount = 0;

        currentBuses.forEach((bus) => {
          if (!bus.active) return;

          const route = currentRoutes.find(r => r.id === bus.routeId);
          if (!route || !route.stops || route.stops.length < 2) return;

          let nextStopId = bus.nextStopId;
          let nextStopIndex = route.stops.findIndex(s => s.id === nextStopId);
          if (nextStopIndex === -1) nextStopIndex = 0;

          const targetStop = route.stops[nextStopIndex];
          if (!targetStop) return;

          const busLat = Number(bus.lat);
          const busLng = Number(bus.lng);
          const targetLat = Number(targetStop.lat);
          const targetLng = Number(targetStop.lng);

          const dLat = targetLat - busLat;
          const dLng = targetLng - busLng;
          const distance = Math.sqrt(dLat * dLat + dLng * dLng);

          let newLat = busLat;
          let newLng = busLng;
          let newNextStopId = nextStopId;

          if (distance < 0.0015) {
            const nextIdx = (nextStopIndex + 1) % route.stops.length;
            newNextStopId = route.stops[nextIdx].id;
          } else {
            // Increased step for 4s interval (0.001 is ~110 meters)
            const step = 0.001 + (Math.random() * 0.0004 - 0.0002);
            newLat += (dLat / distance) * step;
            newLng += (dLng / distance) * step;
          }

          if (!isNaN(newLat) && !isNaN(newLng)) {
            batch.update(doc(db, 'buses', bus.id), {
              lat: newLat,
              lng: newLng,
              nextStopId: newNextStopId,
              lastUpdate: new Date().toISOString(),
            });
            updatedCount++;
          }
        });

        if (updatedCount > 0) {
          await batch.commit();
          console.log(`✅ Simulation: Batched ${updatedCount} bus updates.`);
        }
      } catch (e) {
        console.error('Tick error:', e);
      }
    };

    console.log('🚀 Simulation Engine Starting: You are the Leader');
    simIntervalRef.current = setInterval(simulationTick, 4000);

    return () => {
      if (simIntervalRef.current) {
        console.log('🛑 Simulation Engine Stopping');
        clearInterval(simIntervalRef.current);
      }
    };
  }, [isLeader]);

  const setActiveRoute = async (routeId: string | null) => {
    if (!routeId) {
      setActiveRouteState(null);
      return;
    }
    const res = await api.getRouteDetails(routeId);
    if (res.data) setActiveRouteState(res.data);
  };

  // Kept for API compatibility — Firestore listener already auto-updates buses
  const refreshBuses = () => {};

  const boardBus = async (busId: string, stopId: string) => {
    if (!user) return false;
    const res = await api.boardBus(
      busId, 
      stopId, 
      { lat: 27.7061, lng: 85.3148 },
      user.id,
      user.name
    );
    if (res.data) {
      setActiveRide(res.data);
      return true;
    }
    return false;
  };

  const requestDesembark = async (stopId: string) => {
    if (!activeRide) return false;
    const res = await api.requestDisembark(activeRide.id, stopId);
    return !!res.data;
  };

  const getStopName = (routeId: string, stopId: string) => {
    const route = routes.find(r => r.id === routeId);
    return route?.stops.find(s => s.id === stopId)?.name || stopId;
  };

  return (
    <MapContext.Provider
      value={{
        buses,
        routes,
        activeRoute,
        selectedBus,
        activeRide,
        isLoading,
        userLocation,
        setActiveRoute,
        setSelectedBus,
        refreshBuses,
        boardBus,
        requestDesembark,
        getStopName,
      }}
    >
      {children}
    </MapContext.Provider>
  );
}

export function useMap() {
  const context = useContext(MapContext);
  if (context === undefined) {
    throw new Error('useMap must be used within a MapProvider');
  }
  return context;
}
