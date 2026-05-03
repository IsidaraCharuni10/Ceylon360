// src/app/page.js
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import HeroSection from "@/components/home/HeroSection";
import CategorySection from "@/components/home/CategorySection";
import FeaturedProducts from "@/components/home/FeaturedProducts";
import FeaturedArtisans from "@/components/home/FeaturedArtisans";
import StorySection from "@/components/home/StorySection";
import TrustSection from "@/components/home/TrustSection";
import CTASection from "@/components/home/CTASection";

export default function HomePage() {
  return (
    <div className="flex flex-col min-h-full">
      <Navbar />
      <main className="flex-1 pt-16">
        <HeroSection />
        <CategorySection />
        <FeaturedProducts />
        <FeaturedArtisans />
        <StorySection />
        <TrustSection />
        <CTASection />
      </main>
      <Footer />
    </div>
  );
}