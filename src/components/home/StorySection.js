"use client";

import Link from "next/link";
import { ArrowRight, Play } from "lucide-react";
import { useTranslation } from "@/hooks/useTranslation";

export default function StorySection() {
  const { t } = useTranslation();

  return (
    <section className="bg-[hsl(var(--ceylon-maroon))] py-16 md:py-24">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2 lg:gap-14">
          <div>
            <div className="inline-flex items-center rounded-full bg-white/10 px-4 py-2">
              <span className="text-xs font-semibold tracking-wide text-[hsl(var(--ceylon-gold))]">
                {t("home.story.badge")}
              </span>
            </div>

            <h2 className="mt-6 font-display text-4xl font-bold leading-tight text-white md:text-5xl">
              {t("home.story.title1")}
              <br />
              <span className="text-[hsl(var(--ceylon-gold))]">
                {t("home.story.title2")}
              </span>
            </h2>

            <div className="relative mt-8">
              <div className="absolute left-0 top-1 h-[120px] w-[3px] bg-[hsl(var(--ceylon-gold))]" />
              <div className="absolute left-3 top-0 text-[42px] leading-none text-[hsl(var(--ceylon-gold))]/40">
                ❝
              </div>

              <div className="pl-10">
                <p className="text-sm leading-7 text-white/90 md:text-base">
                  {t("home.story.quote")}
                </p>

                <div className="mt-3 text-sm font-semibold text-[hsl(var(--ceylon-gold))]">
                  {t("home.story.quoteAuthor")}
                </div>
              </div>
            </div>

            <p className="mt-8 max-w-xl text-sm leading-7 text-white/80 md:text-base">
              {t("home.story.description")}
            </p>

            <div className="mt-10 flex flex-col gap-4 sm:flex-row">
              <Link
                href="/stories"
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl px-6 text-sm font-semibold text-[hsl(var(--ceylon-brown))]"
                style={{ backgroundImage: "var(--gradient-gold)" }}
              >
                {t("home.story.exploreStories")} <ArrowRight className="h-4 w-4" />
              </Link>

              <Link
                href="/stories"
                className="inline-flex h-12 items-center justify-center gap-3 rounded-xl border border-white/25 bg-transparent px-6 text-sm font-semibold text-white hover:bg-white/10 transition-colors"
              >
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-white/35">
                  <Play className="h-3.5 w-3.5 fill-white" />
                </span>
                {t("home.story.watchDocumentary")}
              </Link>
            </div>
          </div>

          <div className="relative">
            <div className="relative overflow-hidden rounded-2xl bg-black/10 shadow-elevated">
              <div className="aspect-[16/10] w-full">
                <img
                  src="/assets/hero-crafts.jpg"
                  alt={t("home.story.alt")}
                  className="h-full w-full object-cover"
                />
              </div>

              <button
                type="button"
                aria-label={t("home.story.playVideo")}
                className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
              >
                <div
                  className="flex h-16 w-16 items-center justify-center rounded-full shadow-soft"
                  style={{ backgroundImage: "var(--gradient-gold)" }}
                >
                  <Play className="h-7 w-7 fill-[hsl(var(--ceylon-brown))] text-[hsl(var(--ceylon-brown))]" />
                </div>
              </button>
            </div>

            <div className="absolute -bottom-7 left-6 w-[240px] rounded-2xl bg-white p-4 shadow-elevated">
              <div className="flex items-center gap-3">
                <div
                  className="flex h-11 w-11 items-center justify-center rounded-full"
                  style={{ backgroundImage: "var(--gradient-gold)" }}
                >
                  <span className="font-display text-lg font-bold text-[hsl(var(--ceylon-brown))]">
                    50+
                  </span>
                </div>
                <div>
                  <div className="text-sm font-semibold text-[hsl(var(--foreground))]">
                    {t("home.story.documentedStories")}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {t("home.story.fromProvinces")}
                  </div>
                </div>
              </div>
            </div>

            <div className="h-10" />
          </div>
        </div>
      </div>
    </section>
  );
}