"use client";

import Link from "next/link";
import { ArrowRight, MapPin, Star } from "lucide-react";
import { useTranslation } from "@/hooks/useTranslation";

export default function ArtisanCard({ a }) {
  const { t } = useTranslation();

  return (
    <Link
      href={`/artisans/${a.id}`}
      className="group overflow-hidden rounded-2xl bg-white shadow-soft transition-all duration-300 hover:-translate-y-0.5 hover:shadow-elevated"
    >
      <div className="relative overflow-hidden rounded-2xl">
        <div className="aspect-[4/3] w-full overflow-hidden">
          <img
            src={a.image}
            alt={a.name}
            className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
          />
        </div>

        <div className="absolute left-4 top-4">
          <span className="inline-flex rounded-full bg-[hsl(var(--ceylon-gold))] px-3 py-1 text-[11px] font-semibold text-[hsl(var(--ceylon-brown))] shadow-soft">
            {a.years}
          </span>
        </div>

        <div className="absolute right-4 top-4">
          <span className="inline-flex rounded-full bg-white/90 px-3 py-1 text-[11px] font-semibold text-[hsl(var(--foreground))] shadow-soft">
            {a.badgeRight}
          </span>
        </div>
      </div>

      <div className="px-6 pb-6 pt-5">
        <div className="flex items-end justify-between gap-3">
          <div>
            <div className="font-display text-base font-bold text-[hsl(var(--foreground))]">
              {a.name}
            </div>
            <div className="mt-1 text-[11px] font-semibold text-[hsl(var(--ceylon-gold))]">
              {a.craft}
            </div>
          </div>

          <div className="flex items-center gap-1 text-xs text-[hsl(var(--foreground))]">
            <Star className="h-4 w-4 text-[hsl(var(--ceylon-gold))] fill-[hsl(var(--ceylon-gold))]" />
            <span className="font-semibold">{a.rating.toFixed(1)}</span>
            <span className="text-muted-foreground">({a.reviews})</span>
          </div>
        </div>

        <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
          <MapPin className="h-4 w-4 text-[hsl(var(--ceylon-maroon))]" />
          <span>{a.location}</span>
        </div>

        <p className="mt-4 text-xs leading-6 text-muted-foreground">{a.desc}</p>

        <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
          <span className="text-xs font-semibold text-[hsl(var(--ceylon-maroon))]">
            {t("artisans.card.viewProfile")}
          </span>

          <ArrowRight className="h-4 w-4 text-[hsl(var(--ceylon-maroon))] transition-transform duration-300 group-hover:translate-x-1" />
        </div>
      </div>
    </Link>
  );
}