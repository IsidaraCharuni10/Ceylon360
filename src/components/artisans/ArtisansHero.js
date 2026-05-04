"use client";

import { Search } from "lucide-react";
import { useArtisans } from "@/state/artisans/ArtisansProvider";
import { useTranslation } from "@/hooks/useTranslation";

export default function ArtisansHero() {
  const { search, setSearch, resetPagination } = useArtisans();
  const { t } = useTranslation();

  return (
    <section className="bg-gradient-hero">
      <div className="mx-auto w-full max-w-6xl px-4 pb-10 pt-16 md:pb-14 md:pt-20">
        <div className="text-center">
          <h1 className="font-display text-4xl font-bold leading-tight text-white md:text-5xl">
            {t("artisans.hero.title1")}{" "}
            <span className="text-[hsl(var(--ceylon-gold))]">{t("artisans.hero.titleHighlight")}</span>{" "}
            {t("artisans.hero.title2")}
          </h1>

          <p className="mx-auto mt-3 max-w-2xl text-xs leading-5 text-white/70 md:text-sm md:leading-6">
            {t("artisans.hero.description")}
          </p>

          <div className="mx-auto mt-7 flex w-full max-w-sm items-center gap-2 rounded-full bg-white px-4 py-2 shadow-soft md:max-w-md">
            <Search className="h-4 w-4 text-muted-foreground" />
            <input
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                resetPagination();
              }}
              placeholder={t("artisans.hero.searchPlaceholder")}
              className="h-7 w-full bg-transparent text-sm text-[hsl(var(--foreground))] outline-none placeholder:text-muted-foreground"
            />
          </div>
        </div>
      </div>
    </section>
  );
}