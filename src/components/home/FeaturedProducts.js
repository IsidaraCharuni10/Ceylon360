"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Heart, ShoppingCart, Star } from "lucide-react";
import { useCart } from "@/state/cart/CartProvider";
import { useTranslation } from "@/hooks/useTranslation";

export default function FeaturedProducts() {
  const { t } = useTranslation();
  const [products, setProducts] = useState([]);
  const { addItem, openCart } = useCart();

  useEffect(() => {
    async function fetchProducts() {
      try {
        const res = await fetch("/api/public/products");
        const data = await res.json();
        setProducts(data.slice(0, 4));
      } catch (err) {
        console.error(err);
      }
    }

    fetchProducts();
  }, []);

  return (
    <section className="bg-[hsl(var(--background))] py-16 md:py-24">
      <div className="container mx-auto px-4">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="mt-5 font-display text-4xl font-bold">
              {t("home.featuredProducts.title")}
            </h2>
          </div>

          <Link
            href="/crafts"
            className="inline-flex h-12 items-center justify-center gap-2 rounded-xl border-2 border-[hsl(var(--ceylon-maroon))] px-6 text-sm font-semibold"
          >
            {t("home.featuredProducts.viewAll")} <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {products.map((p) => (
            <div
              key={p._id}
              className="group overflow-hidden rounded-2xl bg-white shadow-soft"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden">
                <img
                  src={p.images?.[0] || "/assets/placeholder.jpg"}
                  alt={p.name}
                  className="h-full w-full object-cover"
                />

                <div className="absolute bottom-0 left-0 right-0 p-4">
                  <button
                    type="button"
                    onClick={() => {
                      addItem({
                        id: p._id,
                        name: p.name,
                        artisan: p.artisan?.name,
                        artisanId: p.artisan?._id,
                        price: p.price,
                        image: p.images?.[0],
                        qty: 1,
                      });
                      openCart();
                    }}
                    className="flex h-11 w-full items-center justify-center gap-3 rounded-xl text-sm font-semibold"
                    style={{ backgroundImage: "var(--gradient-gold)" }}
                  >
                    <ShoppingCart className="h-4 w-4" />
                    {t("home.featuredProducts.addToCart")}
                  </button>
                </div>
              </div>

              <div className="p-6">
                <div className="flex items-center gap-2 text-sm">
                  <Star className="h-4 w-4 text-[hsl(var(--ceylon-gold))] fill-[hsl(var(--ceylon-gold))]" />
                  <span>{(p.rating ?? 5).toFixed(1)}</span>
                </div>

                <Link href={`/crafts/${p._id}`}>
                  <h3 className="mt-3 font-display text-xl font-bold">
                    {p.name}
                  </h3>
                </Link>

                <div className="mt-2 text-sm text-muted-foreground">
                  {t("home.featuredProducts.by")} {p.artisan?.name}
                </div>

                <div className="mt-4 font-display text-xl font-bold text-[hsl(var(--ceylon-maroon))]">
                  Rs. {Number(p.price).toLocaleString("en-LK")}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}