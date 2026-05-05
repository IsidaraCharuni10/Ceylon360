// src/components/checkout/PaymentMethod.js
"use client";

import { CreditCard, Landmark, Smartphone, Truck, Wallet } from "lucide-react";
import { cn } from "@/lib/utils";
import { useCart } from "@/state/cart/CartProvider";
import { useAuth } from "@/state/auth/AuthProvider";
import { useCheckout } from "@/state/checkout/CheckoutProvider";
import { toast } from "sonner";
import { useState } from "react";
import { useTranslation } from "@/hooks/useTranslation";

export default function PaymentMethod({ method, setMethod, onBack, onNext }) {
  const { t } = useTranslation();
  const { items, subtotal } = useCart();
  const { firebaseUser } = useAuth();
  const { shipping, setPayhereOrderId, startProcessing } = useCheckout();
  const [processingPayment, setProcessingPayment] = useState(false);

  if (!firebaseUser) {
    return (
      <div className="rounded-3xl border border-border bg-[hsl(var(--background))] p-8">
        <p className="text-sm text-muted-foreground">{t("checkout.loginRequired")}</p>
      </div>
    );
  }

  // Dynamically load the PayHere SDK script
  const loadPayHereSDK = () => {
    return new Promise((resolve, reject) => {
      // Already loaded
      if (window.payhere) {
        resolve();
        return;
      }

      // Script tag already injected — wait for it
      if (document.getElementById("payhere-sdk")) {
        const poll = setInterval(() => {
          if (window.payhere) {
            clearInterval(poll);
            resolve();
          }
        }, 100);
        // Timeout after 10 seconds
        setTimeout(() => {
          clearInterval(poll);
          reject(new Error("PayHere SDK load timeout"));
        }, 10000);
        return;
      }

      const script = document.createElement("script");
      script.id = "payhere-sdk";
      script.src = "https://www.payhere.lk/lib/payhere.js";
      script.async = true;
      script.onload = () => {
        console.log("[PayHere] SDK loaded successfully");
        resolve();
      };
      script.onerror = () => {
        reject(new Error("Failed to load PayHere SDK"));
      };
      document.body.appendChild(script);
    });
  };

  // Attach PayHere event handlers (idempotent)
  const setupPayHereHandlers = (orderId) => {
    window.payhere.onCompleted = function onCompleted(completedOrderId) {
      console.log("[PayHere] onCompleted:", completedOrderId);
      // Give the webhook a moment to write the DB record
      setTimeout(() => verifyPaymentWithBackend(completedOrderId), 2500);
    };

    window.payhere.onDismissed = function onDismissed() {
      console.log("[PayHere] onDismissed");
      toast.info("Payment cancelled");
      setProcessingPayment(false);
    };

    window.payhere.onError = function onError(error) {
      console.log("[PayHere] onError:", error);
      toast.error("Payment error: " + error);
      setProcessingPayment(false);
    };
  };

  // Poll backend to confirm payment after PayHere popup closes
  const verifyPaymentWithBackend = async (orderId) => {
    try {
      console.log("[PayHere] Verifying payment:", orderId);
      const res = await fetch("/api/payhere/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId }),
      });

      const data = await res.json();
      console.log("[PayHere] Verification result:", data);

      if (data.success && data.paymentStatus === "completed") {
        startProcessing(false); // success
      } else {
        toast.error("Payment verification failed. Please contact support.");
        startProcessing(true); // failed
      }
    } catch (error) {
      console.error("[PayHere] Verification error:", error);
      toast.error("Payment verification failed");
      startProcessing(true);
    } finally {
      setProcessingPayment(false);
    }
  };

  const handlePayHerePayment = async () => {
    if (processingPayment) return;

    // Validate shipping details
    if (!shipping?.fullName || !shipping?.phone || !shipping?.email) {
      toast.error("Please complete your shipping details first");
      return;
    }

    if (!items || items.length === 0) {
      toast.error("Your cart is empty");
      return;
    }

    try {
      setProcessingPayment(true);

      // 1. Load the SDK if not already present
      if (!window.payhere) {
        try {
          await loadPayHereSDK();
        } catch (err) {
          toast.error("Failed to load payment gateway. Please refresh and try again.");
          setProcessingPayment(false);
          return;
        }
      }

      // 2. Create a unique order ID
      const tempOrderId = `ORD_${Date.now()}_${Math.floor(Math.random() * 10000)}`;
      setPayhereOrderId(tempOrderId);

      // 3. Get signed payment params from backend
      // ✅ FIX: Send the fields the backend expects: orderId, subtotal, items, shipping, firebaseUID
      const res = await fetch("/api/payhere/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderId: tempOrderId,
          subtotal,
          items,
          shipping,
          firebaseUID: firebaseUser.uid,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || "Failed to create payment order");
      }

      // 4. Attach event handlers
      setupPayHereHandlers(data.orderId);

      // 5. Small delay to ensure SDK is ready
      await new Promise((resolve) => setTimeout(resolve, 200));

      if (!window.payhere || typeof window.payhere.startPayment !== "function") {
        throw new Error("Payment gateway not ready. Please refresh and try again.");
      }

      // ✅ FIX: Use data.payment (the backend now wraps it under the 'payment' key)
      console.log("[PayHere] Starting payment with:", data.payment);
      window.payhere.startPayment(data.payment);
    } catch (error) {
      console.error("[PayHere] Payment error:", error);
      toast.error(error.message || "Payment failed. Please try again.");
      setProcessingPayment(false);
    }
  };

  return (
    <div className="rounded-3xl border border-border bg-[hsl(var(--background))] p-8 shadow-soft">
      <div className="flex items-center gap-3">
        <Wallet className="h-5 w-5 text-[hsl(var(--ceylon-maroon))]" />
        <div className="font-display text-xl font-bold text-[hsl(var(--foreground))]">
          {t("checkout.paymentMethod")}
        </div>
      </div>

      <div className="mt-8 space-y-3">
        <Option
          active={method === "cod"}
          icon={<Truck className="h-5 w-5" />}
          title={t("checkout.cod")}
          subtitle={t("checkout.codDesc")}
          onClick={() => setMethod("cod")}
        />

        <Option
          active={method === "payhere"}
          icon={<CreditCard className="h-5 w-5" />}
          title="Credit / Debit Card (PayHere)"
          subtitle="Pay securely with Visa, Mastercard, Amex via PayHere"
          onClick={() => setMethod("payhere")}
        />

        <Option
          active={method === "bank"}
          icon={<Landmark className="h-5 w-5" />}
          title={t("checkout.bank")}
          subtitle={t("checkout.bankDesc")}
          onClick={() => setMethod("bank")}
        />

        <Option
          disabled
          active={false}
          icon={<Smartphone className="h-5 w-5" />}
          title={t("checkout.mobile")}
          subtitle={t("checkout.mobileDesc")}
          onClick={() => {}}
        />
      </div>

      <div className="mt-6">
        {method === "cod" && <CODDetails />}

        {method === "payhere" && (
          <div className="rounded-2xl border border-border bg-[hsl(var(--muted))] p-6">
            <div className="text-sm font-semibold text-[hsl(var(--foreground))] flex items-center gap-2 mb-5">
              <span className="h-8 w-8 rounded-xl bg-white border border-border flex items-center justify-center text-[hsl(var(--ceylon-maroon))]">
                <CreditCard className="h-4 w-4" />
              </span>
              Pay with Credit / Debit Card
            </div>

            <div className="space-y-4">
              <p className="text-xs text-muted-foreground">
                A secure payment popup will open where you can enter your card details.
                Your payment is processed by PayHere.
              </p>

              <button
                type="button"
                onClick={handlePayHerePayment}
                disabled={processingPayment}
                className="w-full h-12 rounded-xl font-semibold text-sm text-[hsl(var(--ceylon-brown))] disabled:opacity-60"
                style={{ backgroundImage: "var(--gradient-gold)" }}
              >
                {processingPayment ? "Opening Payment Popup..." : "Pay with PayHere →"}
              </button>
            </div>

            {processingPayment && (
              <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
                <span className="animate-spin h-3 w-3 border-2 border-current border-t-transparent rounded-full" />
                Opening secure payment popup...
              </div>
            )}

            <div className="mt-3 flex items-center gap-2 text-[10px] text-muted-foreground">
              <span className="h-3 w-3 rounded-full border border-border" />
              {t("checkout.securePayment")} by PayHere
            </div>
          </div>
        )}

        {method === "bank" && <BankDetails />}
      </div>

      <div className="mt-8 flex items-center gap-4">
        <button
          type="button"
          onClick={onBack}
          className="h-11 px-6 rounded-full text-sm font-semibold text-[hsl(var(--ceylon-maroon))] hover:bg-[hsl(var(--muted))] transition"
        >
          {t("checkout.back")}
        </button>

        {(method === "cod" || method === "bank") && (
          <button
            type="button"
            onClick={() => {
              if (items.length > 0) onNext();
            }}
            disabled={items.length === 0}
            className="ml-auto h-12 w-[220px] rounded-full text-sm font-semibold disabled:opacity-60 flex items-center justify-center"
            style={{ backgroundImage: "var(--gradient-gold)" }}
          >
            {t("checkout.continue")}
          </button>
        )}
      </div>
    </div>
  );
}

