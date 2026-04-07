/**
 * Firebase Seed Script - Kathmandu Transit Expansion
 * 
 * Routes:
 * R1: Ratnapark - Kalanki (Standard)
 * R2: Ring Road Circle (The major artery)
 * R3: Lagankhel - Ratnapark (Patan Link)
 * R4: Koteshwor - Chabahil - Budhanilkantha (East-North Link)
 * R5: Bhaktapur - Ratnapark (Araniko Highway Express)
 */
import { db, auth } from './config';
import { collection, doc, setDoc, getDocs, getDoc } from 'firebase/firestore';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
} from 'firebase/auth';

// ─── Route Data ─────────────────────────────────────────────────────────────

const kathmanduRoutes = [
  {
    id: 'R1',
    name: 'Ratnapark - Kalanki',
    stops: [
      { id: 'S1', name: 'Ratnapark', lat: 27.7061, lng: 85.3148, order: 1 },
      { id: 'S2', name: 'Sundhara', lat: 27.7003, lng: 85.3122, order: 2 },
      { id: 'S3', name: 'Tripureshwor', lat: 27.6935, lng: 85.3105, order: 3 },
      { id: 'S4', name: 'Kalanki', lat: 27.6938, lng: 85.2817, order: 4 },
    ],
    color: '#1a237e',
    farePerKm: 5,
    baseFare: 20,
  },
  {
    id: 'R2',
    name: 'Ring Road Circle',
    stops: [
      { id: 'RR1', name: 'Kalanki', lat: 27.6938, lng: 85.2817, order: 1 },
      { id: 'RR2', name: 'Balaju', lat: 27.7317, lng: 85.2974, order: 2 },
      { id: 'RR3', name: 'Maharajgunj', lat: 27.7381, lng: 85.3344, order: 3 },
      { id: 'RR4', name: 'Chabahil', lat: 27.7172, lng: 85.3481, order: 4 },
      { id: 'RR5', name: 'Koteshwor', lat: 27.6757, lng: 85.3461, order: 5 },
      { id: 'RR6', name: 'Satdobato', lat: 27.6534, lng: 85.3283, order: 6 },
      { id: 'RR7', name: 'Balkhu', lat: 27.6845, lng: 85.2964, order: 7 },
    ],
    color: '#e91e63',
    farePerKm: 4,
    baseFare: 25,
  },
  {
    id: 'R3',
    name: 'Lagankhel - Ratnapark',
    stops: [
      { id: 'LR1', name: 'Lagankhel', lat: 27.6675, lng: 85.3259, order: 1 },
      { id: 'LR2', name: 'Jawalakhel', lat: 27.6738, lng: 85.3128, order: 2 },
      { id: 'LR3', name: 'Pulchowk', lat: 27.6784, lng: 85.3168, order: 3 },
      { id: 'LR4', name: 'Tripureshwor', lat: 27.6935, lng: 85.3105, order: 4 },
      { id: 'LR5', name: 'Ratnapark', lat: 27.7061, lng: 85.3148, order: 5 },
    ],
    color: '#4caf50',
    farePerKm: 5,
    baseFare: 20,
  },
  {
    id: 'R4',
    name: 'Koteshwor - Budhanilkantha',
    stops: [
      { id: 'KB1', name: 'Koteshwor', lat: 27.6757, lng: 85.3461, order: 1 },
      { id: 'KB2', name: 'Tinkune', lat: 27.6853, lng: 85.3444, order: 2 },
      { id: 'KB3', name: 'Gaushala', lat: 27.7067, lng: 85.3439, order: 3 },
      { id: 'KB4', name: 'Chabahil', lat: 27.7172, lng: 85.3481, order: 4 },
      { id: 'KB5', name: 'Budhanilkantha', lat: 27.7781, lng: 85.3621, order: 5 },
    ],
    color: '#ff9800',
    farePerKm: 6,
    baseFare: 25,
  },
  {
    id: 'R5',
    name: 'Bhaktapur - Ratnapark',
    stops: [
      { id: 'BR1', name: 'Simbhanyanchu', lat: 27.6716, lng: 85.4298, order: 1 },
      { id: 'BR2', name: 'Sallaghari', lat: 27.6745, lng: 85.4124, order: 2 },
      { id: 'BR3', name: 'Thimi', lat: 27.6775, lng: 85.3855, order: 3 },
      { id: 'BR4', name: 'Koteshwor', lat: 27.6757, lng: 85.3461, order: 4 },
      { id: 'BR5', name: 'Ratnapark', lat: 27.7061, lng: 85.3148, order: 5 },
    ],
    color: '#9c27b0',
    farePerKm: 4,
    baseFare: 30,
  }
];

// ─── Bus Data ───────────────────────────────────────────────────────────────

