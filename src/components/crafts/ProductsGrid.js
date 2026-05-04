"use client";

import Link from "next/link";
import { Eye, ShoppingBag, Star } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useCrafts } from "@/state/crafts/CraftsProvider";
import { useCart } from "@/state/cart/CartProvider";
import { useTranslation } from "@/hooks/useTranslation";

function moneyLKR(value) {
  return `Rs. ${Number(value || 0).toLocaleString("en-LK")}`;
}

export default function ProductsGrid() {
  const { t } = useTranslation();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const {
    activeCategory,
    search,
    sort,
    view,
    PAGE_SIZE,
    visibleCount,
    setVisibleCount,
  } = useCrafts();

  const { addItem } = useCart();

  useEffect(() => {
    async function fetchProducts() {
      try {
        setLoading(true);
        setError(false);

        const res = await fetch("/api/public/products");

        if (!res.ok) throw new Error("Failed");

        const data = await res.json();
        setProducts(data);
        setVisibleCount(PAGE_SIZE);
      } catch (err) {
        console.error(err);
        setError(true);
      } finally {
        setLoading(false);
      }
    }

    fetchProducts();
  }, [PAGE_SIZE, setVisibleCount]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    let list = [...products];

    if (activeCategory !== "all") {
      list = list.filter(
        (p) => p.category?.toLowerCase() === activeCategory
      );
    }

    if (q) {
      list = list.filter(
        (p) =>
          p.name?.toLowerCase().includes(q) ||
          p.artisan?.name?.toLowerCase().includes(q)
      );
    }

    if (sort === "price-asc")
      list.sort((a, b) => a.price - b.price);

    if (sort === "price-desc")
      list.sort((a, b) => b.price - a.price);

    return list;
  }, [products, activeCategory, search, sort]);

  const visible = filtered.slice(0, visibleCount);
  const canLoadMore = visibleCount < filtered.length;

  function loadMore() {
    setVisibleCount((c) =>
      Math.min(c + PAGE_SIZE, filtered.length)
    );
  }

  if (loading) {
    return (
      <div className="py-20 text-center text-muted-foreground">
        {t("common.loading")}
      </div>
    );
  }

  if (error) {
    return (
      <div className="py-20 text-center text-red-500">
        {t("crafts.products.error")}
      </div>
    );
  }

  if (!filtered.length) {
    return (
      <div className="py-20 text-center text-muted-foreground">
        {t("crafts.products.noProducts")}
      </div>
    );
  }

  return (
    <div className="pb-16">
      <div className="pt-6 text-xs text-muted-foreground">
        {t("crafts.products.showing")} {filtered.length} {t("crafts.products.products")}
      </div>

      {view === "grid" ? (
        <div className="mt-5 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {visible.map((p) => (
            <div
              key={p._id}
              className="group rounded-2xl overflow-hidden bg-white shadow-soft hover:shadow-elevated transition-shadow"
            >
              <div className="relative aspect-square w-full overflow-hidden">
                <img
                  src={p.images?.[0] || "/assets/placeholder.jpg"}
                  alt={p.name}
                  className="h-full w-full object-cover"
                />

                <div className="absolute left-4 right-4 bottom-4 space-y-2">
                  <Link
                    href={`/crafts/${p._id}`}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[hsl(var(--ceylon-maroon))] py-2 text-xs font-semibold text-white"
                  >
                    <Eye className="h-4 w-4" />
                    {t("crafts.products.viewDetails")}
                  </Link>

                  <button
                    onClick={() =>
                      addItem({
                        id: p._id,
                        name: p.name,
                        price: p.price,
                        image: p.images?.[0],
                        artisan: p.artisan?.name,
                        artisanId: p.artisan?._id,
                      })
                    }
                    className="inline-flex w-full items-center justify-center gap-2 rounded-full py-2 text-xs font-semibold text-[hsl(var(--ceylon-brown))]"
                    style={{ backgroundImage: "var(--gradient-gold)" }}
                  >
                    <ShoppingBag className="h-4 w-4" />
                    {t("crafts.products.addToCart")}
                  </button>
                </div>
              </div>

              <div className="px-5 pb-5 pt-4">
                <div className="font-display text-base font-bold">
                  {p.name}
                </div>

                <div className="mt-1 text-xs text-muted-foreground">
                  {t("products.by")} {p.artisan?.name}
                </div>

                <div className="mt-4 font-display text-lg font-bold text-[hsl(var(--ceylon-maroon))]">
                  {moneyLKR(p.price)}
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="mt-5 space-y-4">
          {visible.map((p) => (
            <div
              key={p._id}
              className="flex gap-4 rounded-2xl bg-white p-4 shadow-soft"
            >
              <div className="h-28 w-28 overflow-hidden rounded-2xl">
                <img
                  src={p.images?.[0] || "/assets/placeholder.jpg"}
                  alt={p.name}
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="flex-1">
                <div className="font-display text-base font-bold">
                  {p.name}
                </div>

                <div className="mt-1 text-xs text-muted-foreground">
                  {t("products.by")} {p.artisan?.name}
                </div>

                <div className="mt-3 font-display text-lg font-bold text-[hsl(var(--ceylon-maroon))]">
                  {moneyLKR(p.price)}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {canLoadMore && (
        <div className="mt-10 flex justify-center">
          <button
            onClick={loadMore}
            className="h-10 rounded-xl border px-6 text-xs font-semibold border-[hsl(var(--ceylon-maroon))] text-[hsl(var(--ceylon-maroon))]"
          >
            {t("crafts.products.loadMore")}
          </button>
        </div>
      )}
    </div>
  );
}