function Option({ active, icon, title, subtitle, onClick, disabled }) {
  return (
    <button
      type="button"
      onClick={!disabled ? onClick : undefined}
      disabled={disabled}
      className={cn(
        "w-full rounded-2xl border p-5 text-left transition",
        disabled
          ? "opacity-50 cursor-not-allowed border-border bg-[hsl(var(--muted))]"
          : active
          ? "border-[hsl(var(--ceylon-maroon))] bg-[rgba(139,41,66,0.08)]"
          : "border-transparent hover:bg-[hsl(var(--muted))]"
      )}
    >
      <div className="flex items-center gap-4">
        <div
          className={cn(
            "h-10 w-10 rounded-xl flex items-center justify-center border bg-white",
            disabled
              ? "border-border text-muted-foreground"
              : active
              ? "border-[hsl(var(--ceylon-maroon))] text-[hsl(var(--ceylon-maroon))]"
              : "border-border text-muted-foreground"
          )}
        >
          {icon}
        </div>
        <div className="flex-1">
          <div className="text-sm font-semibold text-[hsl(var(--foreground))]">{title}</div>
          <div className="mt-1 text-xs text-muted-foreground">{subtitle}</div>
        </div>
        {!disabled && (
          <div
            className={cn(
              "h-5 w-5 rounded-full border-2 flex items-center justify-center",
              active ? "border-[hsl(var(--ceylon-maroon))]" : "border-border"
            )}
          >
            {active && (
              <div className="h-2.5 w-2.5 rounded-full bg-[hsl(var(--ceylon-maroon))]" />
            )}
          </div>
        )}
      </div>
    </button>
  );
}

