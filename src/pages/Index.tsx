import { LanguageProvider } from "@/contexts/LanguageContext";
import Navbar from "@/components/landing/Navbar";
import HeroSection from "@/components/landing/HeroSection";
import PainSolutionSection from "@/components/landing/PainSolutionSection";
import HowItWorksSection from "@/components/landing/HowItWorksSection";
import TrustSection from "@/components/landing/TrustSection";
import FeaturesSection from "@/components/landing/FeaturesSection";
import CTASection from "@/components/landing/CTASection";
import Footer from "@/components/landing/Footer";

const Index = () => (
  <LanguageProvider>
    <div className="landing-page min-h-screen scroll-smooth">
      <Navbar />
      <HeroSection />
      <PainSolutionSection />
      <HowItWorksSection />
      <TrustSection />
      <FeaturesSection />
      <CTASection />
      <Footer />
    </div>
  </LanguageProvider>
);

export default Index;
