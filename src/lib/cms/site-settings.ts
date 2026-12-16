import type { PartnerLogo, SiteSettings } from "@/lib/cms/types";
import { sanityFetch } from "@/lib/sanity/client";
import { mapSiteSettings, type RawSiteSettings } from "@/lib/sanity/mappers";
import { SANITY_TAGS, SITE_SETTINGS_QUERY } from "@/lib/sanity/queries";

export const PORTAL_URL = "https://portal.embs.ieeecusb.org";

export const CHAPTER_PARTNER_LOGOS: Record<string, PartnerLogo> = {
  sbme: {
    id: "sbme",
    name: "Systems & Biomedical Engineering Department",
    alt: "SBME Cairo University",
    logoSrc: "/images/sbme-logo-2.png",
    width: 165,
    height: 98,
  },
  cairoUniversity: {
    id: "cairo-university",
    name: "Cairo University",
    alt: "Cairo University",
    logoSrc: "/images/cairo-university-logo.png",
    width: 100,
    height: 128,
  },
  engineeringFaculty: {
    id: "engineering-faculty",
    name: "Faculty of Engineering, Cairo University",
    alt: "Faculty of Engineering, Cairo University",
    logoSrc: "/images/engineering-faculty-logo.png",
    width: 104,
    height: 104,
  },
  cubes: {
    id: "cubes",
    name: "CUBES Summit",
    alt: "CUBES",
    logoSrc: "/images/cubes-logo.png",
    width: 165,
    height: 49,
  },
  gesca: {
    id: "gesca",
    name: "GESCA",
    alt: "GESCA",
    logoSrc: "/images/gesca-silver.jpeg",
    width: 116,
    height: 116,
    square: true,
  },
  ieeeEmbs: {
    id: "ieee-embs",
    name: "IEEE EMBS Cairo University",
    alt: "IEEE EMBS",
    logoSrc: "/ieee-embs-logo.png",
    width: 133,
    height: 52,
  },
};

const DEFAULT_SITE_SETTINGS: SiteSettings = {
  siteTitle: "IEEE EMBS Cairo University",
  defaultSeoDescription:
    "IEEE Engineering in Medicine and Biology Society, Cairo University Student Branch Chapter: building biomedical systems and research.",
  currentSeasonLabel: "Season 26/27",
  portalUrl: PORTAL_URL,
  primaryEmail: "contact@embs.ieeecusb.org",
  brandLogo: {
    src: "/ieee-embs-logo.png",
    alt: "IEEE Cairo University EMBS",
    width: 102,
    height: 40,
  },
  navLinks: [
    { href: "/", label: "Home" },
    { href: "/about", label: "About" },
    { href: "/committees", label: "Committees" },
    { href: "/events", label: "Events" },
    { href: "/activities", label: "Activities" },
    { href: "/leaderboards", label: "Leaderboards" },
    { href: "/contact", label: "Contact" },
  ],
  headerCta: {
    label: "Member Portal",
    href: PORTAL_URL,
    external: true,
  },
  headerPromo: {
    enabled: false,
    scope: "home-only",
    title: "CUBES Summit 2027 registration is open",
    ctaLabel: "Register now",
    ctaHref: "/events/cubes",
  },
  footerDescription:
    "IEEE Engineering in Medicine and Biology Society, Cairo University Student Branch Chapter. Faculty of Engineering, Giza, Egypt.",
  footerChapterHeading: "Chapter",
  footerChapterLinks: [
    { href: "/about", label: "About Us" },
    { href: "/committees", label: "Committees" },
    { href: "/events", label: "Events" },
    { href: "/activities", label: "Activities" },
    { href: "/leaderboards", label: "Leaderboards" },
    { href: "/contact", label: "Contact Us" },
  ],
  footerExternalHeading: "IEEE & Portal",
  footerExternalLinks: [
    { href: PORTAL_URL, label: "Member & HR Portal", external: true },
    { href: "https://www.embs.org", label: "IEEE EMBS Global", external: true },
    { href: "https://www.ieee.org", label: "IEEE.org", external: true },
    {
      href: "https://www.ieee.org/security-privacy.html",
      label: "IEEE Privacy Policy",
      external: true,
    },
    {
      href: "https://www.ieee.org/about/corporate/governance/p9-26.html",
      label: "Non-Discrimination Policy",
      external: true,
    },
  ],
  footerLegalLeft: "IEEE EMBS Cairo University Student Branch Chapter",
  footerLegalRight: "embs.ieeecusb.org · portal.embs.ieeecusb.org",
  socials: [
    {
      id: "linkedin",
      platform: "LinkedIn",
      handle: "IEEE EMBS Cairo University",
      href: "https://www.linkedin.com/company/ieee-engineering-in-medicine-and-biology-society-cairo-university-chapter",
      showOnAbout: true,
      showOnContact: true,
    },
    {
      id: "instagram",
      platform: "Instagram",
      handle: "@ieee_embs_cusb",
      href: "https://www.instagram.com/ieee_embs_cusb",
      showOnAbout: true,
      showOnContact: true,
    },
    {
      id: "youtube",
      platform: "YouTube",
      handle: "@ieee_embs_cusb",
      href: "https://www.youtube.com/@ieee_embs_cusb",
      showOnAbout: true,
      showOnContact: true,
    },
    {
      id: "linktree",
      platform: "Linktree",
      handle: "linktr.ee/ieee_embs_cusb",
      href: "https://linktr.ee/ieee_embs_cusb",
      showOnAbout: true,
      showOnContact: true,
    },
    {
      id: "portal",
      platform: "Member Portal",
      handle: "portal.embs.ieeecusb.org",
      href: PORTAL_URL,
      showOnAbout: false,
      showOnContact: true,
    },
  ],
  recruitment: {
    isOpen: false,
    cycleLabel: "Member Recruitment",
    ctaLabel: "Join the chapter",
    activeFormUrl: null,
    closedHeading: "Recruitment is currently closed",
    closedMessage:
      "Applications for committee heads, members, and workshops open at set windows during the academic year. Explore our committees or follow our channels to hear first when the next form opens.",
    secondaryHref: "/committees",
    secondaryLabel: "Explore committees",
  },
};

export function getSiteSettingsSync(): SiteSettings {
  return DEFAULT_SITE_SETTINGS;
}

export async function getSiteSettings(): Promise<SiteSettings> {
  const raw = await sanityFetch<RawSiteSettings>({
    query: SITE_SETTINGS_QUERY,
    tags: [SANITY_TAGS.siteSettings],
  });
  return mapSiteSettings(raw, DEFAULT_SITE_SETTINGS);
}
