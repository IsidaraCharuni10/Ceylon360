// src/app/(site)/crafts/page.js example
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import CraftsHero from "@/components/crafts/CraftsHero";
import CraftsFiltersBar from "@/components/crafts/CraftsFiltersBar";
import ProductsGrid from "@/components/crafts/ProductsGrid";
import { CraftsProvider } from "@/state/crafts/CraftsProvider";

export default function CraftsPage() {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <Navbar />
      <main className="flex-1 pt-16">
        <CraftsHero />
        <CraftsProvider>
          <section className="bg-[hsl(var(--background))]">
            <div className="container mx-auto px-4">
              <CraftsFiltersBar />
              <ProductsGrid />
            </div>
          </section>
        </CraftsProvider>
      </main>
      <Footer />
    </div>
  );
}