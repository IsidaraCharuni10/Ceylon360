// src/app/(site)/checkout/success/page.js
"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { CheckCircle2, Package, Loader2, AlertCircle } from "lucide-react";
import Link from "next/link";
import { useCart } from "@/state/cart/CartProvider";
import { useCheckout } from "@/state/checkout/CheckoutProvider";
import { useTranslation } from "@/hooks/useTranslation";

export default function CheckoutSuccessPage() {
  const { t } = useTranslation();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { clearCart } = useCart();
  const { resetCheckout } = useCheckout();
  const [countdown, setCountdown] = useState(10);
  const [verifying, setVerifying] = useState(true);
  const [verified, setVerified] = useState(false);
  const [error, setError] = useState(null);

  const orderId = searchParams.get("order_id");
  const paymentId = searchParams.get("payment_id");
  const status = searchParams.get("status");

  useEffect(() => {
    // Don't proceed without orderId
    if (!orderId) {
      setError("No order ID provided");
      setVerifying(false);
      return;
    }

    // Verify the order with our backend
    async function verifyOrder() {
      try {
        const res = await fetch("/api/payhere/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ orderId })
        });

        const data = await res.json();
        
        if (data.success) {
          setVerified(true);
          // Only clear cart after successful verification
          clearCart?.();
          resetCheckout?.();
        } else {
          setError("Payment verification failed");
        }
      } catch (error) {
        console.error("Verification error:", error);
        setError("Verification failed");
      } finally {
        setVerifying(false);
      }
    }

    verifyOrder();

    // Start countdown to redirect only after successful verification
    if (verified) {
      const timer = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            router.push("/");
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [orderId, verified, clearCart, resetCheckout, router]);

  if (error) {
    return (
      <div className="min-h-screen bg-[hsl(var(--background))] flex flex-col">
        <Navbar />
        <main className="flex-1 pt-24 pb-16 flex items-center justify-center">
          <div className="mx-auto max-w-md text-center">
            <div className="mx-auto h-20 w-20 rounded-full bg-red-100 flex items-center justify-center mb-6">
              <AlertCircle className="h-10 w-10 text-red-600" />
            </div>
            <h1 className="font-display text-3xl font-bold text-[hsl(var(--foreground))]">
              Verification Failed
            </h1>
            <p className="mt-3 text-sm text-muted-foreground">
              {error}
            </p>
            <Link
              href="/"
              className="mt-6 inline-flex h-12 px-6 rounded-full text-sm font-semibold text-[hsl(var(--ceylon-brown))]"
              style={{ backgroundImage: "var(--gradient-gold)" }}
            >
              Return to Home
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[hsl(var(--background))] flex flex-col">
      <Navbar />
      <main className="flex-1 pt-24 pb-16 flex items-center justify-center">
        <div className="mx-auto max-w-md text-center">
          {verifying ? (
            <>
              <div className="mx-auto h-20 w-20 rounded-full bg-blue-100 flex items-center justify-center mb-6">
                <Loader2 className="h-10 w-10 text-blue-600 animate-spin" />
              </div>
              <h1 className="font-display text-3xl font-bold text-[hsl(var(--foreground))]">
                Verifying Payment...
              </h1>
              <p className="mt-3 text-sm text-muted-foreground">
                Please wait while we confirm your payment with PayHere.
              </p>
            </>
          ) : verified ? (
            <>
              <div className="mx-auto h-20 w-20 rounded-full bg-green-100 flex items-center justify-center mb-6">
                <CheckCircle2 className="h-10 w-10 text-green-600" />
              </div>

              <h1 className="font-display text-3xl font-bold text-[hsl(var(--foreground))]">
                Payment Successful!
              </h1>

              <p className="mt-3 text-sm text-muted-foreground">
                Thank you for your purchase. Your order has been confirmed.
              </p>

              {orderId && (
                <div className="mt-6 rounded-2xl border border-border bg-[hsl(var(--muted))] p-5">
                  <p className="text-xs text-muted-foreground">PayHere Order ID</p>
                  <p className="font-mono text-sm font-semibold mt-1 break-all">{orderId}</p>
                </div>
              )}

              <div className="mt-8 space-y-4">
                <Link
                  href="/orders"
                  className="inline-flex items-center gap-2 h-12 px-6 rounded-full text-sm font-semibold text-[hsl(var(--ceylon-brown))]"
                  style={{ backgroundImage: "var(--gradient-gold)" }}
                >
                  <Package className="h-4 w-4" />
                  Track Your Order
                </Link>

                <p className="text-xs text-muted-foreground">
                  Redirecting to home in {countdown} seconds...
                </p>

                <Link href="/" className="text-xs text-[hsl(var(--ceylon-maroon))] hover:underline">
                  Go to Homepage Now
                </Link>
              </div>
            </>
          ) : null}
        </div>
      </main>
      <Footer />
    </div>
  );
}