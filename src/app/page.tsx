import { Navigation } from "@/components/landing/Navigation";
import { Hero } from "@/components/landing/Hero";
import { AlbumStrip } from "@/components/landing/AlbumStrip";
import { ControlSection } from "@/components/landing/ControlSection";
import { AtmosphereBand } from "@/components/landing/AtmosphereBand";
import { LicensingSection } from "@/components/landing/LicensingSection";
import { CatalogBand } from "@/components/landing/CatalogBand";
import { StreamingWarning } from "@/components/landing/StreamingWarning";
import { BrandSection } from "@/components/landing/BrandSection";
import { StatsSection } from "@/components/landing/StatsSection";
import { PricingSection } from "@/components/landing/PricingSection";
import { CallToAction } from "@/components/landing/CallToAction";
import { Footer } from "@/components/landing/Footer";
import { LandingMotion } from "@/components/landing/LandingMotion";

export default function LandingPage() {
  return (
    <div className="ll-dark overflow-x-clip">
      <Navigation />

      <main>
        <Hero />
        <AlbumStrip />
        <StreamingWarning />
        <ControlSection />
        <AtmosphereBand />
        <LicensingSection />
        <CatalogBand />
        <BrandSection />
        <StatsSection />
        <PricingSection />
        <CallToAction />
      </main>

      <Footer />
      <LandingMotion />
    </div>
  );
}
