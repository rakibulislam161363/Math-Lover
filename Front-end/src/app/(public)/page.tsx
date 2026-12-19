import HeroSection from "./_component/home/heroSection";
import FeaturesSection from "./_component/home/featuresSection";
import StatsSection from "./_component/home/statsSection";
import CoursesSection from "./_component/home/coursesSection";
import PromoSection from "./_component/home/promoSection";
import FAQSection from "./_component/home/faqSection";
import ScrollReveal from "./_component/ScrollReveal";

export default function Home() {
  return (
    <>
      <HeroSection />
      <FeaturesSection />
      <ScrollReveal>
        <CoursesSection />
        <StatsSection />
        <PromoSection />
        <FAQSection />
      </ScrollReveal>
    </>
  );
}
