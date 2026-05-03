"use client";

import { useTranslation } from "@/hooks/useTranslation";

export default function AboutHero() {
  const { t } = useTranslation();
  
  return (
    <section className="relative overflow-hidden">
      <div className="bg-gradient-to-r from-[hsl(var(--ceylon-maroon))] via-[#7b2b44] to-[hsl(var(--ceylon-brown))]">
        <div className="relative">
          <div className="absolute inset-0 opacity-15 bg-[url('/assets/story-hero.jpg')] bg-cover bg-center" />
          <div className="absolute inset-0 bg-gradient-to-b from-black/20 via-black/10 to-transparent" />

          <div className="relative mx-auto max-w-6xl px-4 py-16 md:py-20 text-center text-white">
            <div className="mx-auto inline-flex items-center rounded-full bg-white/10 px-4 py-1.5 text-[11px] font-semibold tracking-wide backdrop-blur-sm">
              {t("about.hero.badge")}
            </div>

            <h1 className="mt-6 font-display text-3xl leading-tight md:text-5xl md:leading-tight font-bold">
              {t("about.hero.title1")}
              <br />
              {t("about.hero.title2")}{" "}
              <span className="text-[hsl(var(--ceylon-gold))]">
                {t("about.hero.titleHighlight")}
              </span>
            </h1>

            <p className="mx-auto mt-4 max-w-3xl text-xs leading-5 text-white/80 md:text-sm md:leading-6">
              {t("about.hero.description")}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}