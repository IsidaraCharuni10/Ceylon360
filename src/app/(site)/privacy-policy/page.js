// src/app/(site)/privacy-policy/page.js
"use client"; // Add this at the top

import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { useTranslation } from "@/hooks/useTranslation";

export default function PrivacyPolicyPage() {
  const { t } = useTranslation();

  return (
    <div className="min-h-screen bg-[hsl(var(--background))] flex flex-col">
      <Navbar />
      <main className="flex-1 pt-20 pb-20">
        <section className="container mx-auto px-4 max-w-4xl">
          <h1 className="font-display text-3xl md:text-4xl font-bold text-[hsl(var(--foreground))]">
            {t("privacy.title")}
          </h1>
          <p className="mt-3 text-sm text-muted-foreground">
            {t("privacy.effectiveDate")}: {t("privacy.date")}
          </p>

          <div className="mt-8 space-y-6 text-sm leading-7 text-[hsl(var(--foreground))]">
            <section>
              <h2 className="font-semibold text-base">{t("privacy.section1.title")}</h2>
              <p>
                {t("privacy.section1.content")}
              </p>
            </section>
            <section>
              <h2 className="font-semibold text-base">{t("privacy.section2.title")}</h2>
              <p>
                {t("privacy.section2.content")}
              </p>
            </section>
            <section>
              <h2 className="font-semibold text-base">{t("privacy.section3.title")}</h2>
              <p>
                {t("privacy.section3.content")}
              </p>
            </section>
            <section>
              <h2 className="font-semibold text-base">{t("privacy.section4.title")}</h2>
              <p>
                {t("privacy.section4.content")}
              </p>
            </section>
            <section>
              <h2 className="font-semibold text-base">{t("privacy.section5.title")}</h2>
              <p>
                {t("privacy.section5.content")} <strong>hello@ceylon360.com</strong>.
              </p>
            </section>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}