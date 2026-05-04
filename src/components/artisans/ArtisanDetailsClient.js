"use client";

import Link from "next/link";
import { useMemo, useState, useEffect } from "react";
import { ArrowLeft, MapPin, Star, Users, Clock, Package, Share2, Heart } from "lucide-react";
import { useTranslation } from "@/hooks/useTranslation";

import PanoramaViewer from "@/components/artisans/PanoramaViewer";
import { cn } from "@/lib/utils";

function moneyLKR(value) {
  return `Rs. ${Number(value || 0).toLocaleString("en-LK")}`;
}

export default function ArtisanDetailsClient({ artisan }) {
  const { t } = useTranslation();
  const a = useMemo(() => artisan, [artisan]);
  const [following, setFollowing] = useState(false);
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchProducts() {
      try {
        const res = await fetch(`/api/public/products?artisanId=${a.id}`);
        const data = await res.json();
        
        const formatted = data.map(p => ({
          id: p._id,
          name: p.name,
          price: p.price,
          image: p.images?.[0] || "/assets/placeholder.jpg",
        }));
        
        setFeaturedProducts(formatted.length > 0 ? formatted : a.featuredProducts || []);
      } catch (err) {
        console.error("Failed to fetch products:", err);
        setFeaturedProducts(a.featuredProducts || []);
      } finally {
        setLoading(false);
      }
    }

    if (a.id) {
      fetchProducts();
    } else {
      setFeaturedProducts(a.featuredProducts || []);
      setLoading(false);
    }
  }, [a.id, a.featuredProducts]);

  return (
    <div className="min-h-screen bg-[hsl(var(--background))]">
      <div className="mx-auto w-full max-w-6xl px-4 pt-6 pb-16">
        <Link
          href="/artisans"
          className="inline-flex items-center gap-2 text-xs font-semibold text-muted-foreground hover:text-[hsl(var(--ceylon-maroon))] transition"
        >
          <ArrowLeft className="h-4 w-4" />
          {t("artisans.details.backToArtisans")}
        </Link>

        <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <aside className="lg:col-span-4">
            <div className="rounded-3xl bg-white shadow-soft overflow-hidden">
              <div className="relative">
                <div className="aspect-[4/3] w-full overflow-hidden">
                  <img 
                    src={a.coverImage || "/assets/artisan-1.jpg"} 
                    alt={a.name} 
                    className="h-full w-full object-cover"
                    onError={(e) => {
                      e.target.src = "/assets/artisan-1.jpg";
                    }}
                  />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent" />
                <div className="absolute bottom-4 left-5 right-5">
                  <div className="font-display text-2xl font-bold text-white">{a.name}</div>
                  <div className="mt-1 text-xs font-semibold text-[hsl(var(--ceylon-gold))]">
                    {a.craft || t("artisans.details.artisan")}
                  </div>
                </div>
              </div>

              <div className="px-5 py-5">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <Star className="h-4 w-4 text-[hsl(var(--ceylon-gold))] fill-[hsl(var(--ceylon-gold))]" />
                    <span className="font-semibold text-[hsl(var(--foreground))]}">{a.rating || 4.8}</span>
                    <span className="text-muted-foreground">
                      ({a.reviews || 0} <span className="hidden sm:inline">{t("artisans.details.reviews")}</span>)
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Users className="h-4 w-4" />
                    <span>{a.followers || 0} {t("artisans.details.followers")}</span>
                  </div>
                </div>

                <div className="mt-4 space-y-3 text-xs text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-[hsl(var(--ceylon-maroon))]" />
                    <span>{a.location || t("artisans.details.sriLanka")}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-[hsl(var(--ceylon-maroon))]" />
                    <span>{a.experience || t("artisans.details.experienced")}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <Package className="h-4 w-4 text-[hsl(var(--ceylon-maroon))]" />
                    <span>{a.productsAvailable || featuredProducts.length} {t("artisans.details.productsAvailable")}</span>
                  </div>
                </div>

                <div className="mt-5 h-px w-full bg-border" />

                <div className="mt-4 grid grid-cols-1 gap-3">
                  <button
                    type="button"
                    className="h-11 rounded-xl text-sm font-semibold text-white shadow-soft transition active:scale-[0.99]"
                    style={{ backgroundImage: "linear-gradient(90deg, hsl(var(--ceylon-maroon)), #6b3b2a)" }}
                  >
                    {t("artisans.details.contactArtisan")}
                  </button>

                  <div className="grid grid-cols-[1fr_56px] gap-3">
                    <button
                      type="button"
                      onClick={() => setFollowing((v) => !v)}
                      className={cn(
                        "h-11 rounded-xl border text-sm font-semibold transition active:scale-[0.99]",
                        following
                          ? "bg-[hsl(var(--ceylon-maroon))] text-white border-[hsl(var(--ceylon-maroon))]"
                          : "bg-[hsl(var(--background))] text-[hsl(var(--ceylon-maroon))] border-[hsl(var(--ceylon-maroon))]"
                      )}
                    >
                      <span className="inline-flex items-center justify-center gap-2">
                        <Heart className={cn("h-4 w-4", following && "fill-current")} />
                        {following ? t("artisans.details.following") : t("artisans.details.follow")}
                      </span>
                    </button>

                    <button
                      type="button"
                      className="h-11 rounded-xl border border-[hsl(var(--ceylon-maroon))] text-[hsl(var(--ceylon-maroon))] inline-flex items-center justify-center transition hover:bg-[hsl(var(--ceylon-maroon))] hover:text-white active:scale-[0.99]"
                      aria-label={t("artisans.details.share")}
                    >
                      <Share2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </aside>

          <section className="lg:col-span-8">
            <div className="font-display text-2xl font-bold text-[hsl(var(--foreground))]">
              <span className="text-[hsl(var(--ceylon-gold))]">360°</span> {t("artisans.details.virtualTour")}
            </div>

            <div className="mt-4">
              <PanoramaViewer 
                title={a.panoramaTitle || t("artisans.details.workshopTour")} 
                src={a.panoramaImage || "/assets/shop-panorama-1.jpg"} 
              />
            </div>

            <div className="mt-6 rounded-3xl bg-white shadow-soft px-7 py-6">
              <div className="font-display text-lg font-bold text-[hsl(var(--foreground))]">
                {t("artisans.details.myStory")}
              </div>
              <p className="mt-3 text-xs leading-6 text-muted-foreground">
                {a.story || t("artisans.details.defaultStory")}
              </p>

              <div className="mt-6">
                <div className="text-sm font-semibold text-[hsl(var(--foreground))]}">{t("artisans.details.specialties")}</div>
                <div className="mt-3 flex flex-wrap gap-2">
                  {(a.specialties?.length > 0 ? a.specialties : [t("artisans.details.handicraft"), t("artisans.details.traditionalArt")]).map((s) => (
                    <span
                      key={s}
                      className="inline-flex items-center rounded-full bg-[hsl(var(--muted))] px-3 py-1 text-[10px] font-semibold text-[hsl(var(--ceylon-brown))]"
                    >
                      {s}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-6">
                <div className="text-sm font-semibold text-[hsl(var(--foreground))]}">{t("artisans.details.achievements")}</div>
                <ul className="mt-3 space-y-2 text-xs text-muted-foreground">
                  {(a.achievements?.length > 0 ? a.achievements : [t("artisans.details.skilledArtisan"), t("artisans.details.traditionalCraftsperson")]).map((x, index) => (
                    <li
                      key={`${x}-${index}`} 
                      className="flex items-start gap-3"
                    >
                      <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[hsl(var(--ceylon-gold))]" />
                      <span className="leading-6">{x}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-10">
              <div className="flex items-center justify-between">
                <div className="font-display text-lg font-bold text-[hsl(var(--foreground))]">
                  {t("artisans.details.featuredProducts")}
                </div>

                <Link
                  href="/crafts"
                  className="text-xs font-semibold text-[hsl(var(--ceylon-maroon))] hover:underline underline-offset-4"
                >
                  {t("artisans.details.viewAllProducts")} →
                </Link>
              </div>

              {loading ? (
                <div className="mt-4 text-center py-8">{t("common.loading")}</div>
              ) : (
                <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
                  {featuredProducts.slice(0, 4).map((p) => (
                    <Link
                      key={p.id}
                      href={`/crafts/${p.id}`}
                      className="group overflow-hidden rounded-2xl bg-white shadow-soft transition hover:shadow-elevated"
                    >
                      <div className="aspect-[4/3] w-full overflow-hidden">
                        <img
                          src={p.image || "/assets/placeholder.jpg"}
                          alt={p.name}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                          onError={(e) => {
                            e.target.src = "/assets/placeholder.jpg";
                          }}
                        />
                      </div>

                      <div className="px-3 py-3">
                        <div className="text-[11px] font-semibold text-[hsl(var(--foreground))] leading-snug line-clamp-2">
                          {p.name || t("artisans.details.handcraftedItem")}
                        </div>
                        <div className="mt-1 text-[11px] font-bold text-[hsl(var(--ceylon-maroon))]">
                          {moneyLKR(p.price || 0)}
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}