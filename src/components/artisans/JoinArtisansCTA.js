"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useTranslation } from "@/hooks/useTranslation";

export default function JoinArtisansCTA() {
  const { t } = useTranslation();

  return (
    <section className="bg-[hsl(var(--ceylon-maroon))]">
      <div className="mx-auto w-full max-w-6xl px-4 py-14 text-center md:py-16">
        <h3 className="font-display text-2xl font-bold text-white md:text-3xl">
          {t("artisans.join.title")}
        </h3>

        <p className="mx-auto mt-3 max-w-xl text-xs leading-5 text-white/75 md:text-sm">
          {t("artisans.join.description")}
        </p>

        <div className="mt-7 flex justify-center">
          <Link
            href="/artisan/register"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-xl px-6 text-sm font-semibold text-[hsl(var(--ceylon-brown))] shadow-soft"
            style={{ backgroundImage: "var(--gradient-gold)" }}
          >
            {t("artisans.join.button")} <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}