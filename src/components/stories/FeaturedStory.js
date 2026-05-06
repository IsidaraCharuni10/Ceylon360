"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useTranslation } from "@/hooks/useTranslation";

export default function FeaturedStory({ story }) {
  const { t } = useTranslation();

  if (!story) return null;

  return (
    <section className="py-16">
      <div className="relative rounded-3xl overflow-hidden shadow-elevated group">
        <img
          src={story.coverImage || "/assets/story-hero.jpg"}
          alt={story.title}
          className="w-full h-[420px] object-cover"
        />

        <div className="absolute inset-0 bg-gradient-to-r from-[hsl(var(--ceylon-maroon))]/90 to-transparent" />

        <div className="absolute inset-0 flex items-center px-10">
          <div className="max-w-xl text-white">
            <div className="flex gap-3 text-xs mb-4">
              <span className="bg-[hsl(var(--ceylon-gold))] text-[hsl(var(--ceylon-brown))] px-3 py-1 rounded-full font-semibold">
                {t("stories.featured")}
              </span>
              <span className="bg-white/20 px-3 py-1 rounded-full">
                {story.tag || t("stories.heritage")}
              </span>
              <span className="opacity-80">{story.readMins || 5} {t("stories.minRead")}</span>
            </div>

            <h2 className="font-display text-3xl font-bold">
              {story.title}
            </h2>

            <p className="mt-4 text-sm text-white/80">
              {story.excerpt}
            </p>

            <Link
              href={`/stories/${story.slug}`}
              className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[hsl(var(--ceylon-gold))] group-hover:gap-3 transition-all"
            >
              {t("stories.readFull")} <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}