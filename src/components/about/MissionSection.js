"use client";

import { useTranslation } from "@/hooks/useTranslation";

export default function MissionSection() {
  const { t } = useTranslation();

  return (
    <section className="bg-[hsl(var(--background))]">
      <div className="mx-auto max-w-6xl px-4 py-12 md:py-16">
        <div className="grid grid-cols-1 items-center gap-10 md:grid-cols-2">
          <div>
            <div className="inline-flex items-center rounded-full bg-[hsl(var(--muted))] px-3 py-1 text-[10px] font-semibold text-[hsl(var(--ceylon-maroon))]">
              {t("about.mission.badge")}
            </div>

            <h2 className="mt-5 font-display text-2xl font-bold leading-snug text-[hsl(var(--foreground))] md:text-3xl">
              {t("about.mission.title1")}{" "}
              <span className="text-[hsl(var(--ceylon-gold))]">{t("about.mission.titleHighlight")}</span>
            </h2>

            <p className="mt-4 text-xs leading-6 text-muted-foreground md:text-sm md:leading-7">
              {t("about.mission.paragraph1")}
            </p>

            <p className="mt-4 text-xs leading-6 text-muted-foreground md:text-sm md:leading-7">
              {t("about.mission.paragraph2")}
            </p>

            <div className="mt-7 grid grid-cols-3 gap-6">
              <Stat value="500+" label={t("about.mission.stat1")} />
              <Stat value="Rs. 50M+" label={t("about.mission.stat2")} />
              <Stat value="9" label={t("about.mission.stat3")} />
            </div>
          </div>

          <div className="relative">
            <div className="relative pb-14 md:pb-16">
              <div className="relative overflow-hidden rounded-3xl bg-white shadow-soft transition-all duration-300 hover:-translate-y-1 hover:shadow-elevated">
                <div className="relative aspect-[4/3] overflow-hidden">
                  <img
                    src="/assets/artisan-3.jpg"
                    alt={t("about.mission.alt")}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent" />
                </div>
              </div>

              <div className="absolute -bottom-2 left-6 w-[78%] rounded-2xl bg-white shadow-soft border border-border px-4 py-3 md:w-[70%]">
                <div className="text-[10px] font-semibold text-[hsl(var(--ceylon-gold))]">
                  {t("about.mission.quote")}
                </div>

                <div className="mt-2 text-[11px] leading-5 text-muted-foreground">
                  {t("about.mission.quoteText")}
                </div>

                <div className="mt-2 text-[10px] font-semibold text-[hsl(var(--foreground))]">
                  {t("about.mission.quoteAuthor")}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Stat({ value, label }) {
  return (
    <div>
      <div className="font-display text-lg font-bold text-[hsl(var(--ceylon-maroon))] md:text-xl">
        {value}
      </div>
      <div className="mt-1 text-[10px] text-muted-foreground">{label}</div>
    </div>
  );
}