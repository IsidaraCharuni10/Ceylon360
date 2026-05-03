"use client";

import Link from "next/link";
import { ArrowRight, Store, Users, TrendingUp } from "lucide-react";
import { useTranslation } from "@/hooks/useTranslation";

const getFeatures = (t) => [
  {
    icon: Store,
    title: t("home.cta.feature1.title"),
    desc: t("home.cta.feature1.desc"),
  },
  {
    icon: Users,
    title: t("home.cta.feature2.title"),
    desc: t("home.cta.feature2.desc"),
  },
  {
    icon: TrendingUp,
    title: t("home.cta.feature3.title"),
    desc: t("home.cta.feature3.desc"),
  },
];

export default function CTASection() {
  const { t } = useTranslation();
  const features = getFeatures(t);

  return (
    <section className="bg-[hsl(var(--background))] py-16 md:py-24">
      <div className="container mx-auto px-4">
        <div
          className="relative overflow-hidden rounded-3xl px-6 py-14 shadow-cultural md:px-14 md:py-16"
          style={{
            background:
              "linear-gradient(135deg, rgba(91,44,36,1) 0%, rgba(140,25,46,1) 45%, rgba(91,44,36,1) 100%)",
          }}
        >
          <div className="pointer-events-none absolute inset-0 opacity-30 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.18),transparent_55%)]" />

          <div className="relative mx-auto max-w-5xl text-center">
            <div className="inline-flex items-center rounded-full bg-white/10 px-4 py-2">
              <span className="text-xs font-semibold tracking-wide text-[hsl(var(--ceylon-gold))]">
                {t("home.cta.badge")}
              </span>
            </div>

            <h2 className="mt-6 font-display text-3xl font-bold leading-tight text-white md:text-5xl">
              {t("home.cta.title")}{" "}
              <span className="text-[hsl(var(--ceylon-gold))]">
                {t("home.cta.titleHighlight")}
              </span>
            </h2>

            <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-white/85 md:text-base">
              {t("home.cta.subtitle")}
            </p>

            <div className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3 md:gap-6">
              {features.map((f) => {
                const Icon = f.icon;
                return (
                  <div
                    key={f.title}
                    className="rounded-2xl border border-white/20 bg-white/10 px-6 py-7 text-center backdrop-blur-[2px]"
                  >
                    <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-white/5">
                      <Icon className="h-6 w-6 text-[hsl(var(--ceylon-gold))]" />
                    </div>

                    <div className="font-display text-lg font-bold text-white">
                      {f.title}
                    </div>

                    <p className="mt-2 text-sm leading-6 text-white/80">
                      {f.desc}
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link
                href="/artisan/register"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl px-7 text-sm font-semibold text-[hsl(var(--ceylon-brown))]"
                style={{ backgroundImage: "var(--gradient-gold)" }}
              >
                {t("home.cta.registerButton")} <ArrowRight className="h-4 w-4" />
              </Link>

              <Link
                href="/about"
                className="inline-flex h-12 items-center justify-center rounded-xl border border-white/25 px-7 text-sm font-semibold text-white transition-colors hover:bg-white/10"
              >
                {t("home.cta.learnMore")}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}