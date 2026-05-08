// src/app/(site)/checkout/cancel/page.js
"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { XCircle, ShoppingBag } from "lucide-react";
import Link from "next/link";
import { useTranslation } from "@/hooks/useTranslation";

export default function CheckoutCancelPage() {
  const { t } = useTranslation();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [countdown, setCountdown] = useState(5);

  const orderId = searchParams.get("order_id");

  useEffect(() => {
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
  }, [router]);

  return (
    <div className="min-h-screen bg-[hsl(var(--background))] flex flex-col">
      <Navbar />
      <main className="flex-1 pt-24 pb-16 flex items-center justify-center">
        <div className="mx-auto max-w-md text-center">
          <div className="mx-auto h-20 w-20 rounded-full bg-red-100 flex items-center justify-center mb-6">
            <XCircle className="h-10 w-10 text-red-600" />
          </div>

          <h1 className="font-display text-3xl font-bold text-[hsl(var(--foreground))]">
            Payment Cancelled
          </h1>

          <p className="mt-3 text-sm text-muted-foreground">
            Your payment was not completed. No charges were made.
          </p>

          {orderId && (
            <div className="mt-4 text-xs text-muted-foreground">
              Order ID: {orderId}
            </div>
          )}

          <div className="mt-8 space-y-4">
            <Link
              href="/checkout"
              className="inline-flex items-center gap-2 h-12 px-6 rounded-full text-sm font-semibold text-[hsl(var(--ceylon-brown))]"
              style={{ backgroundImage: "var(--gradient-gold)" }}
            >
              <ShoppingBag className="h-4 w-4" />
              Return to Checkout
            </Link>

            <p className="text-xs text-muted-foreground">
              Redirecting to checkout in {countdown} seconds...
            </p>

            <Link href="/crafts" className="text-xs text-[hsl(var(--ceylon-maroon))] hover:underline">
              Continue Shopping
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}