const initialBuses = [
  // R1
  { id: 'BUS-101', label: 'BA 3 KHA 1111', routeId: 'R1', lat: 27.7061, lng: 85.3148, active: true },
  { id: 'BUS-102', label: 'BA 3 KHA 1112', routeId: 'R1', lat: 27.6938, lng: 85.2817, active: true },
  // R2
  { id: 'BUS-201', label: 'BA 4 KHA 2221', routeId: 'R2', lat: 27.6938, lng: 85.2817, active: true },
  { id: 'BUS-202', label: 'BA 4 KHA 2222', routeId: 'R2', lat: 27.7172, lng: 85.3481, active: true },
  { id: 'BUS-203', label: 'BA 4 KHA 2223', routeId: 'R2', lat: 27.6534, lng: 85.3283, active: true },
  // R3
  { id: 'BUS-301', label: 'BA 5 KHA 3331', routeId: 'R3', lat: 27.6675, lng: 85.3259, active: true },
  { id: 'BUS-302', label: 'BA 5 KHA 3332', routeId: 'R3', lat: 27.7061, lng: 85.3148, active: true },
  // R4
  { id: 'BUS-401', label: 'BA 2 KHA 4441', routeId: 'R4', lat: 27.6757, lng: 85.3461, active: true },
  { id: 'BUS-402', label: 'BA 2 KHA 4442', routeId: 'R4', lat: 27.7172, lng: 85.3481, active: true },
  // R5
  { id: 'BUS-501', label: 'BA 1 KHA 5551', routeId: 'R5', lat: 27.6716, lng: 85.4298, active: true },
  { id: 'BUS-502', label: 'BA 1 KHA 5552', routeId: 'R5', lat: 27.6757, lng: 85.3461, active: true },
];

const busTemplate = {
  heading: 180,
  speed: 25,
  lastUpdate: new Date().toISOString(),
  occupancy: 12,
  maxCapacity: 40,
  nextStopId: '',
  etaToNextStop: 300,
};

// ─── Demo Users ──────────────────────────────────────────────────────────────

const demoUsers = [
  {
    email: 'passenger@yatra.com',
    password: 'yatra123',
    profile: { name: 'Ram Passenger', phone: '9800000001', role: 'passenger', verified: true },
  },
  {
    email: 'conductor@yatra.com',
    password: 'yatra123',
    profile: { name: 'Shyam Conductor', phone: '9800000002', role: 'conductor', verified: true, busId: 'BUS-101', routeId: 'R1' },
  },
  {
    email: 'admin@yatra.com',
    password: 'yatra123',
    profile: { name: 'Admin Sarah', phone: '9800000003', role: 'admin', verified: true, organization: 'Yatra Central' },
  },
];

// ─── Seed Functions ──────────────────────────────────────────────────────────

async function seedMapData() {
  for (const route of kathmanduRoutes) {
    const routeRef = doc(db, 'routes', route.id);
    const routeSnap = await getDoc(routeRef);
    if (!routeSnap.exists()) {
      await setDoc(routeRef, route);
      console.log(`✅ Seeded route: ${route.name}`);
    }
  }

  for (const busData of initialBuses) {
    const busRef = doc(db, 'buses', busData.id);
    const busSnap = await getDoc(busRef);
    if (!busSnap.exists()) {
      const route = kathmanduRoutes.find(r => r.id === busData.routeId);
      const nextStop = route?.stops[1]?.id || '';
      await setDoc(busRef, {
        ...busTemplate,
        ...busData,
        nextStopId: nextStop,
      });
      console.log(`✅ Seeded bus: ${busData.id}`);
    }
  }

  // Seed System Simulation State
  const simRef = doc(db, 'system', 'simulation');
  const simSnap = await getDoc(simRef);
  if (!simSnap.exists()) {
    await setDoc(simRef, {
      lastHeartbeat: new Date().toISOString(),
      leaderId: 'system',
    });
    console.log('✅ Seeded system simulation state');
  }
}

async function seedDemoUsers() {
  const usersSnap = await getDocs(collection(db, 'users'));
  if (!usersSnap.empty) return;

  for (const demo of demoUsers) {
    try {
      const credential = await createUserWithEmailAndPassword(auth, demo.email, demo.password);
      await setDoc(doc(db, 'users', credential.user.uid), { id: credential.user.uid, email: demo.email, ...demo.profile });
      await signOut(auth);
      console.log(`✅ Created user: ${demo.email}`);
    } catch (e: any) {
      console.log(`ℹ️ User status: ${demo.email} - ${e.message}`);
    }
  }
}

async function seedMockRides(passengerUid: string) {
  const ridesSnap = await getDocs(collection(db, 'rides'));
  if (!ridesSnap.empty) return;
  const now = Date.now();
  const mockRides = [
    { passengerId: passengerUid, passengerName: 'Ram Passenger', busId: 'BUS-101', routeId: 'R1', entryTime: new Date(now - 86400000).toISOString(), exitTime: new Date(now - 83700000).toISOString(), entryStopId: 'S1', exitStopId: 'S4', entryLocation: { lat: 27.7061, lng: 85.3148 }, fare: 35, isPaid: true, status: 'completed', isManualEntry: false },
  ];
  for (const ride of mockRides) {
    await setDoc(doc(collection(db, 'rides')), ride);
  }
  console.log('✅ Seeded mock rides');
}

export async function seedFirestore() {
  try {
    await seedMapData();
    await seedDemoUsers();
    
    const cred = await signInWithEmailAndPassword(auth, 'passenger@yatra.com', 'yatra123').catch(() => null);
    if (cred) {
      await seedMockRides(cred.user.uid);
      await signOut(auth);
    }
    
    console.log('🔥 Firestore seed complete');
  } catch (e) {
    console.error('Seed failed:', e);
  }
}
