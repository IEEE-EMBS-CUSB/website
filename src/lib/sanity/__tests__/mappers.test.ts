import { describe, expect, it } from "vitest";
import {
  buildEventHeroScrims,
  buildPageBannerScrim,
  DEFAULT_BANNER_GRADIENT_HEX,
} from "@/lib/banner-scrim";
import { getHomePageData } from "@/lib/cms/home";
import { getSiteSettingsSync } from "@/lib/cms/site-settings";
import { hotspotToObjectPosition } from "@/lib/sanity/image";
import {
  mapAboutPage,
  mapContactPage,
  mapEventDocument,
  mapEventsPage,
  mapHomePage,
  mapSiteSettings,
} from "@/lib/sanity/mappers";
import { getRevalidationTagsForDocument, SANITY_TAGS } from "@/lib/sanity/queries";

const SANITY_IMAGE_STUB = {
  asset: {
    _id: "image-abc123-1600x900-jpg",
    url: "https://cdn.sanity.io/images/1w7c1fvd/production/abc123-1600x900.jpg",
    metadata: { dimensions: { width: 1600, height: 900 } },
  },
  hotspot: { x: 0.68, y: 0.45, width: 0.5, height: 0.5 },
  alt: "Keynote speaker on stage",
};

describe("Sanity helpers & mappers", () => {
  it("converts Sanity image hotspots into CSS object-position percentages", () => {
    expect(hotspotToObjectPosition({ x: 0.68, y: 0.45 })).toBe("68% 45%");
    expect(hotspotToObjectPosition({ x: 1.4, y: -0.2 })).toBe("100% 0%");
    expect(hotspotToObjectPosition(null)).toBeUndefined();
  });

  it("maps SiteSettings with recruitment config and falls back for missing fields", () => {
    const fallback = getSiteSettingsSync();
    const mapped = mapSiteSettings(
      {
        siteTitle: "IEEE EMBS CUSB",
        currentSeasonLabel: "Season 27/28",
        recruitment: {
          isOpen: true,
          cycleLabel: "Heads Recruitment",
          ctaLabel: "Apply as Head",
          activeFormUrl: "https://forms.gle/heads-27",
        },
        headerPromo: {
          enabled: true,
          scope: "sitewide",
          title: "Heads Recruitment is open",
          ctaLabel: "Apply now",
          ctaHref: "/join",
        },
      },
      fallback
    );

    expect(mapped.siteTitle).toBe("IEEE EMBS CUSB");
    expect(mapped.currentSeasonLabel).toBe("Season 27/28");
    expect(mapped.recruitment.isOpen).toBe(true);
    expect(mapped.recruitment.activeFormUrl).toBe("https://forms.gle/heads-27");
    expect(mapped.headerPromo?.enabled).toBe(true);
    expect(mapped.headerPromo?.scope).toBe("sitewide");
    expect(mapped.navLinks.length).toBe(fallback.navLinks.length);
  });

  it("maps an Event document and its Page Builder sections including hotspots and sponsors", () => {
    const mapped = mapEventDocument({
      _id: "event-cubes-2027",
      title: "CUBES 2027",
      slug: "cubes-2027",
      status: "ongoing",
      format: "Flagship Summit",
      tagline: "Cairo University biomedical engineering summit.",
      summary: "Full-day summit.",
      dateLabel: "Mar 14, 2027",
      timeLabel: "10:00 AM - 6:00 PM",
      venue: "Grand Hall",
      platformEventSlug: "cubes-2027",
      registrationUrl: " https://events.embs.ieeecusb.org/cubes-2027 ",
      coverImage: SANITY_IMAGE_STUB,
      headerImage: SANITY_IMAGE_STUB,
      showEmbsLogoInHeader: false,
      headerLogos: [
        {
          _type: "eventHeaderLogo",
          _key: "hdr-custom-1",
          name: "CUBES",
          href: "#top",
          logo: SANITY_IMAGE_STUB,
        },
        {
          _type: "eventHeaderPartnerLogo",
          _key: "hdr-partner-1",
          hrefOverride: "https://sbme.cu.edu.eg",
          partner: {
            _id: "partner-sbme",
            name: "SBME Department",
            href: "https://eng.cu.edu.eg",
            logo: SANITY_IMAGE_STUB,
          },
        },
      ],
      showRegistration: true,
      sections: [
        {
          _type: "overviewBlock",
          _key: "ov-1",
          showInNav: true,
          navLabel: "Intro",
          heading: "Event recap",
          paragraphs: ["Paragraph one."],
          showHighlights: true,
          highlights: [
            { _key: "h-1", title: "Keynotes", description: "Clinical speakers." },
          ],
        },
        {
          _type: "galleryBlock",
          _key: "gal-1",
          showInNav: false,
          heading: "Gallery",
          photos: [{ ...SANITY_IMAGE_STUB, _key: "p-1", caption: "Main hall" }],
        },
        {
          _type: "sponsorsBlock",
          _key: "sp-1",
          sponsors: [
            {
              _key: "s-1",
              tier: "Academic Partner",
              partner: {
                _id: "partner-sbme",
                name: "SBME Department",
                logo: SANITY_IMAGE_STUB,
              },
            },
          ],
        },
      ],
    });

    expect(mapped).not.toBeNull();
    expect(mapped?.slug).toBe("cubes-2027");
    expect(mapped?.registrationUrl).toBe(
      "https://events.embs.ieeecusb.org/cubes-2027"
    );
    expect(mapped?.coverImage.objectPosition).toBe("68% 45%");
    expect(mapped?.branding.headerImageWidth).toBe(1600);
    expect(mapped?.branding.headerImageHeight).toBe(900);
    expect(mapped?.branding.heroLayout).toBe("auto");
    expect(mapped?.header?.showEmbsLogo).toBe(false);
    expect(mapped?.header?.logos).toHaveLength(2);
    expect(mapped?.header?.logos[0]).toMatchObject({
      id: "hdr-custom-1",
      name: "CUBES",
      href: "#top",
    });
    expect(mapped?.header?.logos[1]).toMatchObject({
      id: "hdr-partner-1",
      name: "SBME Department",
      href: "https://sbme.cu.edu.eg",
    });
    expect(mapped?.sections).toHaveLength(3);
    expect(mapped?.sections[0]._type).toBe("overviewBlock");
    expect(mapped?.sections[0].showInNav).toBe(true);
    expect(mapped?.sections[0].navLabel).toBe("Intro");
    expect(mapped?.sections[1]._type).toBe("galleryBlock");
    expect(mapped?.sections[1].showInNav).toBe(false);
    expect(mapped?.sections[2]._type).toBe("sponsorsBlock");
  });

  it("omits the /events ongoing banner when no Sanity event is ongoing", () => {
    const mapped = mapEventsPage(
      {
        page: {
          title: "Events",
          subtitle: "Upcoming talks",
          showStatusFilters: true,
        },
        events: [
          {
            _id: "event-past",
            title: "Archive Summit",
            slug: "archive-summit",
            status: "past",
            tagline: "Archived edition.",
            summary: "Archived summary.",
            dateLabel: "Mar 2026",
            timeLabel: "Full day",
            venue: "Grand Hall",
            coverImage: SANITY_IMAGE_STUB,
            sections: [],
          },
        ],
      },
      {
        title: "Fallback",
        subtitle: "Fallback",
        seoTitle: "Events",
        seoDescription: "Events",
        listHeading: "Events",
        listSubtitle: "All events",
        showStatusFilters: true,
        ongoingBanner: null,
        events: [],
        bottomCta: {
          enabled: true,
          heading: "Sponsor",
          body: "Reach out",
          primaryAction: { label: "Contact", href: "/contact" },
        },
      }
    );

    expect(mapped.ongoingBanner).toBeNull();
    expect(mapped.events).toHaveLength(1);
    expect(mapped.events[0].slug).toBe("archive-summit");
  });

  it("propagates poster dimensions and heroLayout into ongoingBanner", () => {
    const posterImage = {
      asset: {
        _id: "image-poster-819x1024-jpg",
        url: "https://cdn.sanity.io/images/1w7c1fvd/production/poster-819x1024.jpg",
        metadata: { dimensions: { width: 819, height: 1024 } },
      },
      alt: "CUBES poster",
    };

    const mapped = mapEventsPage(
      {
        page: { title: "Events", subtitle: "Upcoming" },
        events: [
          {
            _id: "event-poster",
            title: "Poster Summit",
            slug: "poster-summit",
            status: "ongoing",
            tagline: "Instagram 4:5 poster.",
            summary: "Summary.",
            dateLabel: "Mar 2027",
            timeLabel: "Full day",
            venue: "Main Hall",
            coverImage: posterImage,
            heroLayout: "poster",
            sections: [],
          },
        ],
      },
      {
        title: "Fallback",
        subtitle: "Fallback",
        seoTitle: "Events",
        seoDescription: "Events",
        listHeading: "Events",
        listSubtitle: "All events",
        showStatusFilters: true,
        ongoingBanner: null,
        events: [],
        bottomCta: {
          enabled: true,
          heading: "Sponsor",
          body: "Reach out",
          primaryAction: { label: "Contact", href: "/contact" },
        },
      }
    );

    expect(mapped.ongoingBanner?.imageWidth).toBe(819);
    expect(mapped.ongoingBanner?.imageHeight).toBe(1024);
    expect(mapped.ongoingBanner?.layout).toBe("poster");
  });

  it("maps Sanity webhook document types to precise cache tags", () => {
    expect(getRevalidationTagsForDocument("event", "cubes")).toEqual([
      SANITY_TAGS.eventsPage,
      SANITY_TAGS.event("cubes"),
    ]);
    expect(getRevalidationTagsForDocument("homePage")).toEqual([
      SANITY_TAGS.homePage,
      SANITY_TAGS.siteSettings,
    ]);
    expect(getRevalidationTagsForDocument("committee")).toEqual([
      SANITY_TAGS.committeesPage,
    ]);
    expect(getRevalidationTagsForDocument("partner")).toEqual([
      SANITY_TAGS.homePage,
      SANITY_TAGS.aboutPage,
      SANITY_TAGS.eventsPage,
    ]);
  });

  it("builds top bleed banner gradient scrims from custom hex colors and falls back safely", () => {
    const purpleScrim = buildPageBannerScrim("bottom", "#772583");
    expect(purpleScrim.backgroundColor).toBe("#772583");
    expect(purpleScrim.backgroundImage).toContain("rgba(119,37,131,0.92)");

    const invalidFallback = buildPageBannerScrim("left", "not-a-hex");
    expect(invalidFallback.backgroundColor).toBe(DEFAULT_BANNER_GRADIENT_HEX);
    expect(invalidFallback.backgroundImage).toContain("rgba(0,22,48,0.94)");

    const eventScrims = buildEventHeroScrims("#004b52");
    expect(eventScrims.backgroundColor).toBe("#004b52");
    expect(eventScrims.vertical).toContain("rgba(0,75,82,0.88)");
    expect(eventScrims.horizontal).toContain("rgba(0,75,82,0.52)");
  });

  it("uses per-page social overrides on About and Contact when configured", () => {
    const settings = getSiteSettingsSync();

    const aboutMapped = mapAboutPage(
      {
        title: "About",
        followSocials: [
          {
            _key: "fb",
            platform: "Facebook",
            handle: "@ieee.embs.cu",
            href: "https://facebook.com/ieee.embs.cu",
          },
        ],
      },
      {
        seasonLabel: settings.currentSeasonLabel,
        title: "About",
        subtitle: "Subtitle",
        banner: null,
        story: { pullHeading: "Pull", affiliationLabel: "Aff", paragraphs: ["P"] },
        mission: { heading: "Mission", body: "M" },
        vision: { heading: "Vision", body: "V" },
        boardSection: { enabled: true, heading: "Board", subtitle: "S", cta: null, members: [] },
        followSection: { enabled: true, heading: "Follow", subtitle: "S", socials: [] },
        roots: [],
      },
      settings
    );
    expect(aboutMapped.followSection.socials).toHaveLength(1);
    expect(aboutMapped.followSection.socials[0].platform).toBe("Facebook");

    const contactMapped = mapContactPage(
      {
        title: "Contact",
        contactSocials: [
          {
            _key: "gh",
            platform: "GitHub",
            handle: "IEEE-EMBS-CUSB",
            href: "https://github.com/IEEE-EMBS-CUSB",
          },
        ],
      },
      {
        title: "Contact",
        subtitle: "Sub",
        seoDescription: "SEO",
        banner: null,
        formHeading: "Send",
        formSubtitle: "Sub",
        directContactHeading: "Direct",
        directContactBody: "Body",
        socialsHeading: "Follow",
        primaryEmail: settings.primaryEmail,
        campusLocation: "Cairo",
        campusDetail: "Giza",
        inquiryTopics: ["General"],
        socials: [],
      },
      settings
    );
    expect(contactMapped.socials).toHaveLength(1);
    expect(contactMapped.socials[0].platform).toBe("GitHub");
  });

  it("maps photo-only DNA helix moments without title, tag, route, or alt text", async () => {
    const fallback = await getHomePageData();
    const mapped = mapHomePage(
      {
        helixMoments: [
          {
            _key: "bulk-1",
            image: {
              asset: SANITY_IMAGE_STUB.asset,
              hotspot: SANITY_IMAGE_STUB.hotspot,
            },
          },
          {
            _key: "labeled-2",
            title: "CUBES Keynote",
            tag: "Summit",
            route: "/events/cubes",
            image: SANITY_IMAGE_STUB,
          },
        ],
      },
      fallback
    );

    expect(mapped.hero.moments).toHaveLength(2);
    expect(mapped.hero.moments[0]).toMatchObject({
      title: undefined,
      tag: undefined,
      route: undefined,
      objectPosition: "68% 45%",
    });
    expect(mapped.hero.moments[0].img).toBeTruthy();
    expect(mapped.hero.moments[0].previewImg).toBeTruthy();
    expect(mapped.hero.moments[0].alt).toBeTruthy();
    expect(mapped.hero.moments[1]).toMatchObject({
      title: "CUBES Keynote",
      tag: "Summit",
      route: "/events/cubes",
      alt: "Keynote speaker on stage",
    });
  });

  it("maps What we do polaroid cards at high resolution with square crop and hotspot", async () => {
    const prevProjectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
    process.env.NEXT_PUBLIC_SANITY_PROJECT_ID = "1w7c1fvd";
    try {
      const fallback = await getHomePageData();
      const mapped = mapHomePage(
        {
          whatWeDoCards: [
            {
              _key: "card-events",
              caption: "Events",
              route: "/events",
              image: SANITY_IMAGE_STUB,
            },
          ],
        },
        fallback
      );

      expect(mapped.whatWeDo.cards).toHaveLength(1);
      expect(mapped.whatWeDo.cards[0].img).toContain("w=1200");
      expect(mapped.whatWeDo.cards[0].img).toContain("h=1200");
      expect(mapped.whatWeDo.cards[0].img).toContain("fit=crop");
      expect(mapped.whatWeDo.cards[0].img).toContain("q=92");
      expect(mapped.whatWeDo.cards[0].objectPosition).toBe("68% 45%");
    } finally {
      if (prevProjectId === undefined) {
        delete process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
      } else {
        process.env.NEXT_PUBLIC_SANITY_PROJECT_ID = prevProjectId;
      }
    }
  });
});
