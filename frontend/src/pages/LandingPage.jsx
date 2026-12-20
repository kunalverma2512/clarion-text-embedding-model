import HeroSection from '../components/home/HeroSection';
import PhilosophyStatementSection from '../components/home/PhilosophyStatementSection';
import BeforeAfterSplitSection from '../components/home/BeforeAfterSplitSection';
import RecallBarChartSection from '../components/home/RecallBarChartSection';
import StickyArchitectureSection from '../components/home/StickyArchitectureSection';
import DarkMatryoshkaSection from '../components/home/DarkMatryoshkaSection';
import DiagnosticSpotlightSection from '../components/home/DiagnosticSpotlightSection';
import YellowHandbookDirectorySection from '../components/home/YellowHandbookDirectorySection';
import FaqSection from '../components/home/FaqSection';
import PreFooterCtaSection from '../components/home/PreFooterCtaSection';

export default function LandingPage() {
  return (
    <>
      <HeroSection />
      <PhilosophyStatementSection />
      <BeforeAfterSplitSection />
      <RecallBarChartSection />
      <StickyArchitectureSection />
      <DarkMatryoshkaSection />
      <DiagnosticSpotlightSection />
      <YellowHandbookDirectorySection />
      <FaqSection />
      <PreFooterCtaSection />
    </>
  );
}
