import { BlackboardSection } from "@/components/home/blackboard-section";
import { WhatIsEmbsSection } from "@/components/home/embs-accordion";
import { HeroSection } from "@/components/home/hero-section";
import { SiteHelixBackdrop } from "@/components/home/site-helix-backdrop";
import { TrustedBySection } from "@/components/home/trusted-by-section";
import { WhatWeDoSection } from "@/components/home/what-we-do-section";

export default function Home() {
  return (
    <>
      <SiteHelixBackdrop />
      <main id="main-content" className="flex-1">
        <HeroSection />
        <TrustedBySection />
        <WhatIsEmbsSection />
        <WhatWeDoSection />
        <BlackboardSection />
      </main>
    </>
  );
}
