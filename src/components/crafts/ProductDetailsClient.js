"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Star, Heart, Truck, BadgeCheck, RotateCcw, MapPin } from "lucide-react";
import { useTranslation } from "@/hooks/useTranslation";

import Breadcrumbs from "@/components/crafts/Breadcrumbs";
import ProductGallery from "@/components/crafts/ProductGallery";
import QuantitySelector from "@/components/crafts/QuantitySelector";
import { useCart } from "@/state/cart/CartProvider";
import { useAuth } from "@/state/auth/AuthProvider";
import { toast } from "sonner";

const GOLD = "hsl(var(--ceylon-gold))";
const MAROON = "hsl(var(--ceylon-maroon))";

function formatPrice(n) {
  return Number(n || 0).toLocaleString("en-US");
}

function Stars({ value = 5 }) {
  const full = Math.round(value);
  return (
    <div className="flex items-center gap-1">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={[
            "h-4 w-4",
            i < full ? `fill-[${GOLD}] text-[${GOLD}]` : "text-border",
          ].join(" ")}
        />
      ))}
    </div>
  );
}

export default function ProductDetailsClient({ product }) {
  const { t } = useTranslation();
  const safe = useMemo(() => product, [product]);
  const { addItem } = useCart();
  const { dbUser } = useAuth();
  const [qty, setQty] = useState(1);
  const [liked, setLiked] = useState(false);
  const [loadingWishlist, setLoadingWishlist] = useState(false);

  useMemo(() => {
    if (dbUser && dbUser.wishlist && safe) {
      const isInWishlist = dbUser.wishlist.some(w => typeof w === 'object' ? w._id === safe.id : w === safe.id);
      setLiked(isInWishlist);
    }
  }, [dbUser, safe]);

  const toggleWishlist = async () => {
    if (!dbUser) {
      toast.error(t("product.wishlist.loginRequired"));
      return;
    }

    try {
      setLoadingWishlist(true);
      const res = await fetch("/api/customer/wishlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: dbUser._id, productId: safe.id })
      });

      const data = await res.json();
      if (res.ok) {
        setLiked(data.isLiked);
        toast.success(data.isLiked ? t("product.wishlist.added") : t("product.wishlist.removed"));
      } else {
        toast.error(data.error || t("product.wishlist.updateFailed"));
      }
    } catch (err) {
      toast.error(t("product.wishlist.error"));
    } finally {
      setLoadingWishlist(false);
    }
  };

  if (!safe) {
    return (
      <div className="max-w-6xl mx-auto px-4 py-16">
        <div className="rounded-3xl border border-border bg-card p-10 shadow-soft">
          <h1 className="font-display text-3xl md:text-4xl font-bold">
            {t("product.notFound")}
          </h1>
          <p className="mt-3 text-muted-foreground">
            {t("product.notFoundDesc")}
          </p>
          <Link
            href="/crafts"
            className="mt-6 inline-flex rounded-full px-5 py-2.5 text-sm font-semibold text-white"
            style={{ backgroundColor: MAROON }}
          >
            {t("product.backToCrafts")}
          </Link>
        </div>
      </div>
    );
  }

  const onAdd = () => {
    addItem({
      id: safe.id,
      name: safe.title,
      price: safe.price,
      image: safe.images?.[0],
      artisan: safe.artisan?.name,
      artisanId: safe.artisan?.id,
      qty,
    });
    toast.success(t("product.addedToCart"));
  };

  return (
    <div className="max-w-6xl mx-auto px-4 pb-20">
      <Breadcrumbs
        items={[
          { label: t("breadcrumbs.home"), href: "/" },
          { label: t("breadcrumbs.crafts"), href: "/crafts" },
          { label: safe.title, href: `/crafts/${safe.id}` },
        ]}
      />

      <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-6">
          <ProductGallery images={safe.images || []} title={safe.title} />
        </div>

        <div className="lg:col-span-6">
          <div
            className="inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold"
            style={{
              backgroundColor: "rgba(139,41,66,0.10)",
              color: MAROON,
            }}
          >
            {safe.category}
          </div>

          <h1 className="mt-4 font-display text-[34px] leading-tight md:text-[42px] font-bold text-[hsl(var(--foreground))]">
            {safe.title}
          </h1>

          <div className="mt-3 flex items-center gap-3 text-sm text-[hsl(var(--foreground))]">
            <Stars value={safe.rating} />
            <span className="font-semibold">{safe.rating}</span>
            <span className="text-muted-foreground">
              ({safe.reviews} <span className="hidden sm:inline">{t("product.reviews")}</span>)
            </span>
          </div>

          <div className="mt-6 font-display text-[30px] md:text-[36px] font-bold text-[hsl(var(--ceylon-maroon))]">
            {safe.currency} {formatPrice(safe.price)}
          </div>

          <p className="mt-5 max-w-xl text-[13px] leading-6 text-muted-foreground">
            {safe.description}
          </p>

          <div className="mt-6 rounded-2xl bg-[hsl(var(--muted))] px-5 py-4">
            <div className="flex items-center gap-4">
              <div className="h-11 w-11 rounded-full bg-[rgba(139,41,66,0.14)] flex items-center justify-center font-bold text-[hsl(var(--ceylon-maroon))]">
                {(safe.artisan?.name || "A")[0]}
              </div>

              <div className="flex-1">
                <div className="text-xs text-muted-foreground">{t("product.craftedBy")}</div>
                <div className="text-sm font-semibold text-[hsl(var(--foreground))]">
                  {safe.artisan?.name}
                </div>
                <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                  <MapPin className="h-3.5 w-3.5 text-[hsl(var(--ceylon-maroon))]" />
                  {safe.artisan?.location}
                </div>
              </div>

              <Link
                href={`/artisans/${safe.artisan?.id || ""}`}
                className="inline-flex items-center justify-center rounded-lg px-4 py-2 text-xs font-semibold border"
                style={{
                  borderColor: MAROON,
                  color: MAROON,
                }}
              >
                {t("product.viewArtisan")}
              </Link>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-1 sm:grid-cols-[110px_1fr_56px] gap-3 items-center">
            <QuantitySelector value={qty} onChange={setQty} />

            <button
              onClick={onAdd}
              className="h-12 rounded-xl font-semibold text-sm text-[hsl(var(--ceylon-brown))] shadow-soft"
              style={{ backgroundColor: GOLD }}
            >
              <span className="mr-2">🛒</span> {t("product.addToCart")}
            </button>

            <button
              type="button"
              onClick={toggleWishlist}
              disabled={loadingWishlist}
              className={`h-12 w-14 rounded-xl border flex items-center justify-center transition-colors ${loadingWishlist ? 'opacity-50 cursor-not-allowed' : 'hover:bg-[rgba(139,41,66,0.05)]'}`}
              style={{ borderColor: MAROON, color: MAROON }}
              aria-label={t("product.wishlist")}
            >
              <Heart className={liked ? "fill-current" : ""} />
            </button>
          </div>

          <div className="mt-6 h-px w-full bg-border" />

          <div className="mt-6 grid grid-cols-3 gap-4 text-center">
            <div className="flex flex-col items-center gap-2">
              <div className="h-10 w-10 rounded-2xl bg-[rgba(139,41,66,0.10)] flex items-center justify-center">
                <Truck className="h-5 w-5 text-[hsl(var(--ceylon-maroon))]" />
              </div>
              <div className="text-[10px] text-muted-foreground">
                {t("product.freeShipping")}
              </div>
            </div>

            <div className="flex flex-col items-center gap-2">
              <div className="h-10 w-10 rounded-2xl bg-[rgba(139,41,66,0.10)] flex items-center justify-center">
                <BadgeCheck className="h-5 w-5 text-[hsl(var(--ceylon-maroon))]" />
              </div>
              <div className="text-[10px] text-muted-foreground">
                {t("product.authenticity")}
              </div>
            </div>

            <div className="flex flex-col items-center gap-2">
              <div className="h-10 w-10 rounded-2xl bg-[rgba(139,41,66,0.10)] flex items-center justify-center">
                <RotateCcw className="h-5 w-5 text-[hsl(var(--ceylon-maroon))]" />
              </div>
              <div className="text-[10px] text-muted-foreground">
                {t("product.easyReturns")}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-14">
        <div className="h-px w-full bg-border" />

        <h2 className="mt-10 font-display text-2xl md:text-3xl font-bold text-[hsl(var(--foreground))]">
          {t("product.details")}
        </h2>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-10">
          <div>
            <div className="font-display font-semibold text-sm mb-4">
              {t("product.features")}
            </div>
            <ul className="space-y-3 text-xs text-muted-foreground">
              {(safe.details?.features || []).map((f) => (
                <li key={f} className="flex gap-3">
                  <span
                    className="mt-2 h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: MAROON }}
                  />
                  <span className="leading-6">{f}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <div className="font-display font-semibold text-sm mb-4">
              {t("product.materials")}
            </div>
            <p className="text-xs leading-7 text-muted-foreground">
              {safe.details?.materials || t("product.traditionalMaterials")}
            </p>
          </div>

          <div>
            <div className="font-display font-semibold text-sm mb-4">
              {t("product.careInstructions")}
            </div>
            <p className="text-xs leading-7 text-muted-foreground">
              {safe.details?.care || t("product.defaultCare")}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}