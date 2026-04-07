export type UserRole = 'passenger' | 'conductor' | 'admin' | 'driver';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  avatar?: string;
  verified?: boolean;
  // Conductor specific
  busId?: string;
  routeId?: string;
  // Admin specific
  organization?: string;
}

export interface Stop {
  id: string;
  name: string;
  lat: number;
  lng: number;
  order: number;
}

export interface Route {
  id: string;
  name: string;
  stops: Stop[];
  color: string; // For map visualization
  farePerKm: number;
  baseFare: number;
}

export interface Bus {
  id: string;
  label: string; // e.g., 'Ba 3 Kha 1234'
  routeId: string;
  lat: number;
  lng: number;
  heading: number;
  speed: number;
  lastUpdate: string;
  occupancy: number;
  maxCapacity: number;
  nextStopId?: string;
  etaToNextStop?: number; // in seconds
  active?: boolean;
}

export interface Ride {
  id: string;
  passengerId: string;
  passengerName: string;
  busId: string;
  routeId: string;

  entryTime: string;
  entryLocation: { lat: number; lng: number };
  entryStopId: string;

  exitTime?: string;
  exitLocation?: { lat: number; lng: number };
  exitStopId?: string;

  requestedExitStopId?: string; // For notifier

  fare: number;
  isPaid: boolean;
  paymentMethod?: 'digital' | 'cash';

  status: 'boarding' | 'on_ride' | 'disembarking' | 'completed';
  isManualEntry: boolean;
}

export interface ManualPassenger {
  tempId: string; // e.g., 'Passenger 1'
  entryStopId: string;
  entryTime: string;
  fare: number;
}

export interface Transaction {
  id: string;
  rideId?: string;
  amount: number;
  method: 'digital' | 'cash';
  timestamp: string;
  passengerId: string;
}
