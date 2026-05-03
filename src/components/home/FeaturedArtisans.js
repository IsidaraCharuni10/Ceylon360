// src/components/home/FeaturedArtisans.js
"use client";

import Link from "next/link";
import { ArrowRight, MapPin, Star } from "lucide-react";
import { useEffect, useState } from "react";
import { useTranslation } from "@/hooks/useTranslation";

export default function FeaturedArtisans() {
  const { t } = useTranslation();
  const [artisans, setArtisans] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchArtisans() {
      try {
        const res = await fetch("/api/artisans");
        const data = await res.json();
        
        const mapped = (data || []).slice(0, 3).map((u) => ({
          id: u._id,
          name: u.artisanProfile?.fullName || u.name,
          craft: u.artisanProfile?.craftType,
          location: `${u.artisanProfile?.city}, ${u.artisanProfile?.province}`,
          rating: 4.8,
          reviews: 0,
          years: t("home.featuredArtisans.experienced"),
          image: u.artisanProfile?.profilePhoto || "/assets/artisan-1.jpg",
          bio: u.artisanProfile?.story?.slice(0, 120) + "..." || t("home.featuredArtisans.defaultBio"),
        }));
        
        setArtisans(mapped);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }

    fetchArtisans();
  }, [t]);

  if (loading) {
    return <div className="py-16 text-center">{t("common.loading")}</div>;
  }

  return (
    <section className="relative overflow-hidden bg-[hsl(var(--background))] py-16 md:py-24">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            "radial-gradient(circle at 1px 1px, rgba(0,0,0,0.06) 1px, transparent 1px)",
          backgroundSize: "22px 22px",
        }}
      />

      <div className="relative container mx-auto px-4">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <div className="inline-flex items-center rounded-full bg-[hsl(var(--muted))] px-4 py-2">
              <span className="text-xs font-semibold tracking-wide text-[hsl(var(--ceylon-brown))]">
                {t("home.featuredArtisans.badge")}
              </span>
            </div>

            <h2 className="mt-6 font-display text-4xl font-bold leading-tight text-[hsl(var(--foreground))] md:text-5xl">
              {t("home.featuredArtisans.title1")}{" "}
              <span className="text-[hsl(var(--ceylon-gold))]}">{t("home.featuredArtisans.titleHighlight")}</span>
            </h2>

            <p className="mt-4 max-w-xl text-sm leading-6 text-muted-foreground md:text-base md:leading-7">
              {t("home.featuredArtisans.description")}
            </p>
          </div>

          <div className="md:mb-2">
            <Link
              href="/artisans"
              className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border-2 border-[hsl(var(--ceylon-maroon))] px-6 text-sm font-semibold text-[hsl(var(--ceylon-maroon))] transition-colors hover:bg-[hsl(var(--ceylon-maroon))] hover:text-white"
            >
              {t("home.featuredArtisans.viewAll")} <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {artisans.map((a) => (
            <Link
              key={a.id}
              href={`/artisans/${a.id}`}
              className="group overflow-hidden rounded-2xl bg-white shadow-soft transition-shadow duration-300 hover:shadow-elevated"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden">
                <img
                  src={a.image}
                  alt={a.name}
                  className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                />

                <div className="absolute left-4 top-4">
                  <span
                    className="inline-flex rounded-full px-3 py-1 text-xs font-semibold text-[hsl(var(--ceylon-brown))]"
                    style={{ backgroundImage: "var(--gradient-gold)" }}
                  >
                    {a.years}
                  </span>
                </div>
              </div>

              <div className="p-6">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="font-display text-xl font-bold text-[hsl(var(--foreground))]">
                    {a.name}
                  </h3>

                  <div className="flex items-center gap-2 text-sm">
                    <Star className="h-4 w-4 text-[hsl(var(--ceylon-gold))] fill-[hsl(var(--ceylon-gold))]" />
                    <span className="font-semibold text-[hsl(var(--foreground))]">
                      {a.rating}
                    </span>
                    <span className="text-muted-foreground">({a.reviews})</span>
                  </div>
                </div>

                <div className="mt-2 text-sm font-semibold text-[hsl(var(--ceylon-gold))]">
                  {a.craft}
                </div>

                <div className="mt-3 flex items-center gap-2 text-sm text-muted-foreground">
                  <MapPin className="h-4 w-4 text-[hsl(var(--ceylon-gold))]" />
                  {a.location}
                </div>

                <p className="mt-4 text-sm leading-6 text-muted-foreground">
                  {a.bio}
                </p>

                <div className="mt-6 flex items-center justify-between text-sm font-semibold text-[hsl(var(--ceylon-maroon))]">
                  <span>{t("home.featuredArtisans.viewProfile")}</span>
                  <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}