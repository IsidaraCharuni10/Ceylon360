"use client";

import { useMemo, useEffect, useState } from "react";
import ArtisanCard from "@/components/artisans/ArtisanCard";
import { useArtisans } from "@/state/artisans/ArtisansProvider";
import { useTranslation } from "@/hooks/useTranslation";

export default function ArtisansGrid() {
  const { PAGE_SIZE, search, visibleCount, setVisibleCount } = useArtisans();
  const { t } = useTranslation();

  const [artisans, setArtisans] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchArtisans() {
      try {
        const res = await fetch("/api/artisans");
        const data = await res.json();
        setArtisans(data || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }

    fetchArtisans();
  }, []);

  const mapped = useMemo(() => {
    return artisans.map((u) => ({
      id: u._id,
      name: u.artisanProfile?.fullName || u.name,
      craft: u.artisanProfile?.craftType,
      location: `${u.artisanProfile?.city}, ${u.artisanProfile?.province}`,
      rating: 4.8,
      reviews: 0,
      years: t("artisans.card.experienced"),
      badgeRight: t("artisans.card.verified"),
      image: u.artisanProfile?.profilePhoto || "/assets/artisan-1.jpg",
      desc: u.artisanProfile?.story?.slice(0, 140) + "..." || t("artisans.card.defaultDesc"),
    }));
  }, [artisans, t]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return mapped;

    return mapped.filter((a) => {
      const hay = `${a.name} ${a.craft} ${a.location}`.toLowerCase();
      return hay.includes(q);
    });
  }, [mapped, search]);

  const visible = useMemo(
    () => filtered.slice(0, visibleCount),
    [filtered, visibleCount]
  );

  const canLoadMore = visibleCount < filtered.length;

  const loadMore = () => {
    setVisibleCount((c) => Math.min(c + PAGE_SIZE, filtered.length));
  };

  if (loading) {
    return (
      <section className="py-20 text-center">
        {t("common.loading")}
      </section>
    );
  }

  return (
    <section className="bg-[hsl(var(--background))]">
      <div className="mx-auto w-full max-w-6xl px-4 py-12 md:py-14">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {visible.map((a) => (
            <ArtisanCard key={a.id} a={a} />
          ))}
        </div>

        <div className="mt-10 flex justify-center">
          <button
            type="button"
            onClick={loadMore}
            disabled={!canLoadMore}
            className={[
              "h-11 rounded-xl border px-7 text-sm font-semibold transition-colors",
              canLoadMore
                ? "border-[hsl(var(--ceylon-maroon))] text-[hsl(var(--ceylon-maroon))] hover:bg-[hsl(var(--ceylon-maroon))] hover:text-white"
                : "border-border text-muted-foreground opacity-60 cursor-not-allowed",
            ].join(" ")}
          >
            {t("artisans.grid.loadMore")}
          </button>
        </div>
      </div>
    </section>
  );
}