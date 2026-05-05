"use client";

import { Truck, ShieldCheck } from "lucide-react";
import { useCart } from "@/state/cart/CartProvider";
import { useTranslation } from "@/hooks/useTranslation";

function moneyLKR(value) {
  return `Rs. ${Number(value || 0).toLocaleString("en-LK")}`;
}

export default function OrderSummaryCard() {
  const { subtotal, totalItems } = useCart();
  const { t } = useTranslation();

  return (
    <div className="rounded-3xl border border-border bg-[hsl(var(--background))] p-7 shadow-soft">
      <div className="font-display text-lg font-bold text-[hsl(var(--foreground))]">
        {t("checkout.orderSummary")}
      </div>

      <div className="mt-6 space-y-4 text-sm">
        <div className="flex items-center justify-between text-muted-foreground">
          <span>{t("checkout.subtotal")} ({totalItems} {t("checkout.items")})</span>
          <span className="font-semibold text-[hsl(var(--foreground))]">
            {moneyLKR(subtotal)}
          </span>
        </div>

        <div className="flex items-center justify-between text-muted-foreground">
          <span>{t("checkout.delivery")}</span>
          <span className="font-semibold text-green-600">{t("checkout.free")}</span>
        </div>

        <div className="h-px w-full bg-border" />

        <div className="flex items-center justify-between">
          <span className="text-[hsl(var(--foreground))] font-semibold">{t("checkout.total")}</span>
          <span className="font-display font-bold text-[hsl(var(--ceylon-maroon))]">
            {moneyLKR(subtotal)}
          </span>
        </div>
      </div>

      <div className="mt-6 space-y-4">
        <div className="rounded-2xl bg-[hsl(var(--muted))] p-5 flex items-start gap-4">
          <div className="h-10 w-10 rounded-2xl bg-white flex items-center justify-center">
            <Truck className="h-5 w-5 text-[hsl(var(--ceylon-green))]" />
          </div>
          <div className="text-sm">
            <div className="font-semibold text-[hsl(var(--foreground))]">
              {t("checkout.freeDeliveryOver")} <span className="text-[hsl(var(--ceylon-maroon))]">Rs. 5,000</span>
            </div>
            <div className="mt-1 text-xs text-muted-foreground">
              {t("checkout.deliveryTime")}
            </div>
          </div>
        </div>

        <div className="rounded-2xl bg-[hsl(var(--muted))] p-5 flex items-start gap-4">
          <div className="h-10 w-10 rounded-2xl bg-white flex items-center justify-center">
            <ShieldCheck className="h-5 w-5 text-[hsl(var(--ceylon-green))]" />
          </div>
          <div className="text-sm">
            <div className="font-semibold text-[hsl(var(--foreground))]}">{t("checkout.secure")}</div>
            <div className="mt-1 text-xs text-muted-foreground">{t("checkout.dataProtected")}</div>
          </div>
        </div>
      </div>
    </div>
  );
}