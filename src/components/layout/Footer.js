// src/components/layout/Footer.js
"use client";

import Link from "next/link";
import Image from "next/image";
import { Mail, Phone, MapPin } from "lucide-react";
import { useTranslation } from "@/hooks/useTranslation";

export default function Footer() {
  const { t } = useTranslation();

  return (
    <footer className="mt-auto w-full flex-shrink-0">
      <div className="h-2 bg-gradient-to-r from-[hsl(var(--ceylon-maroon))] via-[hsl(var(--ceylon-gold))] to-[hsl(var(--ceylon-green))]" />
      <div className="bg-[hsl(var(--ceylon-brown))] text-[hsl(var(--primary-foreground))]">
        <div className="container mx-auto px-4 py-12 md:py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
            <div className="space-y-4">
              <Link href="/" className="flex items-center gap-3">
                <Image
                  src="/logo.png"
                  alt="Ceylon360 Logo"
                  width={40}
                  height={40}
                  className="h-10 w-10 object-contain rounded-full"
                />
                <div className="leading-none">
                  <div className="font-display text-xl font-bold text-white">
                    Ceylon<span className="text-[hsl(var(--ceylon-gold))]">360°</span>
                  </div>
                </div>
              </Link>
              <p className="text-sm text-white/75 leading-relaxed">
                {t("footer.description")}
              </p>
            </div>

            <div>
              <h3 className="font-display text-lg font-semibold text-[hsl(var(--ceylon-gold))] mb-4">
                {t("footer.quickLinks")}
              </h3>
              <ul className="space-y-2 text-sm text-white/75">
                <li>
                  <Link href="/crafts" className="hover:text-white">
                    {t("footer.browseCrafts")}
                  </Link>
                </li>
                <li>
                  <Link href="/artisans" className="hover:text-white">
                    {t("footer.meetArtisans")}
                  </Link>
                </li>
                <li>
                  <Link href="/stories" className="hover:text-white">
                    {t("footer.culturalStories")}
                  </Link>
                </li>
                <li>
                  <Link href="/about" className="hover:text-white">
                    {t("footer.aboutUs")}
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-display text-lg font-semibold text-[hsl(var(--ceylon-gold))] mb-4">
                {t("footer.support")}
              </h3>
              <ul className="space-y-2 text-sm text-white/75">
                <li>
                  <Link href="/orders" className="hover:text-white">
                    {t("footer.trackOrders")}
                  </Link>
                </li>
                <li>
                  <Link href="/checkout" className="hover:text-white">
                    {t("footer.shippingReturns")}
                  </Link>
                </li>
                <li>
                  <Link href="/customer/settings" className="hover:text-white">
                    {t("footer.accountSettings")}
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-display text-lg font-semibold text-[hsl(var(--ceylon-gold))] mb-4">
                {t("footer.contact")}
              </h3>
              <ul className="space-y-3 text-sm text-white/75">
                <li className="flex items-start gap-3">
                  <MapPin className="h-5 w-5 text-[hsl(var(--ceylon-gold))] mt-0.5 shrink-0" />
                  <span>Colombo, Sri Lanka</span>
                </li>
                <li className="flex items-center gap-3">
                  <Phone className="h-5 w-5 text-[hsl(var(--ceylon-gold))] shrink-0" />
                  <span>+94 77 123 4567</span>
                </li>
                <li className="flex items-center gap-3">
                  <Mail className="h-5 w-5 text-[hsl(var(--ceylon-gold))] shrink-0" />
                  <span>hello@ceylon360.com</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-10 pt-8 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-sm text-white/60">
              © {new Date().getFullYear()} Ceylon360°. {t("footer.rights")}
            </p>
            <div className="flex items-center gap-6 text-sm text-white/60">
              <Link href="/privacy-policy" className="hover:text-white">
                {t("footer.privacy")}
              </Link>
              <Link href="/terms-of-service" className="hover:text-white">
                {t("footer.terms")}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}