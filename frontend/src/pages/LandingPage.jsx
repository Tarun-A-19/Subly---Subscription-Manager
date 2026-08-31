import { Navbar } from '../components/landing/Navbar'
import { HeroSection } from '../components/landing/HeroSection'
import { AboutSection } from '../components/landing/AboutSection'
import { FeaturesSection } from '../components/landing/FeaturesSection'
import { FooterCTA } from '../components/landing/FooterCTA'

export default function LandingPage() {
 return (
  <div className="landing-scrollbar-hide bg-bgBase text-text1 min-h-screen" style={{ overflow: 'hidden auto' }}>
 {/* Hero section with navbar overlay */}
 <div className="relative">
 <HeroSection />
 {/* Navbar overlays the hero */}
 <div className="absolute top-0 left-0 right-0 z-50">
 <Navbar />
 </div>
 </div>

 <AboutSection />
 <FeaturesSection />
 <FooterCTA />
 </div>
 )
}
