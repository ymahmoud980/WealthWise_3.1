
"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { 
  signInWithPopup, 
  signOut, 
  onAuthStateChanged, 
  User as FirebaseUser
} from "firebase/auth";
import { doc, onSnapshot, setDoc } from "firebase/firestore";
import { useFinancialData } from "./FinancialDataContext";
import { googleProvider } from "@/lib/firebase";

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
  const financialContext = useFinancialData();
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [userData, setUserData] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);

  // This effect runs when financialContext is ready
  useEffect(() => {
    if (financialContext && financialContext.auth) {
      const unsubscribe = onAuthStateChanged(financialContext.auth, (currentUser) => {
        setUser(currentUser);
        if (!currentUser) {
          setUserData(null);
          setLoading(false);
        }
      });
      return () => unsubscribe();
    }
  }, [financialContext]);

  // This effect runs when the user object changes
  useEffect(() => {
    if (user && financialContext && financialContext.db) {
      const userDocRef = doc(financialContext.db, "users", user.uid);
      const unsubscribe = onSnapshot(userDocRef, (docSnap) => {
        if (docSnap.exists()) {
          setUserData(docSnap.data() as UserData);
        } else {
            // If user exists in Auth but not Firestore, create the doc
            const newUserDoc = {
                name: user.displayName || "New User",
                email: user.email,
                role: "user",
                createdAt: new Date().toISOString(),
                lastLogin: new Date().toISOString(),
            };
            setDoc(userDocRef, newUserDoc);
        }
        setLoading(false);
      });
      return () => unsubscribe();
    } else {
      setLoading(false);
    }
  }, [user, financialContext]);

  const loginWithGoogle = async () => {
    if (!financialContext || !financialContext.auth) {
        console.error("Auth service not available");
        alert("Authentication service is not ready, please try again in a moment.");
        return;
    }
    try {
      await signInWithPopup(financialContext.auth, googleProvider);
    } catch (error) {
      console.error("Login Failed", error);
      alert("Google Sign-In failed. Check console for details.");
    }
  };

  const logout = async () => {
    if (financialContext && financialContext.auth) {
      await signOut(financialContext.auth);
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
