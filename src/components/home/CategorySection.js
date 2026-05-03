// src/components/home/CategorySection.js
"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useTranslation } from "@/hooks/useTranslation";
import { useEffect, useState } from "react";

export default function CategorySection() {
  const { t } = useTranslation();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadCategories() {
      try {
        const res = await fetch("/api/categories");
        const data = await res.json();
        setCategories(data || []);
      } catch (error) {
        console.error("Failed to load categories:", error);
      } finally {
        setLoading(false);
      }
    }
    loadCategories();
  }, []);

  if (loading) {
    return <div className="py-16 text-center">{t("common.loading")}</div>;
  }

  return (
    <section className="bg-gradient-cultural py-16 md:py-24">
      <div className="container mx-auto px-4">
        <div className="mx-auto max-w-3xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full bg-[hsl(var(--muted))] px-4 py-2">
            <span className="h-2 w-2 rounded-full bg-[hsl(var(--ceylon-maroon))]" />
            <span className="text-xs font-semibold tracking-wide text-[hsl(var(--ceylon-maroon))]">
              {t("home.categories.badge")}
            </span>
          </div>

          <h2 className="mt-6 font-display text-4xl font-bold leading-tight text-[hsl(var(--foreground))] md:text-5xl">
            {t("home.categories.title1")}{" "}
            <span className="text-[hsl(var(--ceylon-maroon))]}">{t("home.categories.titleHighlight")}</span>{" "}
            {t("home.categories.title2")}
          </h2>

          <p className="mx-auto mt-4 max-w-xl text-sm leading-6 text-muted-foreground md:text-base md:leading-7">
            {t("home.categories.description")}
          </p>
        </div>

        <div className="mx-auto mt-12 grid max-w-[380px] grid-cols-1 gap-6 md:max-w-[420px] lg:max-w-none lg:grid-cols-3">
          {categories.length > 0 ? (
            categories.slice(0, 3).map((cat) => (
              <Link
                key={cat._id?.toString() || cat.slug || cat.name}
                href="/crafts"
                className="group relative overflow-hidden rounded-2xl shadow-soft transition-all duration-300 hover:shadow-elevated"
              >
                <div className="relative aspect-[4/3] w-full">
                  <img
                    src={cat.icon || "/assets/hero-crafts.jpg"}
                    alt={cat.name}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                  />

                  <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_0%,transparent_45%,rgba(0,0,0,0.35)_70%,rgba(0,0,0,0.65)_100%)]" />

                  <div className="absolute inset-x-0 bottom-0 p-6">
                    <div className="text-xs font-semibold text-white/80">
                      {cat.usageCount > 0 
                        ? `${cat.usageCount} ${t("home.categories.items")}` 
                        : t("home.categories.newCategory")}
                    </div>

                    <div className="mt-2 font-display text-2xl font-bold text-white">
                      {cat.name}
                    </div>

                    <p className="mt-1 text-sm leading-5 text-white/80">
                      {cat.description || t("home.categories.defaultDescription")}
                    </p>

                    <div className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-[hsl(var(--ceylon-gold))] opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                      {t("home.categories.exploreCollection")} <ArrowRight className="h-4 w-4" />
                    </div>
                  </div>
                </div>
              </Link>
            ))
          ) : (
            <div className="lg:col-span-3 rounded-2xl border border-[#e7e2dc] bg-white/70 p-8 text-center text-sm text-[#7a6f66]">
              {t("home.categories.noCategories")}
            </div>
          )}
        </div>

        <div className="mt-12 flex justify-center">
          <Link
            href="/crafts"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[hsl(var(--ceylon-maroon))] hover:text-[hsl(var(--ceylon-gold))] transition-colors"
          >
            {t("home.categories.viewAll")} <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}