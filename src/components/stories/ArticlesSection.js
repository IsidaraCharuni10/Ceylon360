"use client";

import Link from "next/link";
import { Clock } from "lucide-react";
import { useTranslation } from "@/hooks/useTranslation";

export default function ArticlesSection({ articles = [] }) {
  const { t } = useTranslation();

  if (!articles.length) return null;

  return (
    <section className="bg-[hsl(var(--background))] py-16 md:py-20">
      <div className="container mx-auto px-4">
        <h3 className="font-display text-3xl md:text-4xl font-bold text-[hsl(var(--foreground))]">
          {t("stories.articles.latest")}{" "}
          <span className="text-[hsl(var(--ceylon-maroon))]}">{t("stories.articles.title")}</span>
        </h3>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {articles.map((a) => (
            <ArticleCard key={a.slug} a={a} />
          ))}
        </div>

        <div className="mt-12 flex justify-center">
          <Link
            href="/stories/articles?page=1"
            className="inline-flex h-11 items-center justify-center rounded-xl border border-[hsl(var(--ceylon-maroon))] px-7 text-sm font-semibold text-[hsl(var(--ceylon-maroon))] transition-colors hover:bg-[hsl(var(--ceylon-maroon))] hover:text-white"
          >
            {t("stories.articles.loadMore")}
          </Link>
        </div>
      </div>
    </section>
  );
}

function ArticleCard({ a }) {
  const { t } = useTranslation();

  return (
    <Link
      href={`/stories/${a.slug}`}
      className="group overflow-hidden rounded-2xl bg-white shadow-soft transition-all duration-300 hover:-translate-y-0.5 hover:shadow-elevated"
    >
      <div className="overflow-hidden bg-[hsl(var(--muted))]">
        <img
          src={a.coverImage || "/assets/story-hero.jpg"}
          alt={a.title}
          className="h-56 w-full object-cover transition-transform duration-700 group-hover:scale-[1.04] md:h-60"
        />
      </div>

      <div className="px-6 pb-6 pt-5">
        <div className="flex items-center gap-3">
          <span className="inline-flex rounded-full bg-[hsl(var(--muted))] px-3 py-1 text-[11px] font-semibold text-[hsl(var(--ceylon-maroon))]">
            {a.tag}
          </span>

          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Clock className="h-3.5 w-3.5" />
            <span>{a.readMins} {t("stories.minRead")}</span>
          </div>
        </div>

        <h4 className="mt-4 font-display text-lg font-bold leading-snug text-[hsl(var(--foreground))] transition-colors group-hover:text-[hsl(var(--ceylon-maroon))] md:text-[19px]">
          {a.title}
        </h4>

        <p className="mt-3 text-sm leading-6 text-muted-foreground">{a.excerpt}</p>

        <div className="mt-6 h-px w-full bg-border" />

        <div className="mt-4 flex items-center gap-3">
          <div className="h-8 w-8 overflow-hidden rounded-full bg-[hsl(var(--muted))]">
            <img
              src={a.authorAvatar || "/assets/artisan-1.jpg"}
              alt={a.authorName || "Author"}
              className="h-full w-full object-cover"
            />
          </div>

          <div className="text-sm text-muted-foreground">
            {t("stories.by")} <span className="font-medium text-[hsl(var(--foreground))]}">{a.authorName || "Ceylon360 Team"}</span>
          </div>
        </div>
      </div>
    </Link>
  );
}