// src/state/checkout/CheckoutProvider.js
"use client";

import { createContext, useContext, useMemo, useState, useCallback } from "react";

const CheckoutContext = createContext(null);

const DEFAULT_SHIPPING = {
  fullName: "",
  phone: "",
  email: "",
  address: "",
  city: "",
  district: "",
  postalCode: "",
};

export function CheckoutProvider({ children }) {
  const [step, setStep] = useState(1);
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentFailed, setPaymentFailed] = useState(false);
  const [shipping, setShipping] = useState(DEFAULT_SHIPPING);
  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [payhereOrderId, setPayhereOrderId] = useState(null);

  // ✅ Use useCallback to create stable function references
  const startProcessing = useCallback((failed = false) => {
    setPaymentFailed(failed);
    setIsProcessing(true);
  }, []);

  const stopProcessing = useCallback(() => {
    setIsProcessing(false);
    setPaymentFailed(false);
  }, []);

  const resetCheckout = useCallback(() => {
    setStep(1);
    setShipping(DEFAULT_SHIPPING);
    setPaymentMethod("cod");
    setPayhereOrderId(null);
    setIsProcessing(false);
    setPaymentFailed(false);
  }, []);

  const value = useMemo(
    () => ({
      step, 
      setStep,
      isProcessing, 
      paymentFailed,
      startProcessing, 
      stopProcessing,
      shipping, 
      setShipping,
      paymentMethod, 
      setPaymentMethod,
      payhereOrderId, 
      setPayhereOrderId,
      resetCheckout,
    }),
    [
      step, 
      isProcessing, 
      paymentFailed, 
      shipping, 
      paymentMethod, 
      payhereOrderId,
      startProcessing, 
      stopProcessing, 
      resetCheckout
    ]
  );

  return <CheckoutContext.Provider value={value}>{children}</CheckoutContext.Provider>;
}

export function useCheckout() {
  const ctx = useContext(CheckoutContext);
  if (!ctx) throw new Error("useCheckout must be used within CheckoutProvider");
  return ctx;
}