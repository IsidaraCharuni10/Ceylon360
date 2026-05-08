"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import {
  Search,
  Package,
  CheckCircle2,
  Clock,
  Truck,
  Phone,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { useTranslation } from "@/hooks/useTranslation";

export default function MyOrdersPage() {
  const { t } = useTranslation();
  const router = useRouter();

  const [query, setQuery] = useState("");
  const [order, setOrder] = useState(null);
  const [searched, setSearched] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleSearch() {
    if (!query.trim()) return;

    try {
      setLoading(true);
      setSearched(true);

      const res = await fetch(`/api/orders/${query.trim().toUpperCase()}`);
      const data = await res.json();

      if (!res.ok) {
        setOrder(null);
        return;
      }

      setOrder(data);
    } catch (err) {
      console.error(err);
      toast.error(t("orders.error"));
      setOrder(null);
    } finally {
      setLoading(false);
    }
  }

  function handleBack() {
    if (window.history.length > 1) {
      router.back();
    } else {
      router.push("/");
    }
  }

  function formatDate(d) {
    if (!d) return null;
    return new Date(d).toLocaleString("en-LK", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  }

  return (
    <div className="min-h-screen bg-[#f9f6f1] flex flex-col min-h-full">
      <Navbar />
      <main className="flex-1 pt-24 pb-16">
        <div className="mx-auto max-w-4xl px-4">
          <button
            type="button"
            onClick={handleBack}
            className="mb-6 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-[hsl(var(--ceylon-maroon))] transition"
          >
            ← {t("orders.back")}
          </button>

          <div className="text-center">
            <h1 className="font-display text-4xl font-bold">
              <span className="text-[hsl(var(--ceylon-maroon))]">
                {t("orders.trackYour")}
              </span>{" "}
              <span className="text-[hsl(var(--ceylon-brown))]">
                {t("orders.order")}
              </span>
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              {t("orders.enterId")}
            </p>
          </div>

          <div className="mt-8 rounded-3xl border border-border bg-white p-4 flex gap-3 shadow-soft">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t("orders.placeholder")}
              className="flex-1 h-12 rounded-xl border border-border px-4 text-sm outline-none focus:border-[hsl(var(--ceylon-maroon))]"
            />

            <button
              onClick={handleSearch}
              disabled={loading}
              className="h-12 px-6 rounded-xl text-sm font-semibold flex items-center gap-2 text-[hsl(var(--ceylon-brown))]"
              style={{ backgroundImage: "var(--gradient-gold)" }}
            >
              <Search className="h-4 w-4" />
              {loading ? t("orders.searching") : t("orders.track")}
            </button>
          </div>

          {!searched && (
            <div className="mt-20 text-center">
              <Package className="mx-auto h-16 w-16 text-muted-foreground" />
              <div className="mt-6 text-lg font-semibold">
                {t("orders.enterOrderId")}
              </div>
            </div>
          )}

          {searched && !loading && !order && (
            <div className="mt-12 rounded-3xl border border-border bg-white p-10 text-center shadow-soft">
              <Package className="mx-auto h-12 w-12 text-muted-foreground" />
              <div className="mt-4 font-semibold">{t("orders.notFound")}</div>
            </div>
          )}

          {order && (
            <div className="mt-10 space-y-8">
              <div
                className="rounded-3xl p-6 text-white flex justify-between items-center"
                style={{
                  background:
                    "linear-gradient(90deg, hsl(var(--ceylon-maroon)), hsl(var(--ceylon-brown)))",
                }}
              >
                <div>
                  <div className="text-xs opacity-80">{t("orders.orderId")}</div>
                  <div className="font-semibold text-lg">
                    {order.orderId}
                  </div>
                </div>
              </div>

              <div className="rounded-3xl border border-border bg-white p-6 shadow-soft">
                <div className="font-semibold mb-6">{t("orders.progress")}</div>

                <div className="space-y-8">
                  {order.timeline.map((t, i) => (
                    <div key={i} className="flex gap-4 items-start">
                      <div
                        className={cn(
                          "h-8 w-8 rounded-full flex items-center justify-center",
                          t.done
                            ? "bg-green-100 text-green-600"
                            : t.current
                            ? "bg-amber-100 text-amber-600"
                            : "bg-muted text-muted-foreground"
                        )}
                      >
                        {t.done ? (
                          <CheckCircle2 className="h-4 w-4" />
                        ) : t.current ? (
                          <Clock className="h-4 w-4" />
                        ) : (
                          <Truck className="h-4 w-4" />
                        )}
                      </div>

                      <div>
                        <div className="font-semibold text-sm">
                          {t.title}
                        </div>
                        <div className="text-xs text-muted-foreground mt-1">
                          {t.desc}
                        </div>
                        {t.date && (
                          <div className="text-[10px] text-muted-foreground mt-1">
                            {formatDate(t.date)}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-3xl border border-border bg-white p-6 shadow-soft">
                <div className="font-semibold mb-6">
                  {t("orders.items")}
                </div>

                <div className="space-y-4">
                  {order.items.map((it, i) => (
                    <div key={i} className="flex justify-between text-sm">
                      <div>
                        <div className="font-semibold">{it.name}</div>
                        <div className="text-xs text-muted-foreground">
                          {t("products.by")} {it.artisan}
                        </div>
                      </div>
                      <div>{t("orders.qty")}: {it.qty}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}