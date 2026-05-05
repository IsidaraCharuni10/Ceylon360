"use client";

import { MapPin } from "lucide-react";
import { cn } from "@/lib/utils";
import { useTranslation } from "@/hooks/useTranslation";

export default function ShippingForm({ shipping, setShipping, onNext, canNext }) {
  const { t } = useTranslation();

  return (
    <div className="rounded-3xl border border-border bg-[hsl(var(--background))] p-8 shadow-soft">
      <div className="flex items-center gap-3">
        <MapPin className="h-5 w-5 text-[hsl(var(--ceylon-maroon))]" />
        <div className="font-display text-xl font-bold text-[hsl(var(--foreground))]">
          {t("checkout.shippingInfo")}
        </div>
      </div>

      <div className="mt-8 space-y-6">
        <Field label={t("checkout.fullName")} required>
          <Input
            value={shipping.fullName}
            onChange={(v) => setShipping((s) => ({ ...s, fullName: v }))}
            placeholder={t("checkout.fullNamePlaceholder")}
            highlight
          />
        </Field>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <Field label={t("checkout.phone")} required>
            <Input
              value={shipping.phone}
              onChange={(v) => setShipping((s) => ({ ...s, phone: v }))}
              placeholder={t("checkout.phonePlaceholder")}
            />
          </Field>

          <Field label={t("checkout.email")}>
            <Input
              value={shipping.email}
              onChange={(v) => setShipping((s) => ({ ...s, email: v }))}
              placeholder={t("checkout.emailPlaceholder")}
            />
          </Field>
        </div>

        <Field label={t("checkout.address")} required>
          <Input
            value={shipping.address}
            onChange={(v) => setShipping((s) => ({ ...s, address: v }))}
            placeholder={t("checkout.addressPlaceholder")}
          />
        </Field>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <Field label={t("checkout.city")} required>
            <Input
              value={shipping.city}
              onChange={(v) => setShipping((s) => ({ ...s, city: v }))}
              placeholder={t("checkout.cityPlaceholder")}
            />
          </Field>

          <Field label={t("checkout.district")} required>
            <Input
              value={shipping.district}
              onChange={(v) => setShipping((s) => ({ ...s, district: v }))}
              placeholder={t("checkout.districtPlaceholder")}
            />
          </Field>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <Field label={t("checkout.postalCode")}>
            <Input
              value={shipping.postalCode}
              onChange={(v) => setShipping((s) => ({ ...s, postalCode: v }))}
              placeholder={t("checkout.postalCodePlaceholder")}
            />
          </Field>
          <div />
        </div>

        <button
          type="button"
          onClick={onNext}
          disabled={!canNext}
          className={cn(
            "mt-3 h-12 w-full rounded-xl text-sm font-semibold transition",
            canNext
              ? "text-[hsl(var(--ceylon-brown))]"
              : "opacity-60 cursor-not-allowed text-muted-foreground"
          )}
          style={{ backgroundImage: "var(--gradient-gold)" }}
        >
          {t("checkout.continue")}
        </button>
      </div>
    </div>
  );
}

function Field({ label, required, children }) {
  return (
    <div>
      <div className="text-xs font-semibold text-[hsl(var(--foreground))]">
        {label} {required ? <span className="text-[hsl(var(--ceylon-maroon))]">*</span> : null}
      </div>
      <div className="mt-2">{children}</div>
    </div>
  );
}

function Input({ value, onChange, placeholder, highlight }) {
  return (
    <input
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      className={cn(
        "h-12 w-full rounded-xl border bg-[hsl(var(--background))] px-4 text-sm outline-none transition",
        "border-border focus:border-[hsl(var(--ceylon-maroon))]",
        highlight && "ring-1 ring-[hsl(var(--ceylon-maroon))]"
      )}
    />
  );
}