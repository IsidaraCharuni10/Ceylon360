"use client";

import Link from "next/link";
import { ArrowRight, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/hooks/useTranslation";

export default function HeroSection() {
  const { t } = useTranslation();

  return (
    <section className="relative isolate min-h-screen overflow-hidden">
      <div className="absolute inset-0 -z-10">
        <img
          src="/assets/hero-crafts.jpg"
          alt={t("home.hero.alt")}
          className="h-full w-full object-cover"
        />

        <div className="absolute inset-0 bg-[linear-gradient(90deg,hsl(var(--ceylon-maroon))_0%,hsl(var(--ceylon-maroon)/0.92)_40%,hsl(var(--ceylon-maroon)/0.45)_70%,transparent_100%)]" />

        <div className="absolute inset-0 bg-[radial-gradient(60%_70%_at_85%_40%,hsl(var(--ceylon-brown)/0.55)_0%,transparent_70%)]" />

        <div className="absolute inset-0 bg-black/10" />
      </div>

      <div className="container mx-auto px-4">
        <div className="min-h-[calc(100vh-4rem)] md:min-h-[calc(100vh-5rem)] flex items-center">
          <div className="w-full max-w-2xl pb-20 md:pb-0">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 backdrop-blur-sm">
              <span className="h-2 w-2 rounded-full bg-[hsl(var(--ceylon-gold))]" />
              <span className="text-xs font-semibold tracking-wide text-white/90">
                {t("home.hero.badge")}
              </span>
            </div>

            <h1 className="mt-6 font-display text-[34px] leading-[1.05] font-bold text-white sm:text-5xl md:text-6xl lg:text-7xl">
              {t("home.hero.title1")}{" "}
              <span className="text-[hsl(var(--ceylon-gold))]}">{t("home.hero.titleHighlight")}</span>{" "}
              {t("home.hero.title2")}
            </h1>

            <p className="mt-5 max-w-xl text-sm leading-6 text-white/80 sm:text-base sm:leading-7">
              {t("home.hero.description")}
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Button
                asChild
                className="h-11 rounded-xl px-6 text-[hsl(var(--ceylon-brown))] shadow-soft"
                style={{ backgroundImage: "var(--gradient-gold)" }}
              >
                <Link href="/crafts" className="inline-flex items-center gap-2">
                  {t("home.hero.exploreCrafts")} <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>

              <Button
                variant="outline"
                className="h-11 rounded-xl border-white/25 bg-white/5 px-6 text-white hover:bg-white/10"
                asChild
              >
                <Link href="/stories" className="inline-flex items-center gap-2">
                  <Play className="h-4 w-4" />
                  {t("home.hero.watchStories")}
                </Link>
              </Button>
            </div>

            <div className="mt-10 h-px w-full max-w-xl bg-white/15" />

            <div className="mt-5 grid max-w-xl grid-cols-2 gap-x-8 gap-y-4 sm:grid-cols-4">
              <Stat number="500+" label={t("home.hero.stat1")} />
              <Stat number="10,000+" label={t("home.hero.stat2")} />
              <Stat number="25+" label={t("home.hero.stat3")} />
              <Stat number="9" label={t("home.hero.stat4")} />
            </div>
          </div>
        </div>
      </div>

      <div className="pointer-events-none absolute bottom-6 left-1/2 -translate-x-1/2">
        <div className="scroll-indicator-shell scroll-indicator-dot flex h-10 w-6 items-start justify-center rounded-full border border-white/25 bg-white/0">
          <div className="mt-2 h-3 w-1 rounded-full bg-[hsl(var(--ceylon-gold))]" />
        </div>
      </div>
    </section>
  );
}

function Stat({ number, label }) {
  return (
    <div>
      <div className="font-display text-lg font-bold text-[hsl(var(--ceylon-gold))] sm:text-xl">
        {number}
      </div>
      <div className="mt-0.5 text-[11px] text-white/70">{label}</div>
    </div>
  );
}