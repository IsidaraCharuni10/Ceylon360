"use client";

import {
  ShieldCheck,
  Truck,
  RefreshCw,
  CreditCard,
  Phone,
  Award,
} from "lucide-react";
import { useTranslation } from "@/hooks/useTranslation";

const getItems = (t) => [
  {
    icon: ShieldCheck,
    title: t("home.trust.item1.title"),
    desc: t("home.trust.item1.desc"),
  },
  {
    icon: Truck,
    title: t("home.trust.item2.title"),
    desc: t("home.trust.item2.desc"),
  },
  {
    icon: RefreshCw,
    title: t("home.trust.item3.title"),
    desc: t("home.trust.item3.desc"),
  },
  {
    icon: CreditCard,
    title: t("home.trust.item4.title"),
    desc: t("home.trust.item4.desc"),
  },
  {
    icon: Phone,
    title: t("home.trust.item5.title"),
    desc: t("home.trust.item5.desc"),
  },
  {
    icon: Award,
    title: t("home.trust.item6.title"),
    desc: t("home.trust.item6.desc"),
  },
];

export default function TrustSection() {
  const { t } = useTranslation();
  const items = getItems(t);

  return (
    <section className="bg-[hsl(var(--muted))] py-16 md:py-20">
      <div className="container mx-auto px-4">
        <div className="mx-auto max-w-3xl text-center">
          <h2 className="font-display text-3xl font-bold text-[hsl(var(--foreground))] md:text-4xl">
            {t("home.trust.title1")}{" "}
            <span className="text-[hsl(var(--ceylon-maroon))]}">{t("home.trust.titleHighlight")}</span>?
          </h2>
          <p className="mt-4 text-sm leading-6 text-muted-foreground md:text-base">
            {t("home.trust.description")}
          </p>
        </div>

        <div className="mx-auto mt-12 grid grid-cols-2 gap-x-8 gap-y-10 md:grid-cols-3 lg:grid-cols-6">
          {items.map((it) => {
            const Icon = it.icon;
            return (
              <div key={it.title} className="text-center">
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[rgba(163,44,66,0.10)] transition-colors duration-300 hover:bg-[hsl(var(--ceylon-maroon))] group">
                  <Icon className="h-6 w-6 text-[hsl(var(--ceylon-maroon))] transition-colors duration-300 group-hover:text-white" />
                </div>

                <h3 className="font-display text-sm font-bold text-[hsl(var(--foreground))] md:text-base">
                  {it.title}
                </h3>

                <p className="mt-2 text-xs leading-5 text-muted-foreground md:text-sm">
                  {it.desc}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}