"use client";

import { useTranslation } from "@/hooks/useTranslation";

export default function StoriesHero() {
  const { t } = useTranslation();

  return (
    <section className="relative overflow-hidden bg-gradient-to-r from-[hsl(var(--ceylon-maroon))] to-[hsl(var(--ceylon-brown))] py-24 text-center text-white">
      <div className="container mx-auto px-4">
        <div className="inline-flex rounded-full bg-white/10 px-4 py-1 text-xs font-semibold backdrop-blur-sm">
          {t("stories.hero.badge")}
        </div>

        <h1 className="mt-6 font-display text-4xl md:text-5xl font-bold">
          {t("stories.hero.title1")}{" "}
          <span className="text-[hsl(var(--ceylon-gold))]}">{t("stories.hero.titleHighlight")}</span>
        </h1>

        <p className="mt-4 max-w-2xl mx-auto text-sm md:text-base text-white/80">
          {t("stories.hero.description")}
        </p>
      </div>
    </section>
  );
}