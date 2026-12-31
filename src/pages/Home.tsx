import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import HeroSection from '../sections/HeroSection';
import TrustedBySection from '../sections/TrustedBySection';
import AboutSection from '../sections/AboutSection';
import ServicesSection from '../sections/ServicesSection';
import PortfolioSection from '../sections/PortfolioSection';
import AiPlatformSection from '../sections/AiPlatformSection';

export default function Home() {
  const location = useLocation();

  // Footer navigation links to home sections carry the target id in router state.
  useEffect(() => {
    const scrollTo = (location.state as { scrollTo?: string } | null)?.scrollTo;
    if (!scrollTo) return;
    // The section mounts together with the route, so scroll on the next frame.
    const frame = requestAnimationFrame(() => {
      document.getElementById(scrollTo)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    return () => cancelAnimationFrame(frame);
  }, [location.state]);

  return (
    <>
      <HeroSection />
      <TrustedBySection />
      <AboutSection />
      <ServicesSection />
      <PortfolioSection />
      <AiPlatformSection />
    </>
  );
}
