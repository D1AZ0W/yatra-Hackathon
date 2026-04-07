import { initializeApp, getApps } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyCj1F0VVRpJ0NtAAxz7Nm_nJ-cUvf0duFw",
  authDomain: "hackathon-63604.firebaseapp.com",
  projectId: "hackathon-63604",
  storageBucket: "hackathon-63604.firebasestorage.app",
  messagingSenderId: "173954074094",
  appId: "1:173954074094:web:7c8cdd323c1afa283fbaff",
  measurementId: "G-9C2X246G77"
};

// Prevent duplicate app initialization (important for Expo hot reload)
const app = getApps().length === 0 ? initializeApp(firebaseConfig) : getApps()[0];

export const auth = getAuth(app);
export const db = getFirestore(app);
export default app;
