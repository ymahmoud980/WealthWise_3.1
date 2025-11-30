
'use client';

import { createContext, useContext } from 'react';
import { initializeFirebase } from '.';

type FirebaseContextValue = ReturnType<typeof initializeFirebase> | null;

const FirebaseContext = createContext<FirebaseContextValue>(null);

export function FirebaseProvider({ children }: { children: React.ReactNode }) {
  const value = initializeFirebase();
  return (
    <FirebaseContext.Provider value={value}>{children}</FirebaseContext.Provider>
  );
}

export function useFirebase() {
  const context = useContext(FirebaseContext);
  if (context === undefined) {
    throw new Error('useFirebase must be used within a FirebaseProvider');
  }
  return context;
}
export function useFirebaseApp() {
  const context = useFirebase();
  return context?.app;
}
export function useFirestore() {
  const context = useFirebase();
  return context?.firestore;
}
export function useAuth() {
  const context = useFirebase();
  return context?.auth;
}
