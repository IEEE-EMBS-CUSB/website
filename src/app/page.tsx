import { BlackboardSection } from "@/components/home/blackboard-section";
import { WhatIsEmbsSection } from "@/components/home/embs-accordion";
import { HeaderPromoBar } from "@/components/home/header-promo-bar";
import { HeroSection } from "@/components/home/hero-section";
import { PromoSpotlightSection } from "@/components/home/promo-spotlight-section";
import { SiteHelixBackdrop } from "@/components/home/site-helix-backdrop";
import { TrustedBySection } from "@/components/home/trusted-by-section";
import { WhatWeDoSection } from "@/components/home/what-we-do-section";
import { getHomePageData } from "@/lib/cms/home";
import { getSiteSettings } from "@/lib/cms/site-settings";

export default async function Home() {
  const [data, settings] = await Promise.all([
    getHomePageData(),
    getSiteSettings(),
  ]);

  const homeHeaderPromo =
    settings.headerPromo?.enabled && settings.headerPromo.scope !== "sitewide"
      ? settings.headerPromo
      : null;
  const scrollTargetHref = data.belowHeroPromo?.enabled
    ? "#featured-announcement"
    : "#trusted-by";

  return (
    <>
      {homeHeaderPromo && <HeaderPromoBar promo={homeHeaderPromo} />}
      <SiteHelixBackdrop />
      <main id="main-content" className="flex-1">
        <HeroSection
          data={data.hero}
          scrollTargetHref={scrollTargetHref}
        />
        <PromoSpotlightSection promo={data.belowHeroPromo} />
        <TrustedBySection data={data.trustedBy} />
        <WhatIsEmbsSection data={data.whatIsEmbs} />
        <WhatWeDoSection data={data.whatWeDo} />
        <BlackboardSection data={data.blackboard} />
      </main>
    </>
  );
}
