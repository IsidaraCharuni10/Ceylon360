"use client";

import { useMemo, useState } from "react";

const MAROON = "hsl(var(--ceylon-maroon))";

export default function ProductGallery({ images = [], title = "" }) {
  const safeImages = useMemo(() => {
    const arr = Array.isArray(images) ? images : [];
    return arr.length ? arr : ["/placeholder.svg"];
  }, [images]);

  const [active, setActive] = useState(0);

  return (
    <div>
      {/* Main image frame exactly like screenshot */}
      <div className="rounded-3xl bg-[hsl(var(--muted))] p-4 shadow-soft">
        <div className="overflow-hidden rounded-2xl bg-[hsl(var(--background))]">
          <img
            src={safeImages[active]}
            alt={title}
            className="w-full aspect-[4/3] md:aspect-[4/3] object-cover"
          />
        </div>
      </div>

      {/* Thumbnails row */}
      <div className="mt-4 grid grid-cols-3 gap-4">
        {safeImages.slice(0, 3).map((src, idx) => {
          const isActive = idx === active;

          return (
            <button
              key={src + idx}
              type="button"
              onClick={() => setActive(idx)}
              className={[
                "rounded-2xl bg-[hsl(var(--muted))] p-2 shadow-soft transition",
                isActive
                  ? "ring-2"
                  : "hover:ring-2 hover:ring-opacity-40",
              ].join(" ")}
              style={{
                ringColor: MAROON,
              }}
              aria-label={`Thumbnail ${idx + 1}`}
            >
              <div className="overflow-hidden rounded-xl bg-[hsl(var(--background))]">
                <img
                  src={src}
                  alt={`${title} thumbnail ${idx + 1}`}
                  className={[
                    "w-full aspect-[4/3] object-cover transition-opacity",
                    isActive ? "opacity-100" : "opacity-55 hover:opacity-85",
                  ].join(" ")}
                />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
