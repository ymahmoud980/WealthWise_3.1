
"use client";

import { createContext, useState, useMemo, type ReactNode, useEffect, useCallback } from 'react';
import type { Currency, ExchangeRates } from '@/lib/types';
import { useFinancialData } from './FinancialDataContext';

// Constants for conversion
const GRAMS_PER_TROY_OUNCE = 31.1035;

interface CurrencyContextType {
  currency: Currency;
  setCurrency: (currency: Currency) => void;
  rates: ExchangeRates;
  format: (value: number) => string;
}

export const CurrencyContext = createContext<CurrencyContextType | undefined>(undefined);

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const financialContext = useFinancialData();
  const rates = financialContext?.rates;
  const currency = financialContext?.currency || 'USD';
  const setCurrency = financialContext?.setCurrency || (() => {});


  const format = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  const value = useMemo(() => ({
    currency,
    setCurrency,
    rates: rates || {},
    format,
  }), [currency, setCurrency, rates, format]);

  return (
    <CurrencyContext.Provider value={value}>
      {children}
    </CurrencyContext.Provider>
  );
}
