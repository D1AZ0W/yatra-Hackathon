/**
 * Firebase API Client
 * All operations now hit Firestore instead of in-memory arrays.
 * The bus simulation loop has been removed from here — it lives in the admin dashboard.
 */
import {
  collection,
  doc,
  getDocs,
  getDoc,
  addDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
} from 'firebase/firestore';
import { db } from '@/firebase/config';
import { Bus, Route, Ride, ManualPassenger } from '@/types';

interface ApiResponse<T> {
  data: T | null;
  error: string | null;
  status: number;
}

function ok<T>(data: T): ApiResponse<T> {
  return { data, error: null, status: 200 };
}

function err<T>(message: string): ApiResponse<T> {
  return { data: null, error: message, status: 500 };
}

class ApiClient {
  // ─── Routes ────────────────────────────────────────────────────────────────

  async getRoutes(): Promise<ApiResponse<Route[]>> {
    try {
      const snap = await getDocs(collection(db, 'routes'));
      const routes = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Route));
      return ok(routes);
    } catch (e: any) {
      return err(e.message);
    }
  }

  async addRoute(route: Route): Promise<ApiResponse<Route>> {
    try {
      await setDoc(doc(db, 'routes', route.id), route);
      return ok(route);
    } catch (e: any) {
      return err(e.message);
    }
  }

  async getRouteDetails(routeId: string): Promise<ApiResponse<Route>> {
    try {
      const snap = await getDoc(doc(db, 'routes', routeId));
      if (!snap.exists()) return err('Route not found');
      return ok({ id: snap.id, ...snap.data() } as Route);
    } catch (e: any) {
      return err(e.message);
    }
  }

  async deleteRoute(routeId: string): Promise<ApiResponse<boolean>> {
    try {
      await deleteDoc(doc(db, 'routes', routeId));
      return ok(true);
    } catch (e: any) {
      return err(e.message);
    }
  }

  // ─── Buses ─────────────────────────────────────────────────────────────────

  async getLiveBuses(routeId?: string): Promise<ApiResponse<Bus[]>> {
    try {
      let q = routeId
        ? query(collection(db, 'buses'), where('routeId', '==', routeId), where('active', '==', true))
        : query(collection(db, 'buses'), where('active', '==', true));
      const snap = await getDocs(q);
      const buses = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Bus));
      return ok(buses);
    } catch (e: any) {
      return err(e.message);
    }
  }

  async addBus(bus: Bus): Promise<ApiResponse<Bus>> {
    try {
      await setDoc(doc(db, 'buses', bus.id), bus);
      return ok(bus);
    } catch (e: any) {
      return err(e.message);
    }
  }

  async updateBusPosition(
    busId: string,
    lat: number,
    lng: number,
    nextStopId: string
  ): Promise<void> {
    try {
      await updateDoc(doc(db, 'buses', busId), {
        lat,
        lng,
        nextStopId,
        lastUpdate: new Date().toISOString(),
      });
    } catch (e) {
      console.error('Failed to update bus position:', e);
    }
  }

  // ─── Rides (Passenger boarding/disembarking) ────────────────────────────────

  async boardBus(
    busId: string,
    stopId: string,
    location: { lat: number; lng: number },
    passengerId: string = 'P1',
    passengerName: string = 'Passenger'
  ): Promise<ApiResponse<Ride>> {
    try {
      const ride: Omit<Ride, 'id'> = {
        passengerId,
        passengerName,
        busId,
        routeId: 'R1',
        entryTime: new Date().toISOString(),
        entryLocation: location,
        entryStopId: stopId,
        fare: 20,
        isPaid: false,
        status: 'on_ride',
        isManualEntry: false,
      };
      const ref = await addDoc(collection(db, 'rides'), ride);
      return ok({ id: ref.id, ...ride });
    } catch (e: any) {
      return err(e.message);
    }
  }

  async requestDisembark(rideId: string, stopId: string): Promise<ApiResponse<boolean>> {
    try {
      await updateDoc(doc(db, 'rides', rideId), { requestedExitStopId: stopId });
      return ok(true);
    } catch (e: any) {
      return err(e.message);
    }
  }

  async getActivePassengers(busId: string): Promise<ApiResponse<Ride[]>> {
    try {
      const q = query(
        collection(db, 'rides'),
        where('busId', '==', busId),
        where('status', '==', 'on_ride')
      );
      const snap = await getDocs(q);
      const rides = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Ride));
      return ok(rides);
    } catch (e: any) {
      return err(e.message);
    }
  }

  async addManualPassenger(
    busId: string,
    data: Partial<ManualPassenger>
  ): Promise<ApiResponse<Ride>> {
    try {
      const ride: Omit<Ride, 'id'> = {
        passengerId: 'M1',
        passengerName: data.tempId || 'Cash Passenger',
        busId,
        routeId: 'R1',
        entryTime: new Date().toISOString(),
        entryLocation: { lat: 27.7061, lng: 85.3148 },
        entryStopId: data.entryStopId || 'S1',
        fare: data.fare || 20,
        isPaid: false,
        status: 'on_ride',
        isManualEntry: true,
      };
      const ref = await addDoc(collection(db, 'rides'), ride);
      return ok({ id: ref.id, ...ride });
    } catch (e: any) {
      return err(e.message);
    }
  }

  async completeRide(rideId: string): Promise<ApiResponse<boolean>> {
    try {
      await updateDoc(doc(db, 'rides', rideId), {
        status: 'completed',
        exitTime: new Date().toISOString(),
      });
      return ok(true);
    } catch (e: any) {
      return err(e.message);
    }
  }

  async getRideHistory(passengerId: string): Promise<ApiResponse<Ride[]>> {
    try {
      // Note: combining where + orderBy requires a Firestore composite index.
      // Using where-only query and sorting client-side to avoid index requirement.
      const q = query(
        collection(db, 'rides'),
        where('passengerId', '==', passengerId)
      );
      const snap = await getDocs(q);
      const rides = snap.docs
        .map((d) => ({ id: d.id, ...d.data() } as Ride))
        .sort((a, b) => new Date(b.entryTime).getTime() - new Date(a.entryTime).getTime());
      return ok(rides);
    } catch (e: any) {
      return err(e.message);
    }
  }

  // ─── Alerts ────────────────────────────────────────────────────────────────

  async getAlerts(): Promise<ApiResponse<any[]>> {
    try {
      const q = query(collection(db, 'alerts'), orderBy('timestamp', 'desc'));
      const snap = await getDocs(q);
      const alerts = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      return ok(alerts);
    } catch (e: any) {
      return err(e.message);
    }
  }

  async sendAlert(data: {
    busId: string;
    description: string;
    severity?: string;
  }): Promise<ApiResponse<any>> {
    try {
      const alert = {
        busId: data.busId,
        description: data.description,
        severity: data.severity || 'warning',
        timestamp: new Date().toISOString(),
      };
      const ref = await addDoc(collection(db, 'alerts'), alert);
      return ok({ id: ref.id, ...alert });
    } catch (e: any) {
      return err(e.message);
    }
  }

  // Legacy login stub (kept for compatibility — actual auth is in AuthContext)
  async login(email: string, role: string) {
    return ok({ token: 'firebase-auth', user: { id: '1', name: 'Firebase User', role } });
  }
}

export const api = new ApiClient();
