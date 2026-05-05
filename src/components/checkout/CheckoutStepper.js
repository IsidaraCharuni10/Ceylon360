"use client";

import { cn } from "@/lib/utils";
import { useTranslation } from "@/hooks/useTranslation";

export default function CheckoutStepper({ step }) {
  const { t } = useTranslation();
  
  const steps = [
    { n: 1, label: t("checkout.shipping") },
    { n: 2, label: t("checkout.payment") },
    { n: 3, label: t("checkout.review") },
  ];

  return (
    <div className="flex items-center justify-center gap-4 md:gap-6">
      {steps.map((s, idx) => {
        const active = step === s.n;
        const done = step > s.n;

        return (
          <div key={s.n} className="flex items-center gap-3">
            <div
              className={cn(
                "h-9 w-9 rounded-full flex items-center justify-center text-xs font-bold border transition",
                active
                  ? "bg-[hsl(var(--ceylon-maroon))] text-white border-[hsl(var(--ceylon-maroon))]"
                  : done
                  ? "bg-[hsl(var(--ceylon-gold))] text-[hsl(var(--ceylon-brown))] border-[hsl(var(--ceylon-gold))]"
                  : "bg-[hsl(var(--muted))] text-muted-foreground border-border"
              )}
            >
              {s.n}
            </div>

            <div
              className={cn(
                "text-sm font-medium transition",
                active
                  ? "text-[hsl(var(--ceylon-maroon))]"
                  : "text-muted-foreground"
              )}
            >
              {s.label}
            </div>

            {idx !== steps.length - 1 && (
              <div className="mx-1 md:mx-2 h-[2px] w-10 md:w-14 bg-border" />
            )}
          </div>
        );
      })}
    </div>
  );
}