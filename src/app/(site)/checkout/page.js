// src/app/(site)/checkout/page.js
"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { useTranslation } from "@/hooks/useTranslation";

import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

import CheckoutStepper from "@/components/checkout/CheckoutStepper";
import ShippingForm from "@/components/checkout/ShippingForm";
import PaymentMethod from "@/components/checkout/PaymentMethod";
import ReviewOrder from "@/components/checkout/ReviewOrder";
import OrderSummaryCard from "@/components/checkout/OrderSummaryCard";
import CheckoutProcessingOverlay from "@/components/checkout/CheckoutProcessingOverlay";
import { useCart } from "@/state/cart/CartProvider";
import { useCheckout } from "@/state/checkout/CheckoutProvider";
import { useAuth } from "@/state/auth/AuthProvider";

export default function CheckoutPage() {
  const router = useRouter();
  const { t } = useTranslation();
  const { firebaseUser } = useAuth();
  const { items, clearCart } = useCart();
  const {
    step,
    setStep,
    shipping,
    setShipping,
    paymentMethod,
    setPaymentMethod,
    isProcessing,
    startProcessing,
    paymentFailed,
    resetCheckout,
  } = useCheckout();

  const canShippingNext = useMemo(() => (
    shipping.fullName.trim().length >= 2 &&
    shipping.phone.trim().length >= 7 &&
    shipping.address.trim().length >= 5 &&
    shipping.city.trim().length >= 2 &&
    shipping.district.trim().length >= 2
  ), [shipping]);

  function goBack() {
    if (step === 1) router.back();
    else setStep(step - 1);
  }

  function handlePlaceOrder() {
    startProcessing(false);
  }

  function handleProcessingComplete() {
    // Only clear cart and reset checkout if payment was successful
    if (!paymentFailed) {
      clearCart();
      resetCheckout();
    }
  }

  return (
    <div className="min-h-screen bg-[hsl(var(--background))] relative">
      <Navbar />

      {isProcessing && (
        <CheckoutProcessingOverlay 
          paymentFailed={paymentFailed} 
          onComplete={handleProcessingComplete}
        />
      )}

      <main className="pt-24 pb-16">
        <div className="mx-auto w-full max-w-6xl px-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <ArrowLeft className="h-4 w-4" />
            <button
              type="button"
              onClick={goBack}
              className="hover:text-[hsl(var(--ceylon-maroon))] transition"
            >
              {t("checkout.back")}
            </button>
          </div>

          <div className="mt-6">
            <CheckoutStepper step={step} />
          </div>

          <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
            <div className="lg:col-span-8">

              {items.length === 0 && step !== 3 && (
                <div className="rounded-3xl border border-border bg-white p-6 shadow-soft">
                  <div className="font-semibold text-[hsl(var(--foreground))]">
                    {t("checkout.cartEmpty")}
                  </div>
                  <div className="mt-2 text-sm text-muted-foreground">
                    {t("checkout.addCrafts")}
                  </div>
                  <Link
                    href="/crafts"
                    className="mt-4 inline-flex h-10 items-center justify-center rounded-full px-5 text-sm font-semibold text-white bg-[hsl(var(--ceylon-maroon))]"
                  >
                    {t("checkout.browseCrafts")}
                  </Link>
                </div>
              )}

              {step === 1 && items.length > 0 && (
                <ShippingForm
                  shipping={shipping}
                  setShipping={setShipping}
                  canNext={canShippingNext}
                  onNext={() => setStep(2)}
                />
              )}

              {step === 2 && (
                <PaymentMethod
                  method={paymentMethod}
                  setMethod={setPaymentMethod}
                  onBack={() => setStep(1)}
                  onNext={() => setStep(3)}
                />
              )}

              {step === 3 && (
                <ReviewOrder
                  onBack={() => setStep(2)}
                  onPlaceOrder={handlePlaceOrder}
                />
              )}
            </div>

            <div className="lg:col-span-4">
              <OrderSummaryCard />
            </div>
          </div>
        </div>
      </main>

      {!isProcessing && <Footer />}
    </div>
  );
}