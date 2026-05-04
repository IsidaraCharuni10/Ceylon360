"use client";

import { useEffect, useMemo, useState } from "react";
import { SlidersHorizontal, LayoutGrid, List, Search } from "lucide-react";
import { useCrafts } from "@/state/crafts/CraftsProvider";
import { useTranslation } from "@/hooks/useTranslation";

export default function CraftsFiltersBar() {
  const { t } = useTranslation();
  const {
    activeCategory,
    setActiveCategory,
    activeRegion,
    setActiveRegion,
    view,
    setView,
    setFiltersOpen,
  } = useCrafts();

  const [categoryOptions, setCategoryOptions] = useState([
    { key: "all", label: t("crafts.filters.allCrafts") },
  ]);

  useEffect(() => {
    let ignore = false;

    async function loadCategories() {
      try {
        const res = await fetch("/api/categories");
        if (!res.ok) throw new Error("Failed to load categories");

        const data = await res.json();
        if (!Array.isArray(data)) return;

        const dynamicCategories = data
          .filter((cat) => cat?.name)
          .map((cat) => ({
            key: cat.name.toLowerCase(),
            label: cat.name,
          }));

        if (!ignore) {
          setCategoryOptions([
            { key: "all", label: t("crafts.filters.allCrafts") },
            ...dynamicCategories,
          ]);
        }
      } catch (error) {
        console.error("CRAFT FILTER CATEGORIES ERROR:", error);
      }
    }

    loadCategories();
    return () => {
      ignore = true;
    };
  }, [t]);

  const regions = useMemo(
    () => [
      { key: "all", label: t("crafts.filters.allRegions") },
      { key: "matara", label: "Matara" },
      { key: "ambalangoda", label: "Ambalangoda" },
      { key: "kandy", label: "Kandy" },
      { key: "negombo", label: "Negombo" },
      { key: "colombo", label: "Colombo" },
      { key: "galle", label: "Galle" },
    ],
    [t]
  );

  return (
    <div className="border-b border-border">
      <div className="py-7">
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {categoryOptions.map((c) => {
              const active = c.key === activeCategory;
              return (
                <button
                  key={c.key}
                  type="button"
                  onClick={() => setActiveCategory(c.key)}
                  className={[
                    "h-8 rounded-full px-3 text-xs font-semibold transition-colors",
                    active
                      ? "bg-[hsl(var(--ceylon-maroon))] text-white"
                      : "bg-[hsl(var(--muted))] text-[hsl(var(--foreground))] hover:bg-[hsl(var(--muted))]/80",
                  ].join(" ")}
                >
                  {c.label}
                </button>
              );
            })}

            <div className="ml-auto hidden items-center gap-2 md:flex">
              <div className="relative">
                <select
                  value={activeRegion}
                  onChange={(e) => setActiveRegion(e.target.value)}
                  className="h-9 w-[150px] rounded-xl border border-border bg-[hsl(var(--background))] px-3 pr-9 text-xs font-semibold text-[hsl(var(--foreground))] outline-none"
                >
                  {regions.map((r) => (
                    <option key={r.key} value={r.key}>
                      {r.label}
                    </option>
                  ))}
                </select>
                <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                  ▾
                </span>
              </div>

              <button
                type="button"
                onClick={() => setView("grid")}
                className={[
                  "inline-flex h-9 w-9 items-center justify-center rounded-xl border border-border transition-colors",
                  view === "grid"
                    ? "bg-[hsl(var(--ceylon-maroon))] text-white"
                    : "bg-[hsl(var(--background))] text-muted-foreground hover:bg-[hsl(var(--muted))]",
                ].join(" ")}
                aria-label={t("crafts.filters.gridView")}
              >
                <LayoutGrid className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => setView("list")}
                className={[
                  "inline-flex h-9 w-9 items-center justify-center rounded-xl border border-border transition-colors",
                  view === "list"
                    ? "bg-[hsl(var(--ceylon-maroon))] text-white"
                    : "bg-[hsl(var(--background))] text-muted-foreground hover:bg-[hsl(var(--muted))]",
                ].join(" ")}
                aria-label={t("crafts.filters.listView")}
              >
                <List className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => setFiltersOpen(true)}
                className="inline-flex h-9 items-center gap-2 rounded-xl border border-[hsl(var(--ceylon-maroon))] bg-transparent px-4 text-xs font-semibold text-[hsl(var(--ceylon-maroon))] hover:bg-[hsl(var(--ceylon-maroon))] hover:text-white transition-colors"
              >
                <SlidersHorizontal className="h-4 w-4" />
                {t("crafts.filters.moreFilters")}
              </button>
            </div>
          </div>

          <div className="flex items-center gap-3 md:hidden">
            <div className="relative flex-1">
              <select
                value={activeRegion}
                onChange={(e) => setActiveRegion(e.target.value)}
                className="h-11 w-full rounded-xl border border-border bg-[hsl(var(--background))] px-4 pr-10 text-sm font-semibold text-[hsl(var(--foreground))] outline-none"
              >
                {regions.map((r) => (
                  <option key={r.key} value={r.key}>
                    {r.label}
                  </option>
                ))}
              </select>
              <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
                ▾
              </span>
            </div>

            <div className="h-8 w-px bg-border" />

            <button
              type="button"
              onClick={() => setFiltersOpen(true)}
              className="inline-flex h-11 items-center gap-2 rounded-xl border border-[hsl(var(--ceylon-maroon))] px-4 text-sm font-semibold text-[hsl(var(--ceylon-maroon))] hover:bg-[hsl(var(--ceylon-maroon))] hover:text-white transition-colors"
            >
              <SlidersHorizontal className="h-4 w-4" />
              {t("crafts.filters.moreFilters")}
            </button>
          </div>

          <MoreFiltersModal />
        </div>
      </div>
    </div>
  );
}

