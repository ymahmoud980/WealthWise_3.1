
"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { signInWithPopup, signOut, onAuthStateChanged, User as FirebaseUser } from "firebase/auth";
import { doc, onSnapshot, setDoc } from "firebase/firestore";
import { useAuth as useFirebaseAuth, useFirestore } from "@/firebase";
import { googleProvider } from "@/firebase/config";

interface UserData {
  name: string;
  email: string;
  role: string;
  lastLogin: string;
}

interface AuthContextType {
  user: FirebaseUser | null;
  userData: UserData | null;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const auth = useFirebaseAuth();
  const firestore = useFirestore();
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [userData, setUserData] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!auth) return;
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setLoading(true);
      setUser(currentUser);
      if (!currentUser) {
        setUserData(null);
        setLoading(false);
      }
    });
    return () => unsubscribe();
  }, [auth]);

  useEffect(() => {
    if (user && firestore) {
      const userDocRef = doc(firestore, "users", user.uid);
      const unsubscribe = onSnapshot(userDocRef, (docSnap) => {
        if (docSnap.exists()) {
          setUserData(docSnap.data() as UserData);
        } else {
          const newUserDoc = {
            name: user.displayName || "New User",
            email: user.email!,
            role: "user",
            createdAt: new Date().toISOString(),
            lastLogin: new Date().toISOString(),
          };
          setDoc(userDocRef, newUserDoc);
          setUserData(newUserDoc as UserData);
        }
        setLoading(false);
      }, (error) => {
        console.error("Error fetching user data:", error);
        setLoading(false);
      });
      return () => unsubscribe();
    } else {
      setLoading(false);
    }
  }, [user, firestore]);

  const loginWithGoogle = async () => {
    if (!auth) {
      console.error("Auth service not available");
      alert("Authentication service is not ready. Please try again.");
      return;
    }
    try {
      const userCredential = await signInWithPopup(auth, googleProvider);
      const userDocRef = doc(firestore, "users", userCredential.user.uid);
      await setDoc(userDocRef, { lastLogin: new Date().toISOString() }, { merge: true });
    } catch (error) {
      console.error("Login Failed", error);
      alert("Google Sign-In failed. Check console for details.");
    }
  };

  const logout = async () => {
    if (auth) {
      await signOut(auth);
    }
  };
  
  return (
    <AuthContext.Provider value={{ user, userData, loginWithGoogle, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
