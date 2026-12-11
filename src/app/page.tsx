import { Navigation } from "@/components/landing/Navigation";
import { Hero } from "@/components/landing/Hero";
import { BusinessTypes } from "@/components/landing/BusinessTypes";
import { ControlSection } from "@/components/landing/ControlSection";
import { CatalogBand } from "@/components/landing/CatalogBand";
import { LicensingSection } from "@/components/landing/LicensingSection";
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
        <BusinessTypes />
        <ControlSection />
        <CatalogBand />
        <LicensingSection />
        <StreamingWarning />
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
