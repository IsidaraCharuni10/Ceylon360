"use client";

import { useEffect, useRef, useState } from "react";
import { ZoomIn, ZoomOut, RotateCcw, Maximize2 } from "lucide-react";
import { cn } from "@/lib/utils";

const PANNELLUM_CSS_ID = "pannellum-css";
const PANNELLUM_JS_ID = "pannellum-js";
const PANNELLUM_CSS_URL =
  "https://cdn.jsdelivr.net/npm/pannellum@2.5.6/build/pannellum.css";
const PANNELLUM_JS_URL =
  "https://cdn.jsdelivr.net/npm/pannellum@2.5.6/build/pannellum.js";

function ensurePannellumAssets(onReady) {
  if (typeof window === "undefined") return;

  // CSS
  if (!document.getElementById(PANNELLUM_CSS_ID)) {
    const link = document.createElement("link");
    link.id = PANNELLUM_CSS_ID;
    link.rel = "stylesheet";
    link.href = PANNELLUM_CSS_URL;
    document.head.appendChild(link);
  }

  // JS
  if (window.pannellum) {
    onReady?.();
    return;
  }

  // If script already injected, wait for it
  const existing = document.getElementById(PANNELLUM_JS_ID);
  if (existing) {
    const interval = setInterval(() => {
      if (window.pannellum) {
        clearInterval(interval);
        onReady?.();
      }
    }, 50);
    return;
  }

  const script = document.createElement("script");
  script.id = PANNELLUM_JS_ID;
  script.src = PANNELLUM_JS_URL;
  script.async = true;
  script.onload = () => onReady?.();
  document.body.appendChild(script);
}

export default function PanoramaViewer({ src, title }) {
  const containerRef = useRef(null); // fullscreen target + wrapper
  const panoRef = useRef(null); // pannellum mount node
  const viewerRef = useRef(null);

  const [isFullscreen, setIsFullscreen] = useState(false);

  // init / destroy viewer on src change
  useEffect(() => {
    let cancelled = false;

    const init = () => {
      if (cancelled) return;
      if (!panoRef.current || !window.pannellum) return;

      // destroy old viewer
      if (viewerRef.current?.destroy) {
        try {
          viewerRef.current.destroy();
        } catch {}
      }
      viewerRef.current = null;

      // clear mount node (important when re-init)
      panoRef.current.innerHTML = "";

      viewerRef.current = window.pannellum.viewer(panoRef.current, {
        type: "equirectangular",
        panorama: src,
        autoLoad: true,
        autoRotate: -2,
        compass: false,
        showZoomCtrl: false,
        showFullscreenCtrl: false,
        mouseZoom: true,
        keyboardZoom: true,
        draggable: true,
        orientationOnByDefault: false,
        hfov: 100,
        minHfov: 50,
        maxHfov: 120,
        pitch: 0,
        yaw: 0,
        hotSpotDebug: false,
      });
    };

    ensurePannellumAssets(init);

    return () => {
      cancelled = true;
      if (viewerRef.current?.destroy) {
        try {
          viewerRef.current.destroy();
        } catch {}
      }
      viewerRef.current = null;
    };
  }, [src]);

  // fullscreen sync
  useEffect(() => {
    const onFs = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", onFs);
    return () => document.removeEventListener("fullscreenchange", onFs);
  }, []);

  const zoomIn = () => {
    const v = viewerRef.current;
    if (!v?.getHfov || !v?.setHfov) return;
    const hfov = v.getHfov();
    v.setHfov(Math.max(50, hfov - 10));
  };

  const zoomOut = () => {
    const v = viewerRef.current;
    if (!v?.getHfov || !v?.setHfov) return;
    const hfov = v.getHfov();
    v.setHfov(Math.min(120, hfov + 10));
  };

  const reset = () => {
    const v = viewerRef.current;
    if (!v) return;
    try {
      v.setYaw?.(0);
      v.setPitch?.(0);
      v.setHfov?.(100);
    } catch {}
  };

  const fullscreen = async () => {
    const el = containerRef.current;
    if (!el) return;

    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen?.();
      } else {
        await el.requestFullscreen?.();
      }
    } catch {}
  };

  return (
    <div className="rounded-3xl bg-white shadow-soft p-0">
      <div
        ref={containerRef}
        className={cn(
          "relative overflow-hidden rounded-3xl bg-black select-none",
          "h-[320px] sm:h-[360px] md:h-[400px]"
        )}
        role="application"
        aria-label="360 panorama viewer"
      >
        {/* ✅ keep your header UI exactly */}
        <div className="absolute left-5 top-4 z-10 flex items-center gap-2 text-[11px] font-semibold text-white/90">
          <span className="h-2 w-2 rounded-full bg-[hsl(var(--ceylon-gold))]" />
          {title}
        </div>

        <div className="absolute right-5 top-4 z-10 text-[10px] text-white/60">
          Drag to look around • Scroll to zoom
        </div>

        {/* ✅ Pannellum mount (fills same space as your old <img>) */}
        <div
          ref={panoRef}
          className="absolute inset-0"
          style={{
            // keep your “slight dim” feel similar to the old img opacity
            opacity: 0.92,
          }}
        />

        {/* ✅ keep your controls UI exactly */}
        <div className="absolute bottom-5 left-1/2 z-10 -translate-x-1/2">
          <div className="rounded-full bg-white/95 shadow-soft px-3 py-2 flex items-center gap-2">
            <button
              type="button"
              onClick={zoomIn}
              className="h-9 w-9 rounded-full inline-flex items-center justify-center text-[hsl(var(--ceylon-maroon))] hover:bg-[hsl(var(--muted))] transition"
              aria-label="Zoom in"
            >
              <ZoomIn className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={zoomOut}
              className="h-9 w-9 rounded-full inline-flex items-center justify-center text-[hsl(var(--ceylon-maroon))] hover:bg-[hsl(var(--muted))] transition"
              aria-label="Zoom out"
            >
              <ZoomOut className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={reset}
              className="h-9 w-9 rounded-full inline-flex items-center justify-center text-[hsl(var(--ceylon-maroon))] hover:bg-[hsl(var(--muted))] transition"
              aria-label="Reset view"
            >
              <RotateCcw className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={fullscreen}
              className="h-9 w-9 rounded-full inline-flex items-center justify-center text-[hsl(var(--ceylon-maroon))] hover:bg-[hsl(var(--muted))] transition"
              aria-label={isFullscreen ? "Exit fullscreen" : "Fullscreen"}
            >
              <Maximize2 className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* ✅ keep your gradient overlay exactly */}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/30 via-transparent to-black/25" />
      </div>
    </div>
  );
}