function MoreFiltersModal() {
  const { t } = useTranslation();
  const {
    filtersOpen,
    setFiltersOpen,
    search,
    setSearch,
    sort,
    setSort,
  } = useCrafts();

  if (!filtersOpen) return null;

  return (
    <div className="fixed inset-0 z-[60]">
      <div
        className="absolute inset-0 bg-black/40"
        onClick={() => setFiltersOpen(false)}
      />
      <div className="absolute left-1/2 top-1/2 w-[92%] max-w-lg -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-2xl bg-[hsl(var(--background))] shadow-elevated">
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div className="font-display text-lg font-bold text-[hsl(var(--foreground))]">
            {t("crafts.filters.filters")}
          </div>
          <button
            type="button"
            className="h-9 w-9 rounded-xl border border-border text-muted-foreground hover:bg-[hsl(var(--muted))]"
            onClick={() => setFiltersOpen(false)}
            aria-label={t("common.close")}
          >
            ✕
          </button>
        </div>

        <div className="p-5 space-y-5">
          <div>
            <div className="mb-2 text-xs font-semibold text-muted-foreground">
              {t("crafts.filters.search")}
            </div>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t("crafts.filters.searchPlaceholder")}
                className="h-11 w-full rounded-xl border border-border bg-[hsl(var(--background))] pl-10 pr-3 text-sm outline-none"
              />
            </div>
          </div>

          <div>
            <div className="mb-2 text-xs font-semibold text-muted-foreground">
              {t("crafts.filters.sort")}
            </div>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="h-11 w-full rounded-xl border border-border bg-[hsl(var(--background))] px-4 text-sm font-semibold outline-none"
            >
              <option value="featured">{t("crafts.filters.featured")}</option>
              <option value="rating">{t("crafts.filters.topRated")}</option>
              <option value="price-asc">{t("crafts.filters.priceLowToHigh")}</option>
              <option value="price-desc">{t("crafts.filters.priceHighToLow")}</option>
            </select>
          </div>

          <button
            type="button"
            onClick={() => setFiltersOpen(false)}
            className="h-11 w-full rounded-xl text-sm font-semibold text-[hsl(var(--ceylon-brown))]"
            style={{ backgroundImage: "var(--gradient-gold)" }}
          >
            {t("crafts.filters.apply")}
          </button>
        </div>
      </div>
    </div>
  );
}