"use client";

import { useTranslation } from "@/hooks/useTranslation";

export default function CraftsHero() {
  const { t } = useTranslation();

  return (
    <section
      className="relative overflow-hidden"
      style={{
        background:
          "linear-gradient(135deg, rgba(140,25,46,1) 0%, rgba(91,44,36,1) 100%)",
      }}
    >
      <div className="pointer-events-none absolute inset-0 opacity-35 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.18),transparent_55%)]" />
      <div className="container mx-auto px-4 py-14 md:py-16">
        <div className="mx-auto max-w-3xl text-center">
          <h1 className="font-display text-4xl font-bold text-white md:text-5xl">
            {t("crafts.hero.title1")}{" "}
            <span className="text-[hsl(var(--ceylon-gold))]}">{t("crafts.hero.titleHighlight")}</span>{" "}
            {t("crafts.hero.title2")}
          </h1>
          <p className="mt-3 text-sm leading-6 text-white/80 md:text-base">
            {t("crafts.hero.description")}
          </p>
        </div>
      </div>
    </section>
  );
}