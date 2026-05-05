// src/components/checkout/CheckoutProcessingOverlay.js
"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { Package, CreditCard, CheckCircle2, XCircle } from "lucide-react";
import { motion } from "framer-motion";
import { useTranslation } from "@/hooks/useTranslation";

import Navbar from "@/components/layout/Navbar";

export default function CheckoutProcessingOverlay({ 
  paymentFailed = false,
  onComplete 
}) {
  const { t } = useTranslation();
  const [step, setStep] = useState(0);
  const router = useRouter();
  const completedRef = useRef(false);

  const STATES = [
    {
      icon: Package,
      title: paymentFailed ? t("checkout.paymentFailed") : t("checkout.processing"),
      subtitle: paymentFailed ? t("checkout.paymentFailedDesc") : t("checkout.dontRefresh"),
      circle: paymentFailed ? "bg-red-100 text-red-600" : "bg-amber-100 text-amber-600",
    },
    {
      icon: paymentFailed ? XCircle : CreditCard,
      title: paymentFailed ? t("checkout.paymentError") : t("checkout.confirming"),
      subtitle: paymentFailed ? t("checkout.tryAgain") : t("checkout.dontRefresh"),
      circle: paymentFailed ? "bg-red-100 text-red-600" : "bg-amber-100 text-amber-600",
    },
    {
      icon: paymentFailed ? XCircle : CheckCircle2,
      title: paymentFailed ? t("checkout.orderNotPlaced") : t("checkout.success"),
      subtitle: paymentFailed ? t("checkout.pleaseTryAgain") : "",
      circle: paymentFailed ? "bg-red-100 text-red-600" : "bg-green-100 text-green-600",
    },
  ];

  useEffect(() => {
    // First animation step
    if (step < 2) {
      const timer = setTimeout(() => {
        setStep(step + 1);
      }, 2000);
      return () => clearTimeout(timer);
    }

    // Final step - redirect but only once
    if (step === 2 && !completedRef.current) {
      completedRef.current = true;
      
      const doneTimer = setTimeout(() => {
        if (onComplete) {
          onComplete(); // Let parent handle cleanup
        }
        if (!paymentFailed) {
          router.push("/");
        } else {
          router.push("/");
        }
      }, 2000);

      return () => clearTimeout(doneTimer);
    }
  }, [step, paymentFailed, router, onComplete]); // ✅ No functions in deps

  const CurrentIcon = STATES[step].icon;

  return (
    <div className="fixed inset-0 z-[100] bg-[#f9f6f1]">
      <Navbar />

      <div className="flex items-center justify-center h-full pt-24">
        <div className="flex flex-col items-center text-center gap-6">

          <motion.div
            key={step}
            initial={{ scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.35 }}
            className={`w-20 h-20 rounded-full flex items-center justify-center ${STATES[step].circle}`}
          >
            <CurrentIcon size={34} />
          </motion.div>

          <motion.div
            key={`text-${step}`}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="space-y-1"
          >
            <div className="text-base font-medium text-gray-800">
              {STATES[step].title}
            </div>

            {STATES[step].subtitle && (
              <div className="text-xs text-gray-500">
                {STATES[step].subtitle}
              </div>
            )}
          </motion.div>

          <div className="flex gap-2 mt-3">
            {[0, 1, 2].map((i) => (
              <motion.div
                key={i}
                className={`h-[6px] w-8 rounded-full ${
                  i <= step
                    ? paymentFailed && i === 2
                      ? "bg-red-500"
                      : "bg-[hsl(var(--ceylon-maroon))]"
                    : "bg-gray-300"
                }`}
                initial={{ opacity: 0.4 }}
                animate={{ opacity: i === step ? 1 : 0.6 }}
                transition={{ duration: 0.3 }}
              />
            ))}
          </div>

        </div>
      </div>
    </div>
  );
}