"use client";

import { X, Trash2 } from "lucide-react";
import { Sheet, SheetContent } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { useCart } from "@/state/cart/CartProvider";
import { useRouter } from "next/navigation";
import { useAuth } from "@/state/auth/AuthProvider";
import { useTranslation } from "@/hooks/useTranslation";

function moneyLKR(value) {
  return `Rs. ${Number(value || 0).toLocaleString("en-LK")}`;
}

export default function CartDrawer({ children }) {
  const { t } = useTranslation();
  const router = useRouter();
  const { firebaseUser, role } = useAuth();
  const {
    isOpen,
    openCart,
    closeCart,
    items,
    subtotal,
    totalItems,
    inc,
    dec,
    removeItem,
    clearCart,
  } = useCart();

  function goCheckout() {
    if (items.length === 0) return;

    if (!firebaseUser) {
      closeCart();
      router.push("/login");
      return;
    }

    if (role !== "customer") {
      alert(t("cart.onlyCustomers"));
      return;
    }

    closeCart();
    router.push("/checkout");
  }

  return (
    <>
      <div onClick={openCart} className="inline-flex">
        {children}
      </div>

      <Sheet open={isOpen} onOpenChange={(v) => (v ? openCart() : closeCart())}>
        <SheetContent
          side="right"
          title={t("cart.title")}
          className="w-[420px] max-w-[92vw] p-0 bg-[hsl(var(--background))] [&>button]:hidden flex flex-col h-dvh"
        >
          <div className="px-5 pt-5 pb-4 border-b border-border flex items-start justify-between shrink-0">
            <div>
              <div className="font-display text-xl font-bold text-[hsl(var(--foreground))]">
                {t("cart.yourCart")}
              </div>
              <div className="text-sm text-muted-foreground">
                {totalItems} {totalItems === 1 ? t("cart.item") : t("cart.items")} {t("cart.inYourCart")}
              </div>
            </div>

            <Button
              variant="ghost"
              size="icon"
              className="h-10 w-10"
              onClick={closeCart}
              aria-label={t("cart.close")}
            >
              <X className="h-5 w-5" />
            </Button>
          </div>

          <div className="px-5 py-5 flex-1 overflow-y-auto">
            {items.length === 0 ? (
              <div className="rounded-2xl border border-border bg-white p-6 text-center">
                <div className="font-semibold text-[hsl(var(--foreground))]">
                  {t("cart.empty")}
                </div>
                <div className="mt-2 text-sm text-muted-foreground">
                  {t("cart.emptyDesc")}
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {items.map((it) => (
                  <div
                    key={it.id}
                    className="rounded-2xl bg-[hsl(var(--muted))] p-4 flex gap-4 items-start"
                  >
                    <div className="h-16 w-16 rounded-xl overflow-hidden bg-white shrink-0">
                      <img
                        src={it.image}
                        alt={it.name}
                        className="h-full w-full object-cover"
                      />
                    </div>

                    <div className="flex-1">
                      <div className="font-display font-semibold text-[hsl(var(--foreground))] leading-snug">
                        {it.name}
                      </div>

                      {it.artisan ? (
                        <div className="text-xs text-muted-foreground mt-0.5">
                          {t("cart.by")} {it.artisan}
                        </div>
                      ) : null}

                      <div className="mt-2 font-display font-bold text-[hsl(var(--ceylon-maroon))]">
                        {moneyLKR(it.price)}
                      </div>

                      <div className="mt-3 flex items-center gap-3">
                        <div className="inline-flex items-center rounded-full border border-border bg-white overflow-hidden">
                          <button
                            onClick={() => dec(it.id)}
                            className="h-9 w-10 text-lg leading-none hover:bg-[hsl(var(--muted))] transition"
                            aria-label={t("cart.decrease")}
                            type="button"
                          >
                            −
                          </button>

                          <div className="w-10 text-center text-sm font-semibold text-[hsl(var(--foreground))]">
                            {it.qty}
                          </div>

                          <button
                            onClick={() => inc(it.id)}
                            className="h-9 w-10 text-lg leading-none hover:bg-[hsl(var(--muted))] transition"
                            aria-label={t("cart.increase")}
                            type="button"
                          >
                            +
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeItem(it.id)}
                          className="ml-auto inline-flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground hover:text-[hsl(var(--ceylon-maroon))]"
                          aria-label={t("cart.remove")}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="border-t border-border px-5 py-5 shrink-0 bg-[hsl(var(--background))]">
            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-between text-muted-foreground">
                <span>{t("cart.subtotal")}</span>
                <span className="text-[hsl(var(--foreground))] font-semibold">
                  {moneyLKR(subtotal)}
                </span>
              </div>

              <div className="flex items-center justify-between text-muted-foreground">
                <span>{t("cart.shipping")}</span>
                <span className="font-semibold text-green-600">{t("cart.free")}</span>
              </div>

              <div className="h-px bg-border" />

              <div className="flex items-center justify-between">
                <span className="font-semibold text-[hsl(var(--foreground))]">
                  {t("cart.total")}
                </span>
                <span className="font-display font-bold text-[hsl(var(--ceylon-maroon))]">
                  {moneyLKR(subtotal)}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={goCheckout}
              className="mt-5 h-12 w-full rounded-xl text-sm font-semibold text-[hsl(var(--ceylon-brown))]"
              style={{ backgroundImage: "var(--gradient-gold)" }}
              disabled={items.length === 0}
            >
              {t("cart.proceedToCheckout")}
            </button>

            <button
              type="button"
              onClick={clearCart}
              disabled={items.length === 0}
              className="mt-3 w-full text-sm font-semibold text-muted-foreground hover:text-[hsl(var(--ceylon-maroon))] disabled:opacity-50"
            >
              {t("cart.clearCart")}
            </button>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}