import HeroScrollCanvas from "@/components/HeroScrollCanvas";
import StudioPhilosophySection from "@/components/StudioPhilosophySection";
import ServicesSuiteSection from "@/components/ServicesSuiteSection";
import SelectedPortfolioSection from "@/components/SelectedPortfolioSection";
import BeforeAfterSlider from "@/components/BeforeAfterSlider";
import ProcessTimeline from "@/components/ProcessTimeline";
import StatsCounter from "@/components/StatsCounter";
import TestimonialsSection from "@/components/TestimonialsSection";
import LayoutGallery from "@/components/LayoutGallery";
import FaqSection from "@/components/FaqSection";
import PrivateEngagementSection from "@/components/PrivateEngagementSection";
import StudioTour from "@/components/StudioTour";

export default function HomePage() {
  return (
    <div className="bg-luxury-dark text-white">
      <HeroScrollCanvas />
      <StudioPhilosophySection />
      <ServicesSuiteSection />
      <SelectedPortfolioSection />
      <StudioTour />
      <BeforeAfterSlider />
      <section id="process" className="relative py-20 md:py-32">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12 md:mb-20">
            <h2 className="font-serif-luxury text-4xl sm:text-5xl">Our <span className="gold-text">Design Process</span></h2>
            <p className="text-gray-300 mt-4">From the first consultation to the finished interior.</p>
          </div>
          <ProcessTimeline />
        </div>
      </section>
      <StatsCounter />
      <TestimonialsSection />
      <LayoutGallery />
      <FaqSection />
      <PrivateEngagementSection />
    </div>
  );
}