function CODDetails() {
  const { t } = useTranslation();
  return (
    <div className="rounded-2xl border border-[rgba(46,125,50,0.35)] bg-[rgba(46,125,50,0.10)] p-5">
      <div className="text-sm font-semibold text-[hsl(var(--ceylon-maroon))]">{t("checkout.cod")}</div>
      <div className="mt-2 text-xs text-muted-foreground leading-6">{t("checkout.codDetails")}</div>
      <ul className="mt-3 space-y-1 text-xs text-muted-foreground">
        <li>✓ {t("checkout.codBenefit1")}</li>
        <li>✓ {t("checkout.codBenefit2")}</li>
        <li>✓ {t("checkout.codBenefit3")}</li>
      </ul>
    </div>
  );
}

function BankDetails() {
  const { t } = useTranslation();
  return (
    <div className="rounded-2xl border border-border bg-[hsl(var(--muted))] p-6">
      <div className="flex items-center gap-3 text-sm font-semibold text-[hsl(var(--foreground))]">
        <span className="h-8 w-8 rounded-xl bg-white border border-border flex items-center justify-center text-[hsl(var(--ceylon-maroon))]">
          <Landmark className="h-4 w-4" />
        </span>
        <div className="flex-1">{t("checkout.bank")}</div>
        <div className="text-xs text-[hsl(var(--ceylon-maroon))]">{t("checkout.details")}</div>
      </div>
      <div className="mt-5 rounded-2xl border border-border bg-white overflow-hidden">
        <div className="grid grid-cols-2 text-xs">
          <div className="bg-[hsl(var(--muted))] px-4 py-3 font-semibold">{t("checkout.bankName")}</div>
          <div className="px-4 py-3">Commercial Bank of Ceylon</div>
          <div className="bg-[hsl(var(--muted))] px-4 py-3 font-semibold">{t("checkout.accountName")}</div>
          <div className="px-4 py-3">Ceylon Crafts (Pvt) Ltd</div>
          <div className="bg-[hsl(var(--muted))] px-4 py-3 font-semibold">{t("checkout.accountNumber")}</div>
          <div className="px-4 py-3 font-mono">8012345678</div>
          <div className="bg-[hsl(var(--muted))] px-4 py-3 font-semibold">{t("checkout.branch")}</div>
          <div className="px-4 py-3">Colombo Main</div>
        </div>
      </div>
    </div>
  );
}