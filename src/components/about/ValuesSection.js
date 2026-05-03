"use client";

import { Heart, Users, Sparkles, ShieldCheck } from "lucide-react";
import { useTranslation } from "@/hooks/useTranslation";

const getValues = (t) => [
  {
    icon: Heart,
    title: t("about.values.title1"),
    desc: t("about.values.desc1"),
  },
  {
    icon: Users,
    title: t("about.values.title2"),
    desc: t("about.values.desc2"),
  },
  {
    icon: Sparkles,
    title: t("about.values.title3"),
    desc: t("about.values.desc3"),
  },
  {
    icon: ShieldCheck,
    title: t("about.values.title4"),
    desc: t("about.values.desc4"),
  },
];

export default function ValuesSection() {
  const { t } = useTranslation();
  const values = getValues(t);

  return (
    <section className="bg-[#ece7df]">
      <div className="mx-auto max-w-6xl px-4 py-14 md:py-16">
        <div className="text-center">
          <div className="mx-auto inline-flex items-center rounded-full bg-[hsl(var(--ceylon-gold))]/20 px-3 py-1 text-[10px] font-semibold text-[hsl(var(--ceylon-maroon))]">
            {t("about.values.badge")}
          </div>

          <h3 className="mt-5 font-display text-2xl font-bold text-[hsl(var(--foreground))] md:text-3xl">
            {t("about.values.title")}{" "}
            <span className="text-[hsl(var(--ceylon-gold))]}">{t("about.values.titleHighlight")}</span>
          </h3>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {values.map((v) => {
            const Icon = v.icon;
            return (
              <div
                key={v.title}
                className="group rounded-2xl bg-white shadow-soft border border-border p-6 transition-all duration-300 hover:-translate-y-1 hover:shadow-elevated"
              >
                <div className="h-12 w-12 rounded-2xl bg-[hsl(var(--muted))] flex items-center justify-center text-[hsl(var(--ceylon-maroon))] transition-colors duration-300 group-hover:bg-[hsl(var(--ceylon-maroon))] group-hover:text-white">
                  <Icon className="h-5 w-5" />
                </div>

                <div className="mt-4 font-display text-sm font-bold text-[hsl(var(--foreground))]">
                  {v.title}
                </div>

                <p className="mt-2 text-[11px] leading-5 text-muted-foreground">
                  {v.desc}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      <div className="bg-[hsl(var(--background))] h-8" />
    </section>
  );
}