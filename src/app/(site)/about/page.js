import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

import AboutHero from "@/components/about/AboutHero";
import MissionSection from "@/components/about/MissionSection";
import ValuesSection from "@/components/about/ValuesSection";
import TeamSection from "@/components/about/TeamSection";
import ContactSection from "@/components/about/ContactSection";

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[hsl(var(--background))]">
      <Navbar />
      {/* offset for fixed navbar */}
      <div className="pt-16">
        <AboutHero />
        <MissionSection />
        <ValuesSection />
        <TeamSection />
        <ContactSection />
      </div>
      <Footer />
    </div>
  );
}
