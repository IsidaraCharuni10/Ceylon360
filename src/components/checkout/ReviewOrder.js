// src/components/checkout/ReviewOrder.js
"use client";

import { useMemo, useState } from "react";
import { useCart } from "@/state/cart/CartProvider";
import { useCheckout } from "@/state/checkout/CheckoutProvider";
import { CreditCard, Landmark, Smartphone, Truck } from "lucide-react";
import { useTranslation } from "@/hooks/useTranslation";
import { useAuth } from "@/state/auth/AuthProvider";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

function moneyLKR(value) {
  return `Rs. ${Number(value || 0).toLocaleString("en-LK")}`;
}

export default function ReviewOrder({ onBack, onPlaceOrder }) {
  const { t } = useTranslation();
  const router = useRouter();
  const { items, subtotal, totalItems } = useCart();
  const { shipping, paymentMethod, payhereOrderId } = useCheckout();
  const { firebaseUser } = useAuth();
  const [placingOrder, setPlacingOrder] = useState(false);

  const payLabel = useMemo(() => {
    if (paymentMethod === "cod")    return { text: t("checkout.cod"),  icon: <Truck className="h-4 w-4" /> };
    if (paymentMethod === "payhere") return { text: "PayHere / Card",    icon: <CreditCard className="h-4 w-4" /> };
    if (paymentMethod === "bank")   return { text: t("checkout.bank"), icon: <Landmark className="h-4 w-4" /> };
    return { text: t("checkout.mobile"), icon: <Smartphone className="h-4 w-4" /> };
  }, [paymentMethod, t]);

  // For PayHere: payment already happened via redirect
  // The order will be created by the notify webhook
  const handlePayHereConfirm = () => {
    // Show success overlay
    onPlaceOrder();
  };

  // For COD / Bank: create the order now
  const handlePlaceOrder = async () => {
    if (placingOrder) return;

    if (!firebaseUser) {
      toast.error(t("checkout.loginRequired"));
      router.push("/login");
      return;
    }
    if (items.length === 0) {
      toast.error(t("checkout.cartEmpty"));
      return;
    }

    const missingArtisan = items.find((it) => !it.artisanId);
    if (missingArtisan) {
      toast.error(t("checkout.missingArtisanInfo"));
      return;
    }

    const subtotalAmount = items.reduce(
      (sum, it) => sum + Number(it.price) * Number(it.qty),
      0
    );

    try {
      setPlacingOrder(true);

      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firebaseUID: firebaseUser.uid,
          shipping,
          items,
          subtotal: subtotalAmount,
          paymentMethod,
          paymentStatus: "pending", // COD / Bank are always pending until confirmed
        }),
      });

      const result = await res.json();
      if (!res.ok) throw new Error(result.error || t("checkout.orderFailed"));

      toast.success(t("checkout.orderSuccess"));
      onPlaceOrder();
    } catch (err) {
      console.error("Checkout error:", err);
      toast.error(t("checkout.orderError"));
    } finally {
      setPlacingOrder(false);
    }
  };

  return (
    <div className="rounded-3xl border border-border bg-[hsl(var(--background))] p-8 shadow-soft">
      <div className="font-display text-xl font-bold text-[hsl(var(--foreground))]">
        {t("checkout.orderItems")}
      </div>

      {/* Items list */}
      <div className="mt-6 space-y-4">
        {items.map((it) => (
          <div key={it.id} className="flex items-start gap-4">
            <div className="h-12 w-12 rounded-xl overflow-hidden bg-white border border-border">
              <img src={it.image} alt={it.name} className="h-full w-full object-cover" />
            </div>
            <div className="flex-1">
              <div className="text-sm font-semibold text-[hsl(var(--foreground))] leading-snug">{it.name}</div>
              {it.artisan && (
                <div className="text-xs text-muted-foreground mt-0.5">{t("products.by")} {it.artisan}</div>
              )}
              <div className="text-xs text-muted-foreground mt-1">{t("checkout.qty")}: {it.qty}</div>
            </div>
            <div className="text-xs font-semibold text-[hsl(var(--ceylon-maroon))]">
              {moneyLKR(Number(it.price) * Number(it.qty))}
            </div>
          </div>
        ))}
      </div>

      {/* Shipping & payment summary */}
      <div className="mt-8 grid grid-cols-1 gap-6">
        <div className="rounded-2xl border border-border bg-[hsl(var(--muted))] p-6">
          <div className="text-sm font-semibold text-[hsl(var(--foreground))]">{t("checkout.shippingTo")}</div>
          <div className="mt-3 text-xs text-muted-foreground leading-6">
            <div className="text-[hsl(var(--foreground))] font-semibold">{shipping.fullName}</div>
            <div>{shipping.phone}</div>
            <div>{shipping.address}</div>
            <div>{shipping.city} {shipping.postalCode}</div>
            <div>{shipping.district}</div>
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-[hsl(var(--muted))] p-6">
          <div className="text-sm font-semibold text-[hsl(var(--foreground))]">{t("checkout.paymentMethod_label")}</div>
          <div className="mt-3 inline-flex items-center gap-2 text-xs text-muted-foreground">
            <span className="text-[hsl(var(--ceylon-maroon))]">{payLabel.icon}</span>
            {payLabel.text}
          </div>

          {/* Show PayHere order ID confirmation */}
          {paymentMethod === "payhere" && payhereOrderId && (
            <div className="mt-2 text-[10px] text-green-700 font-mono bg-green-50 border border-green-200 rounded-lg px-3 py-2">
              ✅ Payment initiated — PayHere ID: {payhereOrderId}
              <p className="text-[9px] mt-1">You'll be redirected back after payment completion.</p>
            </div>
          )}

          {paymentMethod === "bank" && (
            <div className="mt-3 text-xs text-muted-foreground border-t border-border pt-3">
              <p className="font-semibold mb-1">{t("checkout.bankInstructions")}</p>
              <p>Bank: Commercial Bank of Ceylon</p>
              <p>Account: 8012345678</p>
              <p>Name: Ceylon Crafts (Pvt) Ltd</p>
            </div>
          )}
        </div>
      </div>

      {/* Action buttons */}
      <div className="mt-10 flex items-center gap-4">
         <button
    type="button"
    onClick={onBack}
    className="h-11 px-6 rounded-full text-sm font-semibold text-[hsl(var(--ceylon-maroon))] hover:bg-[hsl(var(--muted))] transition"
  >
    {t("checkout.back")}
  </button>

        {/* PayHere: payment already initiated — just show overlay */} 
 {paymentMethod === "payhere" && (
    <div className="ml-auto">
      <div className="text-xs text-green-700 font-medium flex items-center gap-2">
        <span className="h-2 w-2 rounded-full bg-green-600"></span>
        Payment already processed
      </div>
      <p className="text-[10px] text-muted-foreground mt-1">
        Your payment has been processed. Verification complete.
      </p>
    </div>
  )}

{/* Remove the PayHere confirm button completely */}
{/* Only keep COD/Bank buttons */}
  {(paymentMethod === "cod" || paymentMethod === "bank") && (
    <button
      type="button"
      onClick={handlePlaceOrder}
      disabled={totalItems === 0 || placingOrder}
      className="ml-auto h-12 w-[320px] rounded-full text-sm font-semibold disabled:opacity-60 flex items-center justify-center"
      style={{ backgroundImage: "var(--gradient-gold)" }}
    >
      {placingOrder ? t("common.processing") : t("checkout.placeOrder")}
    </button>
  )}
</div>

      <div className="mt-6 text-[10px] text-muted-foreground">
        {t("checkout.total")}: <span className="font-semibold text-[hsl(var(--ceylon-maroon))]">{moneyLKR(subtotal)}</span>
      </div>
    </div>
  );
}