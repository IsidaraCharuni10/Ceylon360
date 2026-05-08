import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

import ArtisansHero from "@/components/artisans/ArtisansHero";
import ArtisansStats from "@/components/artisans/ArtisansStats";
import ArtisansGrid from "@/components/artisans/ArtisansGrid";
import JoinArtisansCTA from "@/components/artisans/JoinArtisansCTA";

export default function ArtisansPage() {
  return (
    <div className="bg-[hsl(var(--background))]">
      <Navbar />

      <main>
        <ArtisansHero />
        <ArtisansStats />
        <ArtisansGrid />
        <JoinArtisansCTA />
      </main>

      <Footer />
    </div>
  );
}
