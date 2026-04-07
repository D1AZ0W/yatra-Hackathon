import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { auth, db } from '@/firebase/config';
import { User, UserRole } from '@/types';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string, role: UserRole) => Promise<boolean>;
  register: (userData: Partial<User> & { password: string }) => Promise<boolean>;
  logout: () => Promise<void>;
  updateUser: (data: Partial<User>) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Firebase Auth automatically restores the session — no SecureStore needed
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        // Load full user profile from Firestore
        try {
          const userDoc = await getDoc(doc(db, 'users', firebaseUser.uid));
          if (userDoc.exists()) {
            const { id: _ignored, ...profileData } = userDoc.data() as any;
            setUser({ id: firebaseUser.uid, ...profileData } as User);
          }
        } catch (e) {
          console.error('Failed to load user profile:', e);
        }
      } else {
        setUser(null);
      }
      setIsLoading(false);
    });

    return unsubscribe; // cleanup listener on unmount
  }, []);

  const login = async (email: string, password: string, role: UserRole): Promise<boolean> => {
    try {
      const credential = await signInWithEmailAndPassword(auth, email, password);
      // Verify that the user's role matches what they selected
      const userDoc = await getDoc(doc(db, 'users', credential.user.uid));
      if (userDoc.exists()) {
        const userData = userDoc.data() as User;
        // Normalize: 'driver' and 'conductor' are the same role in this app
        const normalize = (r: string) => (r === 'driver' ? 'conductor' : r);
        if (normalize(userData.role) !== normalize(role)) {
          await signOut(auth);
          return false; // Role mismatch
        }
        const { id: _ignored, ...profileData } = userData as any;
        setUser({ id: credential.user.uid, ...profileData } as User);
        return true;
      }
      return false;
    } catch (e) {
      console.error('Login error:', e);
      return false;
    }
  };

  const register = async (userData: Partial<User> & { password: string }): Promise<boolean> => {
    try {
      const credential = await createUserWithEmailAndPassword(
        auth,
        userData.email!,
        userData.password
      );

      const newUser: User = {
        id: credential.user.uid,
        name: userData.name || '',
        email: userData.email || '',
        phone: userData.phone || '',
        role: userData.role || 'passenger',
        verified: userData.role === 'passenger',
        organization: userData.organization,
        busId: userData.busId,
        routeId: userData.routeId,
      };

      // Store profile in Firestore /users/{uid}
      await setDoc(doc(db, 'users', credential.user.uid), newUser);
      setUser(newUser);
      return true;
    } catch (e) {
      console.error('Register error:', e);
      return false;
    }
  };

  const logout = async () => {
    await signOut(auth);
    setUser(null);
  };

  const updateUser = async (data: Partial<User>) => {
    if (user) {
      const updatedUser = { ...user, ...data };
      setUser(updatedUser);
      await setDoc(doc(db, 'users', user.id), updatedUser, { merge: true });
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        login,
        register,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
