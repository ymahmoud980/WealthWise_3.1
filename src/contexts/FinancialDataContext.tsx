
"use client";

import React, { createContext, useContext, useState, useEffect, useMemo } from "react";
import type { FinancialData } from "@/lib/types";
import { calculateMetrics } from "@/lib/calculations";
import { fetchLiveRates, initialRates, MarketRates } from "@/lib/marketPrices";
import { doc, setDoc, onSnapshot } from "firebase/firestore";
import { useAuth } from "./AuthContext";
import { useFirebase } from "@/firebase";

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
}

const FinancialDataContext = createContext<FinancialDataContextType | undefined>(undefined);

export function FinancialDataProvider({ children }: { children: React.ReactNode }) {
  const { user } = useAuth();
  const { firestore } = useFirebase();
  
  const [data, setData] = useState<FinancialData>(SAFE_DEFAULT_DATA);
  const [currency, setCurrency] = useState("USD");
  const [rates, setRates] = useState<MarketRates>(initialRates);
  const [isDataLoaded, setIsDataLoaded] = useState(!user);

  // 1. REAL-TIME CLOUD SYNC
  useEffect(() => {
    if (user && firestore) {
        setIsDataLoaded(false);
        const userDocRef = doc(firestore, "users", user.uid);
        
        const unsubscribe = onSnapshot(userDocRef, (docSnap) => {
            if (docSnap.exists()) {
                const cloudData = docSnap.data();
                // Merge cloud data with safe defaults to prevent breaking on missing fields
                setData({ 
                  ...SAFE_DEFAULT_DATA, 
                  ...cloudData,
                  assets: { ...SAFE_DEFAULT_DATA.assets, ...cloudData.assets },
                  liabilities: { ...SAFE_DEFAULT_DATA.liabilities, ...cloudData.liabilities },
                  monthlyExpenses: { ...SAFE_DEFAULT_DATA.monthlyExpenses, ...cloudData.monthlyExpenses },
                });
            } 
            setIsDataLoaded(true);
        }, (error) => {
            console.error("Firestore onSnapshot error:", error);
            setIsDataLoaded(true);
        });

        return () => unsubscribe();
    } else {
       // If no user, we are "loaded" with empty data.
       if (!user) {
         setData(SAFE_DEFAULT_DATA);
         setIsDataLoaded(true);
       }
    }
  }, [user, firestore]);

  // 2. CLOUD SAVE (With 1s debounce)
  useEffect(() => {
    if (isDataLoaded && user && firestore && data !== SAFE_DEFAULT_DATA) {
      const timer = setTimeout(async () => {
        try {
           await setDoc(doc(firestore, "users", user.uid), data, { merge: true });
        } catch (e) {
           console.error("Error saving to cloud", e);
        }
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [data, isDataLoaded, user, firestore]);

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
  
  const value = { data, setData, metrics, loading: !isDataLoaded, currency, setCurrency, rates };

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
