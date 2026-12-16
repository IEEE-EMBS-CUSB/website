import { BlackboardSection } from "@/components/home/blackboard-section";
import { WhatIsEmbsSection } from "@/components/home/embs-accordion";
import { HeaderPromoBar } from "@/components/home/header-promo-bar";
import { HeroSection } from "@/components/home/hero-section";
import { PromoSpotlightSection } from "@/components/home/promo-spotlight-section";
import { SiteHelixBackdrop } from "@/components/home/site-helix-backdrop";
import { TrustedBySection } from "@/components/home/trusted-by-section";
import { WhatWeDoSection } from "@/components/home/what-we-do-section";
import {
  HEADER_PROMO_PREVIEW,
  HERO_CORNER_PROMO_PREVIEW,
  MID_PAGE_PROMO_PREVIEW,
} from "@/lib/promo";

export default function Home() {
  return (
    <>
      <HeaderPromoBar promo={HEADER_PROMO_PREVIEW} />
      <SiteHelixBackdrop />
      <main id="main-content" className="flex-1">
        <HeroSection promo={HERO_CORNER_PROMO_PREVIEW} />
        <PromoSpotlightSection promo={MID_PAGE_PROMO_PREVIEW} />
        <TrustedBySection />
        <WhatIsEmbsSection />
        <WhatWeDoSection />
        <BlackboardSection />
      </main>
    </>
  );
}
