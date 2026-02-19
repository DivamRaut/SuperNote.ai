
'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import {

  onAuthStateChanged,
  User,
  signOut as firebaseSignOut,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  updateProfile,
  browserSessionPersistence,
  setPersistence,
  browserLocalPersistence,
} from 'firebase/auth';
import { useRouter } from 'next/navigation';
import { auth } from '@/firebase/config';
import axios from 'axios';

export interface AuthContextType {
  user: User | null;
  loading: boolean;
  signUpWithEmail: (email: string, password: string, displayName: string) => Promise<void>;
  signInWithEmail: (email: string, password: string, rememberMe?: boolean) => Promise<void>;
  signOut: () => Promise<void>;
  updateUserDisplayName: (name: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const handleUserChange = async (user: User | null) => {
      setLoading(false);
      setUser(user);
    };

    const unsubscribe = onAuthStateChanged(auth, handleUserChange);
    return () => unsubscribe();
  }, []);

  const syncUserWithBackend = async (user: User) => {
    // Backend sync disabled as no backend is present
    // if (!user) return;
    // try {
    //     const idToken = await user.getIdToken();
    //     await axios.post('http://localhost:3001/api/users/sync', {
    //         uid: user.uid,
    //         email: user.email,
    //         displayName: user.displayName,
    //         photoURL: user.photoURL,
    //     }, {
    //         headers: { Authorization: `Bearer ${idToken}` }
    //     });
    // } catch (error) {
    //     console.error('Failed to sync user with backend:', error);
    // }
  };


  const signUpWithEmail = async (email: string, password: string, displayName: string) => {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(userCredential.user, { displayName });
      // Reload user to ensure displayName is updated in the local object
      await userCredential.user.reload();
      if (auth.currentUser) {
        setUser(auth.currentUser);
        await syncUserWithBackend(auth.currentUser);
      }
    } catch (error) {
      console.error("Error signing up:", error);
      throw error;
    }
  }

  const signInWithEmail = async (email: string, password: string, rememberMe = false) => {
    try {
      // usage of setPersistence can sometimes cause race conditions if not handled carefully
      // defaulting to standard behavior (Local persistence) is safer for basic apps
      // const persistence = rememberMe ? browserLocalPersistence : browserSessionPersistence;
      // await setPersistence(auth, persistence);

      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      await syncUserWithBackend(userCredential.user);
    } catch (error) {
      console.error("Error signing in:", error);
      throw error;
    }
  };

  const signOut = async () => {
    try {
      await firebaseSignOut(auth);
      // Force a hard refresh to clear any lingering memory/state
      window.location.href = '/';
    } catch (error) {
      console.error("Error signing out:", error);
    } finally {
      // Always clear admin state on logout to prevent mixed sessions
      localStorage.removeItem('isAdmin');
      localStorage.removeItem('adminToken');
    }
  };

  const updateUserDisplayName = async (name: string) => {
    if (auth.currentUser) {
      await updateProfile(auth.currentUser, { displayName: name });
      await auth.currentUser.reload();
      setUser({ ...auth.currentUser });
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, signUpWithEmail, signInWithEmail, signOut, updateUserDisplayName }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};