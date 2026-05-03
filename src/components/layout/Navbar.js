// src/components/layout/Navbar.jsx
"use client"; // Already has this, so it's fine

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMemo, useState } from "react";
import {
  Menu,
  X,
  Search,
  ShoppingCart,
  LogIn,
  User,
  ChevronDown,
  LogOut,
} from "lucide-react";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import CartDrawer from "@/components/cart/CartDrawer";
import { useCart } from "@/state/cart/CartProvider";
import { useAuth } from "@/state/auth/AuthProvider";
import Image from "next/image";
import { useTranslation } from "@/hooks/useTranslation";

// shadcn sheet (drawer)
import { Sheet, SheetContent } from "@/components/ui/sheet";

// shadcn dropdown
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export default function Navbar() {
  const { t } = useTranslation();
  const pathname = usePathname();
  const { totalItems } = useCart();
  const { dbUser, role, logout, loading } = useAuth();
  const isLoggedIn = !!dbUser;
  const [open, setOpen] = useState(false);

  const navLinks = useMemo(() => [
    { name: t("nav.home"), href: "/" },
    { name: t("nav.crafts"), href: "/crafts" },
    { name: t("nav.artisans"), href: "/artisans" },
    { name: t("nav.stories"), href: "/stories" },
    { name: t("nav.about"), href: "/about" },
  ], [t]);

  const activeHref = useMemo(() => {
    if (pathname === "/") return "/";
    const found = navLinks.find(
      (l) => l.href !== "/" && pathname?.startsWith(l.href)
    );
    return found?.href || pathname;
  }, [pathname, navLinks]);

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-border bg-[hsl(var(--background))]">
      <div className="mx-auto w-full max-w-6xl px-4">
        <div className="flex h-16 items-center justify-between">
          {/* Brand */}
          <Link href="/" className="flex items-center gap-3">
            <Image
              src="/logo.png"
              alt="Ceylon360 Logo"
              width={40}
              height={40}
              className="h-10 w-10 object-contain rounded-full"
              priority
            />
            <div className="leading-none">
              <div className="font-display text-xl font-bold text-[hsl(var(--foreground))]">
                Ceylon<span className="text-[hsl(var(--ceylon-gold))]">360°</span>
              </div>
            </div>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-8">
            {navLinks.map((l) => {
              const isActive = activeHref === l.href;
              return (
                <Link
                  key={l.href}
                  href={l.href}
                  className={cn(
                    "relative text-sm font-medium text-muted-foreground hover:text-foreground transition-colors",
                    isActive && "text-[hsl(var(--ceylon-maroon))]"
                  )}
                >
                  {l.name}
                  {isActive && (
                    <span className="absolute -bottom-4 left-0 h-[2px] w-full bg-[hsl(var(--ceylon-gold))]" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Desktop actions */}
          <div className="hidden md:flex items-center gap-3">
            <Button variant="ghost" size="icon" className="h-9 w-9" aria-label={t("nav.search")}>
              <Search className="h-[18px] w-[18px]" />
            </Button>
            {role === "customer" && (
              <CartDrawer>
                <Button variant="ghost" size="icon" className="relative h-9 w-9" aria-label={t("nav.cart")}>
                  <ShoppingCart className="h-[18px] w-[18px]" />
                  {totalItems > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 rounded-full bg-[hsl(var(--ceylon-gold))] text-[hsl(var(--ceylon-brown))] text-xs font-bold flex items-center justify-center">
                      {totalItems}
                    </span>
                  )}
                </Button>
              </CartDrawer>
            )}
            <div className="h-6 w-px bg-border mx-1" />

            {loading ? null : !isLoggedIn ? (
              <Link
                href="/login"
                className="inline-flex items-center gap-2 text-sm font-semibold text-foreground hover:text-[hsl(var(--ceylon-maroon))]"
              >
                <LogIn className="h-[18px] w-[18px]" />
                {t("nav.login")}
              </Link>
            ) : (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button
                    type="button"
                    className="inline-flex items-center gap-2 text-sm font-semibold text-foreground hover:text-[hsl(var(--ceylon-maroon))] transition-colors"
                  >
                    <User className="h-[18px] w-[18px]" />
                    <span className="max-w-[140px] truncate">{dbUser?.name}</span>
                    <ChevronDown className="h-4 w-4 text-muted-foreground" />
                  </button>
                </DropdownMenuTrigger>

                <DropdownMenuContent align="end" className="w-56">
                  {role === "customer" && (
                    <>
                      <DropdownMenuItem asChild>
                        <Link href="/customer/orders">{t("nav.orders")}</Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link href="/orders">{t("nav.trackPackage")}</Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link href="/customer/dashboard">{t("nav.dashboard")}</Link>
                      </DropdownMenuItem>
                    </>
                  )}

                  {role === "artisan" && (
                    <>
                      <DropdownMenuItem asChild>
                        <Link href="/artisan/dashboard">{t("nav.dashboard")}</Link>
                      </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link href="/artisan/profile/edit">{t("nav.settings")}</Link>
                      </DropdownMenuItem>
                    </>
                  )}

                  {role === "admin" && (
                    <DropdownMenuItem asChild>
                      <Link href="/admin/dashboard">{t("nav.dashboard")}</Link>
                    </DropdownMenuItem>
                  )}

                  <DropdownMenuSeparator />

                  <DropdownMenuItem
                    onClick={logout}
                    className="text-red-600 focus:text-red-600"
                  >
                    <LogOut className="mr-2 h-4 w-4" />
                    {t("nav.logout")}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}

            <Button
              asChild
              className="h-9 rounded-xl px-4 text-[hsl(var(--ceylon-brown))] font-semibold"
              style={{ backgroundImage: "var(--gradient-gold)" }}
            >
              {(!isLoggedIn || role === "customer") && (
                <Link href="/artisan/register">{t("nav.becomeArtisan")}</Link>
              )}
            </Button>
          </div>

          {/* Mobile toggle */}
          <div className="md:hidden">
            <Button
              variant="ghost"
              size="icon"
              className="h-10 w-10"
              onClick={() => setOpen(true)}
              aria-label={t("common.menu")}
            >
              <Menu className="h-6 w-6" />
            </Button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent
          side="top"
          className="p-0 border-none bg-[hsl(var(--background))] [&>button]:hidden"
        >
          {/* Top bar */}
          <div className="border-b border-border bg-[hsl(var(--background))]">
            <div className="mx-auto w-full max-w-6xl px-4">
              <div className="flex h-16 items-center justify-between">
                <Link
                  href="/"
                  className="flex items-center gap-3"
                  onClick={() => setOpen(false)}
                >
                  <Image
                    src="/logo.png"
                    alt="Ceylon360 Logo"
                    width={40}
                    height={40}
                    className="h-10 w-10 object-contain rounded-full"
                    priority
                  />
                  <div className="font-display text-xl font-bold">
                    Ceylon
                    <span className="text-[hsl(var(--ceylon-gold))]">360°</span>
                  </div>
                </Link>

                <Button
                  variant="ghost"
                  size="icon"
                  className="h-10 w-10"
                  onClick={() => setOpen(false)}
                  aria-label={t("common.close")}
                >
                  <X className="h-6 w-6" />
                </Button>
              </div>
            </div>
          </div>

          {/* Menu body */}
          <div className="mx-auto w-full max-w-6xl px-4 py-5">
            <div className="space-y-2">
              {navLinks.map((l) => {
                const isActive = activeHref === l.href;
                return (
                  <Link
                    key={l.href}
                    href={l.href}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "block py-3 text-base font-semibold",
                      isActive
                        ? "text-[hsl(var(--ceylon-maroon))]"
                        : "text-muted-foreground"
                    )}
                  >
                    {l.name}
                  </Link>
                );
              })}
            </div>

            <div className="my-5 h-px w-full bg-border" />

            {/* Icons row */}
            <div className="flex items-center gap-6 pb-5">
              <Button variant="ghost" size="icon" className="h-10 w-10" aria-label={t("nav.search")}>
                <Search className="h-5 w-5" />
              </Button>
              {role === "customer" && (
                <CartDrawer>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="relative h-10 w-10"
                    aria-label={t("nav.cart")}
                  >
                    <ShoppingCart className="h-5 w-5" />
                    {totalItems > 0 && (
                      <span className="absolute -top-1 -right-1 min-w-5 h-5 px-1 rounded-full bg-[hsl(var(--ceylon-gold))] text-[hsl(var(--ceylon-brown))] text-xs font-bold flex items-center justify-center">
                        {totalItems}
                      </span>
                    )}
                  </Button>
                </CartDrawer>
              )}
              
              {loading ? null : !isLoggedIn ? (
                <Link
                  href="/login"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-foreground hover:text-[hsl(var(--ceylon-maroon))]"
                >
                  <LogIn className="h-[18px] w-[18px]" />
                  {t("nav.login")}
                </Link>
              ) : (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button
                      type="button"
                      className="inline-flex items-center gap-2 text-sm font-semibold text-foreground hover:text-[hsl(var(--ceylon-maroon))] transition-colors"
                    >
                      <User className="h-[18px] w-[18px]" />
                      <span className="max-w-[140px] truncate">{dbUser?.name}</span>
                      <ChevronDown className="h-4 w-4 text-muted-foreground" />
                    </button>
                  </DropdownMenuTrigger>

                  <DropdownMenuContent align="end" className="w-56">
                    {role === "customer" && (
                      <>
                        <DropdownMenuItem asChild>
                          <Link href="/customer/orders">{t("nav.orders")}</Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                          <Link href="/orders">{t("nav.trackPackage")}</Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                          <Link href="/customer/dashboard">{t("nav.dashboard")}</Link>
                        </DropdownMenuItem>
                      </>
                    )}

                    {role === "artisan" && (
                      <>
                        <DropdownMenuItem asChild>
                          <Link href="/artisan/dashboard">{t("nav.dashboard")}</Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                          <Link href="/artisan/profile/edit">{t("nav.settings")}</Link>
                        </DropdownMenuItem>
                      </>
                    )}

                    {role === "admin" && (
                      <DropdownMenuItem asChild>
                        <Link href="/admin/dashboard">{t("nav.dashboard")}</Link>
                      </DropdownMenuItem>
                    )}

                    <DropdownMenuSeparator />

                    <DropdownMenuItem
                      onClick={logout}
                      className="text-red-600 focus:text-red-600"
                    >
                      <LogOut className="mr-2 h-4 w-4" />
                      {t("nav.logout")}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </div>

            <Button
              asChild
              className="h-12 w-full rounded-xl text-[hsl(var(--ceylon-brown))] font-semibold"
              style={{ backgroundImage: "var(--gradient-gold)" }}
              onClick={() => setOpen(false)}
            >
              {(!isLoggedIn || role === "customer") && (
                <Link href="/artisan/register">{t("nav.becomeArtisan")}</Link>
              )}
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    </header>
  );
}