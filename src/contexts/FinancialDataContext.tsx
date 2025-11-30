
"use client";

import React, { createContext, useContext, useState, useEffect, useMemo } from "react";
import type { FinancialData } from "@/lib/types";
import { calculateMetrics } from "@/lib/calculations";
import { fetchLiveRates, initialRates, MarketRates } from "@/lib/marketPrices";
import { Loader2 } from "lucide-react";
import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth, Auth, onAuthStateChanged } from "firebase/auth";
import { getFirestore, Firestore, doc, setDoc, onSnapshot } from "firebase/firestore"; 
import { firebaseConfig } from "@/lib/firebase";

const SAFE_DEFAULT_DATA: FinancialData = {
  assets: {
    realEstate: [], underDevelopment: [], cash: [], gold: [], silver: [], otherAssets: [],
    salary: { amount: 0, currency: 'USD' }
  },
  liabilities: { loans: [], installments: [] },
  monthlyExpenses: { household: [] },
  history: [],
};

interface FinancialDataContextType {
  data: FinancialData;
  setData: (data: FinancialData) => void;
  metrics: ReturnType<typeof calculateMetrics>;
  loading: boolean;
  currency: string;
  setCurrency: (currency: string) => void;
  rates: MarketRates;
  auth: Auth | null;
  db: Firestore | null;
}

const FinancialDataContext = createContext<FinancialDataContextType | undefined>(undefined);

export function FinancialDataProvider({ children }: { children: React.ReactNode }) {
  const [auth, setAuth] = useState<Auth | null>(null);
  const [db, setDb] = useState<Firestore | null>(null);
  const [user, setUser] = useState<any>(null); // Local user state
  
  const [data, setData] = useState<FinancialData>(SAFE_DEFAULT_DATA);
  const [currency, setCurrency] = useState("USD");
  const [rates, setRates] = useState<MarketRates>(initialRates);
  const [isDataLoaded, setIsDataLoaded] = useState(false);

  // Initialize Firebase and Auth listener
  useEffect(() => {
    const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
    const authInstance = getAuth(app);
    const dbInstance = getFirestore(app);
    setAuth(authInstance);
    setDb(dbInstance);

    const unsubscribe = onAuthStateChanged(authInstance, (firebaseUser) => {
      setUser(firebaseUser); // Update local user state
      if (!firebaseUser) {
        // Not logged in, so we are "loaded" with empty data
        setData(SAFE_DEFAULT_DATA);
        setIsDataLoaded(true);
      }
    });

    return () => unsubscribe();
  }, []);

  // 1. REAL-TIME CLOUD SYNC
  useEffect(() => {
    if (user && db) {
        setIsDataLoaded(false); // Start loading when user is found
        const userDocRef = doc(db, "users", user.uid);
        
        const unsubscribe = onSnapshot(userDocRef, (docSnap) => {
            if (docSnap.exists()) {
                const cloudData = docSnap.data();
                setData({ ...SAFE_DEFAULT_DATA, ...cloudData });
            } 
            setIsDataLoaded(true);
        }, (error) => {
            console.error("Firestore onSnapshot error:", error);
            setIsDataLoaded(true); // Stop loading even if there's an error
        });

        return () => unsubscribe();
    } else {
       setIsDataLoaded(true);
    }
  }, [user, db]);

  // 2. CLOUD SAVE (With 1s debounce)
  useEffect(() => {
    if (isDataLoaded && user && db) {
      const timer = setTimeout(async () => {
        try {
           await setDoc(doc(db, "users", user.uid), data, { merge: true });
        } catch (e) {
           console.error("Error saving to cloud", e);
        }
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [data, isDataLoaded, user, db]);

  // 3. Load Rates
  useEffect(() => {
    async function loadRates() {
      try {
        const liveData = await fetchLiveRates();
        if (liveData && liveData.USD) setRates(liveData);
      } catch (e) {}
    }
    loadRates();
    const interval = setInterval(loadRates, 60000);
    return () => clearInterval(interval);
  }, []);

  // 4. Metrics
  const metrics = useMemo(() => {
    return calculateMetrics(data, currency, rates);
  }, [data, currency, rates]);
  
  const value = { data, setData, metrics, loading: !isDataLoaded, currency, setCurrency, rates, auth, db };

  return (
    <FinancialDataContext.Provider value={value}>
      {children}
    </FinancialDataContext.Provider>
  );
}

export function useFinancialData() {
  const context = useContext(FinancialDataContext);
  if (context === undefined) {
    throw new Error("useFinancialData must be used within a FinancialDataProvider");
  }
  return context;
}
