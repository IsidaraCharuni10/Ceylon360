"use client";

import { useTranslation } from "@/hooks/useTranslation";

export default function ArtisansStats() {
  const { t } = useTranslation();
  
  const stats = [
    { value: "500+", label: t("artisans.stats.registered") },
    { value: "25+", label: t("artisans.stats.categories") },
    { value: "9", label: t("artisans.stats.provinces") },
    { value: "10,000+", label: t("artisans.stats.products") },
  ];

  return (
    <section className="bg-[hsl(var(--muted))]">
      <div className="mx-auto w-full max-w-6xl px-4 py-7">
        <div className="grid grid-cols-2 gap-6 md:grid-cols-4 md:gap-10">
          {stats.map((s) => (
            <div key={s.label} className="text-center">
              <div className="font-display text-lg font-bold text-[hsl(var(--ceylon-maroon))] md:text-xl">
                {s.value}
              </div>
              <div className="mt-1 text-[10px] font-medium text-muted-foreground md:text-xs">
                {s.label}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}