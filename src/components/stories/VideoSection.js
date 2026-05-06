"use client";

import { Play } from "lucide-react";
import Link from "next/link";
import { useTranslation } from "@/hooks/useTranslation";

export default function VideoSection({ videos = [] }) {
  const { t } = useTranslation();

  if (!videos.length) return null;

  return (
    <section className="bg-[hsl(var(--muted))] py-16">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between">
          <h3 className="font-display text-2xl font-bold">
            {t("stories.videos.title")}{" "}
            <span className="text-[hsl(var(--ceylon-maroon))]}">{t("stories.videos.highlight")}</span>
          </h3>

          <Link
            href="/stories/videos?page=1"
            className="border border-[hsl(var(--ceylon-maroon))] text-[hsl(var(--ceylon-maroon))] px-5 py-2 rounded-full text-sm font-semibold hover:bg-[hsl(var(--ceylon-maroon))] hover:text-white transition"
          >
            {t("stories.videos.viewAll")} →
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
          {videos.map((v) => (
            <div key={v._id || v.slug || v.title} className="relative rounded-2xl overflow-hidden group cursor-pointer shadow-soft">
              <img
                src={v.coverImage}
                alt={v.title}
                className="w-full h-56 object-cover group-hover:scale-105 transition-transform duration-500"
              />

              <div className="absolute inset-0 bg-black/30 group-hover:bg-black/40 transition" />

              <div className="absolute inset-0 flex items-center justify-center">
                <div className="bg-[hsl(var(--ceylon-gold))] rounded-full p-4 group-hover:scale-110 transition">
                  <Play className="text-[hsl(var(--ceylon-brown))]" />
                </div>
              </div>

              <div className="absolute bottom-3 left-4 text-white text-sm font-semibold">
                {v.title}
              </div>

              <div className="absolute bottom-3 right-4 text-xs text-white/80">
                {v.duration || "--:--"}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}