import type {
  AboutPageData,
  AccordionPillar,
  ActivitiesPageData,
  ActivityShowcaseItem,
  BlackboardAction,
  BoardAccentTone,
  BoardMember,
  BrandAccentTone,
  ChapterMoment,
  CommitteeItem,
  CommitteesPageData,
  CommitteeTrackSection,
  ContactPageData,
  CtaBannerConfig,
  CtaLink,
  EventAgendaItem,
  EventDocument,
  EventFaqItem,
  EventGalleryPhoto,
  EventHeaderLogo,
  EventHeroLayout,
  EventHighlightPillar,
  EventSectionBlock,
  EventsPageData,
  EventSpeaker,
  EventSponsor,
  EventStatus,
  HeroNodeClickBehavior,
  HomePageData,
  PageBannerConfig,
  PartnerLogo,
  PromoBannerConfig,
  SiteSettings,
  SocialChannel,
  StickyNoteItem,
  WireCardItem,
} from "@/lib/cms/types";
import {
  getImageDimensions,
  hotspotToObjectPosition,
  resolveMediaAsset,
  type SanityImageField,
  urlForImage,
} from "./image";

/* ── Raw Sanity Shapes ─────────────────────────────────────────────────────────────── */

interface RawCtaLink {
  label?: string | null;
  href?: string | null;
  external?: boolean | null;
}

interface RawCtaBanner {
  enabled?: boolean | null;
  surface?: string | null;
  logo?: SanityImageField | null;
  heading?: string | null;
  body?: string | null;
  primaryAction?: RawCtaLink | null;
  secondaryAction?: RawCtaLink | null;
}

interface RawPageBanner {
  enabled?: boolean | null;
  title?: string | null;
  subtitle?: string | null;
  image?: SanityImageField | null;
  scrimDirection?: string | null;
  gradientColor?: string | null;
  logo?: SanityImageField | null;
  logoInvert?: boolean | null;
  cta?: RawCtaLink | null;
}

interface RawPromoBanner {
  enabled?: boolean | null;
  scope?: string | null;
  title?: string | null;
  description?: string | null;
  ctaLabel?: string | null;
  ctaHref?: string | null;
  external?: boolean | null;
  image?: SanityImageField | null;
}

interface RawPartner {
  _id?: string | null;
  name?: string | null;
  href?: string | null;
  square?: boolean | null;
  logo?: SanityImageField | null;
}

interface RawSocialChannel {
  _key?: string | null;
  platform?: string | null;
  handle?: string | null;
  href?: string | null;
  showOnAbout?: boolean | null;
  showOnContact?: boolean | null;
}

export interface RawSiteSettings {
  siteTitle?: string | null;
  defaultSeoDescription?: string | null;
  currentSeasonLabel?: string | null;
  portalUrl?: string | null;
  primaryEmail?: string | null;
  brandLogo?: SanityImageField | null;
  navLinks?: RawCtaLink[] | null;
  headerCta?: RawCtaLink | null;
  headerPromo?: RawPromoBanner | null;
  footerDescription?: string | null;
  footerChapterHeading?: string | null;
  footerChapterLinks?: RawCtaLink[] | null;
  footerExternalHeading?: string | null;
  footerExternalLinks?: RawCtaLink[] | null;
  footerLegalLeft?: string | null;
  footerLegalRight?: string | null;
  recruitment?: {
    isOpen?: boolean | null;
    cycleLabel?: string | null;
    ctaLabel?: string | null;
    activeFormUrl?: string | null;
    closedHeading?: string | null;
    closedMessage?: string | null;
    secondaryHref?: string | null;
    secondaryLabel?: string | null;
  } | null;
  socials?: RawSocialChannel[] | null;
}

export interface RawHomePage {
  heroTaglineLines?: string[] | null;
  heroHeadlinePrefix?: string | null;
  heroHeadlineEmphasis?: string | null;
  helixNodeClickBehavior?: string | null;
  helixMoments?: Array<{
    _key?: string | null;
    title?: string | null;
    tag?: string | null;
    route?: string | null;
    image?: SanityImageField | null;
  }> | null;
  heroCornerPromo?: RawPromoBanner | null;
  belowHeroPromo?: RawPromoBanner | null;
  trustedByEnabled?: boolean | null;
  trustedByHeading?: string | null;
  trustedByPartners?: Array<RawPartner | null> | null;
  whatIsEmbsEnabled?: boolean | null;
  whatIsEmbsHeading?: string | null;
  whatIsEmbsDefaultLetter?: string | null;
  whatIsEmbsPillars?: Array<{
    _key?: string | null;
    letter?: string | null;
    rest?: string | null;
    description?: string | null;
    image?: SanityImageField | null;
  }> | null;
  whatWeDoEnabled?: boolean | null;
  whatWeDoHeading?: string | null;
  whatWeDoCards?: Array<{
    _key?: string | null;
    caption?: string | null;
    route?: string | null;
    image?: SanityImageField | null;
  }> | null;
  blackboardEnabled?: boolean | null;
  blackboardStickyNotes?: Array<{
    _key?: string | null;
    lines?: string[] | null;
    tone?: string | null;
  }> | null;
  blackboardBeforeImage?: SanityImageField | null;
  blackboardAfterImage?: SanityImageField | null;
  blackboardActions?: Array<{
    _key?: string | null;
    label?: string | null;
    href?: string | null;
    external?: boolean | null;
    primary?: boolean | null;
  }> | null;
}

interface RawBoardMember {
  _id?: string | null;
  name?: string | null;
  role?: string | null;
  bio?: string | null;
  accent?: string | null;
  photo?: SanityImageField | null;
  linkedinUrl?: string | null;
  email?: string | null;
}

export interface RawAboutPage {
  title?: string | null;
  subtitle?: string | null;
  banner?: RawPageBanner | null;
  storyPullHeading?: string | null;
  affiliationLabel?: string | null;
  storyParagraphs?: string[] | null;
  institutionalRoots?: Array<RawPartner | null> | null;
  missionHeading?: string | null;
  missionBody?: string | null;
  visionHeading?: string | null;
  visionBody?: string | null;
  boardEnabled?: boolean | null;
  boardHeading?: string | null;
  boardSubtitle?: string | null;
  boardCta?: RawCtaLink | null;
  advisorHeading?: string | null;
  advisors?: Array<RawBoardMember | null> | null;
  boardMembers?: Array<RawBoardMember | null> | null;
  honoraryBoardHeading?: string | null;
  honoraryBoardMembers?: Array<RawBoardMember | null> | null;
  followEnabled?: boolean | null;
  followHeading?: string | null;
  followSubtitle?: string | null;
  followSocials?: RawSocialChannel[] | null;
}

export interface RawCommitteesPage {
  title?: string | null;
  subtitle?: string | null;
  seoDescription?: string | null;
  banner?: RawPageBanner | null;
  tracks?: Array<{
    _id?: string | null;
    label?: string | null;
    slug?: string | null;
    description?: string | null;
    accentTone?: string | null;
    committees?: Array<{
      _id?: string | null;
      name?: string | null;
      slug?: string | null;
      lead?: string | null;
      description?: string | null;
      image?: SanityImageField | null;
    } | null> | null;
  } | null> | null;
  bottomCta?: RawCtaBanner | null;
}

export interface RawActivitiesPage {
  title?: string | null;
  subtitle?: string | null;
  seoDescription?: string | null;
  banner?: RawPageBanner | null;
  activities?: Array<{
    _id?: string | null;
    title?: string | null;
    summary?: string | null;
    highlights?: string[] | null;
    image?: SanityImageField | null;
  } | null> | null;
  bottomCta?: RawCtaBanner | null;
}

export interface RawContactPage {
  title?: string | null;
  subtitle?: string | null;
  seoDescription?: string | null;
  banner?: RawPageBanner | null;
  formHeading?: string | null;
  formSubtitle?: string | null;
  inquiryTopics?: string[] | null;
  directContactHeading?: string | null;
  directContactBody?: string | null;
  primaryEmailOverride?: string | null;
  campusLocation?: string | null;
  campusDetail?: string | null;
  socialsHeading?: string | null;
  contactSocials?: RawSocialChannel[] | null;
}

export interface RawEventDocument {
  _id?: string | null;
  title?: string | null;
  slug?: string | null;
  status?: string | null;
  startDate?: string | null;
  format?: string | null;
  tagline?: string | null;
  summary?: string | null;
  dateLabel?: string | null;
  timeLabel?: string | null;
  venue?: string | null;
  locationUrl?: string | null;
  registrationUrl?: string | null;
  platformEventSlug?: string | null;
  coverImage?: SanityImageField | null;
  headerImage?: SanityImageField | null;
  heroLayout?: string | null;
  logo?: SanityImageField | null;
  gradientColor?: string | null;
  accentColor?: string | null;
  showBackLink?: boolean | null;
  showLogo?: boolean | null;
  showRegistration?: boolean | null;
  showLogistics?: boolean | null;
  showEmbsLogoInHeader?: boolean | null;
  headerLogos?: Array<Record<string, unknown>> | null;
  sections?: Array<Record<string, unknown>> | null;
}

export interface RawEventsPageBundle {
  page?: {
    title?: string | null;
    subtitle?: string | null;
    seoTitle?: string | null;
    seoDescription?: string | null;
    featuredOngoingEvent?: RawEventDocument | null;
    listHeading?: string | null;
    listSubtitle?: string | null;
    showStatusFilters?: boolean | null;
    bottomCta?: RawCtaBanner | null;
  } | null;
  events?: RawEventDocument[] | null;
}

/* ── Shared Field Helpers ──────────────────────────────────────────────────────────── */

const VALID_PLATFORMS = new Set<SocialChannel["platform"]>([
  "LinkedIn",
  "Instagram",
  "YouTube",
  "Facebook",
  "X",
  "TikTok",
  "GitHub",
  "Discord",
  "Linktree",
  "Member Portal",
  "Website",
]);

function mapSocialChannels(
  rawList: RawSocialChannel[] | null | undefined
): SocialChannel[] {
  return (rawList ?? [])
    .filter(
      (
        item
      ): item is RawSocialChannel & { platform: SocialChannel["platform"] } =>
        Boolean(
          item?.platform &&
            VALID_PLATFORMS.has(item.platform as SocialChannel["platform"]) &&
            item.handle?.trim() &&
            item.href?.trim()
        )
    )
    .map(
      (item, idx): SocialChannel => ({
        id: item._key || `${item.platform.toLowerCase()}-${idx}`,
        platform: item.platform,
        handle: item.handle!.trim(),
        href: item.href!.trim(),
        showOnAbout: item.showOnAbout ?? true,
        showOnContact: item.showOnContact ?? true,
      })
    );
}

const VALID_BRAND_ACCENTS = new Set<BrandAccentTone>([
  "teal",
  "purple",
  "blue",
  "gold",
]);

const VALID_BOARD_ACCENTS = new Set<BoardAccentTone>([
  "gold",
  "teal",
  "lilac",
  "sky",
  "emerald",
  "rose",
]);

const VALID_EVENT_STATUS = new Set<EventStatus>([
  "ongoing",
  "upcoming",
  "past",
]);

function nonEmpty(value: string | null | undefined, fallback: string): string {
  const trimmed = value?.trim();
  return trimmed ? trimmed : fallback;
}

function mapCtaLink(raw?: RawCtaLink | null): CtaLink | null {
  if (!raw?.label?.trim() || !raw?.href?.trim()) return null;
  return {
    label: raw.label.trim(),
    href: raw.href.trim(),
    external: Boolean(raw.external),
  };
}

function mapCtaBanner(
  raw: RawCtaBanner | null | undefined,
  fallback: CtaBannerConfig
): CtaBannerConfig {
  if (!raw) return fallback;
  const primary = mapCtaLink(raw.primaryAction) ?? fallback.primaryAction;
  const secondary = mapCtaLink(raw.secondaryAction);
  const logo = resolveMediaAsset(raw.logo, { width: 240 });
  return {
    enabled: raw.enabled ?? fallback.enabled,
    surface: raw.surface === "white" ? "white" : "paper",
    logo,
    heading: nonEmpty(raw.heading, fallback.heading),
    body: nonEmpty(raw.body, fallback.body),
    primaryAction: primary,
    secondaryAction: secondary,
  };
}

function mapPageBanner(
  raw: RawPageBanner | null | undefined,
  fallback: PageBannerConfig | null
): PageBannerConfig | null {
  if (!raw) return fallback;
  if (!raw.enabled) return null;

  const imageSrc = urlForImage(raw.image, { width: 1920, quality: 82 });
  if (!imageSrc) return fallback;

  const logoSrc = urlForImage(raw.logo, { width: 320 });
  const cta = mapCtaLink(raw.cta);

  return {
    title: nonEmpty(raw.title, fallback?.title ?? ""),
    subtitle: nonEmpty(raw.subtitle, fallback?.subtitle ?? ""),
    imageSrc,
    imageAlt: raw.image?.alt?.trim() || fallback?.imageAlt || raw.title || "",
    imagePosition:
      hotspotToObjectPosition(raw.image?.hotspot) ?? fallback?.imagePosition,
    logoSrc: logoSrc ?? undefined,
    logoAlt: raw.logo?.alt?.trim() || undefined,
    logoInvert: raw.logoInvert ?? true,
    ctaHref: cta?.href,
    ctaLabel: cta?.label,
    ctaExternal: cta?.external,
    scrimDirection: raw.scrimDirection === "left" ? "left" : "bottom",
    gradientColor: raw.gradientColor?.trim() || fallback?.gradientColor,
  };
}

function mapPromoBanner(
  raw: RawPromoBanner | null | undefined,
  fallback: PromoBannerConfig | null
): PromoBannerConfig | null {
  if (!raw) return fallback;
  if (!raw.enabled) {
    return {
      enabled: false,
      scope: raw.scope === "sitewide" ? "sitewide" : "home-only",
      title: raw.title?.trim() || fallback?.title || "",
      description: raw.description?.trim() || fallback?.description,
      ctaLabel: raw.ctaLabel?.trim() || fallback?.ctaLabel || "",
      ctaHref: raw.ctaHref?.trim() || fallback?.ctaHref || "/",
      external: Boolean(raw.external),
      image: resolveMediaAsset(raw.image, {
        width: 1400,
        fallback: fallback?.image ?? undefined,
      }),
    };
  }

  if (!raw.title?.trim() || !raw.ctaLabel?.trim() || !raw.ctaHref?.trim()) {
    return fallback;
  }

  return {
    enabled: true,
    scope: raw.scope === "sitewide" ? "sitewide" : "home-only",
    title: raw.title.trim(),
    description: raw.description?.trim() || undefined,
    ctaLabel: raw.ctaLabel.trim(),
    ctaHref: raw.ctaHref.trim(),
    external: Boolean(raw.external),
    image: resolveMediaAsset(raw.image, {
      width: 1400,
      fallback: fallback?.image ?? undefined,
    }),
  };
}

function mapPartner(raw: RawPartner | null | undefined): PartnerLogo | null {
  if (!raw?.name?.trim()) return null;
  const logoSrc = urlForImage(raw.logo, { width: 360 });
  if (!logoSrc) return null;

  const dims = getImageDimensions(raw.logo);
  return {
    id: raw._id || raw.name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
    name: raw.name.trim(),
    logoSrc,
    alt: raw.logo?.alt?.trim() || raw.name.trim(),
    width: dims.width ?? (raw.square ? 116 : 160),
    height: dims.height ?? (raw.square ? 116 : 80),
    href: raw.href?.trim() || undefined,
    square: Boolean(raw.square),
  };
}

function deriveInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter((word) => /^[A-Za-z]/.test(word));
  if (parts.length === 0) return "EM";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

/* ── Page & Document Mappers ───────────────────────────────────────────────────────── */

export function mapSiteSettings(
  raw: RawSiteSettings | null,
  fallback: SiteSettings
): SiteSettings {
  if (!raw) return fallback;

  const navLinks = (raw.navLinks ?? [])
    .map(mapCtaLink)
    .filter((link): link is CtaLink => link !== null);
  const footerChapterLinks = (raw.footerChapterLinks ?? [])
    .map(mapCtaLink)
    .filter((link): link is CtaLink => link !== null);
  const footerExternalLinks = (raw.footerExternalLinks ?? [])
    .map(mapCtaLink)
    .filter((link): link is CtaLink => link !== null);

  const socials = mapSocialChannels(raw.socials);

  const brandLogo =
    resolveMediaAsset(raw.brandLogo, {
      width: 1200,
      fallback: fallback.brandLogo,
    }) ?? fallback.brandLogo;

  const r = raw.recruitment;
  const recruitment = r
    ? {
        isOpen: Boolean(r.isOpen),
        cycleLabel: r.cycleLabel?.trim() || fallback.recruitment.cycleLabel,
        ctaLabel: nonEmpty(r.ctaLabel, fallback.recruitment.ctaLabel),
        activeFormUrl: r.activeFormUrl?.trim() || null,
        closedHeading: nonEmpty(
          r.closedHeading,
          fallback.recruitment.closedHeading
        ),
        closedMessage: nonEmpty(
          r.closedMessage,
          fallback.recruitment.closedMessage
        ),
        secondaryHref: nonEmpty(
          r.secondaryHref,
          fallback.recruitment.secondaryHref
        ),
        secondaryLabel: nonEmpty(
          r.secondaryLabel,
          fallback.recruitment.secondaryLabel
        ),
      }
    : fallback.recruitment;

  return {
    siteTitle: nonEmpty(raw.siteTitle, fallback.siteTitle),
    defaultSeoDescription: nonEmpty(
      raw.defaultSeoDescription,
      fallback.defaultSeoDescription
    ),
    currentSeasonLabel: nonEmpty(
      raw.currentSeasonLabel,
      fallback.currentSeasonLabel
    ),
    portalUrl: nonEmpty(raw.portalUrl, fallback.portalUrl),
    primaryEmail: nonEmpty(raw.primaryEmail, fallback.primaryEmail),
    brandLogo,
    navLinks: navLinks.length > 0 ? navLinks : fallback.navLinks,
    headerCta: mapCtaLink(raw.headerCta) ?? fallback.headerCta,
    headerPromo: mapPromoBanner(raw.headerPromo, fallback.headerPromo),
    footerDescription: nonEmpty(
      raw.footerDescription,
      fallback.footerDescription
    ),
    footerChapterHeading: nonEmpty(
      raw.footerChapterHeading,
      fallback.footerChapterHeading
    ),
    footerChapterLinks:
      footerChapterLinks.length > 0
        ? footerChapterLinks
        : fallback.footerChapterLinks,
    footerExternalHeading: nonEmpty(
      raw.footerExternalHeading,
      fallback.footerExternalHeading
    ),
    footerExternalLinks:
      footerExternalLinks.length > 0
        ? footerExternalLinks
        : fallback.footerExternalLinks,
    footerLegalLeft: nonEmpty(raw.footerLegalLeft, fallback.footerLegalLeft),
    footerLegalRight: nonEmpty(raw.footerLegalRight, fallback.footerLegalRight),
    socials: socials.length > 0 ? socials : fallback.socials,
    recruitment,
  };
}

export function mapHomePage(
  raw: RawHomePage | null,
  fallback: HomePageData
): HomePageData {
  if (!raw) return fallback;

  const taglineLines = (raw.heroTaglineLines ?? [])
    .map((line) => line.trim())
    .filter(Boolean);

  const moments = (raw.helixMoments ?? [])
    .map((m, idx): ChapterMoment | null => {
      const img = urlForImage(m.image, { width: 1600, quality: 90 });
      if (!img) return null;
      const previewImg =
        urlForImage(m.image, {
          width: 640,
          height: 640,
          fit: "crop",
          quality: 92,
        }) ?? img;
      const title = m.title?.trim() || undefined;
      const tag = m.tag?.trim() || undefined;
      return {
        img,
        previewImg,
        title,
        tag,
        alt:
          m.image?.alt?.trim() ||
          title ||
          `IEEE EMBS Cairo University moment ${idx + 1}`,
        route: m.route?.trim() || undefined,
        objectPosition: hotspotToObjectPosition(m.image?.hotspot),
      };
    })
    .filter((m): m is ChapterMoment => m !== null);

  const partners = (raw.trustedByPartners ?? [])
    .map(mapPartner)
    .filter((p): p is PartnerLogo => p !== null);

  const pillars = (raw.whatIsEmbsPillars ?? [])
    .map((p, idx): AccordionPillar | null => {
      const img = urlForImage(p.image, { width: 1200, quality: 82 });
      if (!img || !p.letter?.trim() || !p.rest?.trim()) return null;
      return {
        id: p._key || `pillar-${idx}`,
        letter: p.letter.trim(),
        rest: p.rest.trim(),
        description: p.description?.trim() || "",
        img,
        alt: p.image?.alt?.trim() || `${p.letter}${p.rest}`,
        objectPosition: hotspotToObjectPosition(p.image?.hotspot),
      };
    })
    .filter((p): p is AccordionPillar => p !== null);

  const cards = (raw.whatWeDoCards ?? [])
    .map((c): WireCardItem | null => {
      const img = urlForImage(c.image, {
        width: 1200,
        height: 1200,
        fit: "crop",
        quality: 92,
      });
      if (!img || !c.caption?.trim() || !c.route?.trim()) return null;
      return {
        caption: c.caption.trim(),
        route: c.route.trim(),
        img,
        alt: c.image?.alt?.trim() || c.caption.trim(),
        objectPosition: hotspotToObjectPosition(c.image?.hotspot),
      };
    })
    .filter((c): c is WireCardItem => c !== null);

  const stickyNotes = (raw.blackboardStickyNotes ?? [])
    .map((n, idx): StickyNoteItem | null => {
      const lines = (n.lines ?? []).map((l) => l.trim()).filter(Boolean);
      if (lines.length === 0) return null;
      return {
        id: n._key || `note-${idx}`,
        lines,
        tone: n.tone === "lilac" ? "lilac" : "yellow",
      };
    })
    .filter((n): n is StickyNoteItem => n !== null);

  const blackboardActions = (raw.blackboardActions ?? [])
    .map((a): BlackboardAction | null => {
      if (!a.label?.trim() || !a.href?.trim()) return null;
      return {
        label: a.label.trim(),
        href: a.href.trim(),
        external: Boolean(a.external),
        primary: Boolean(a.primary),
      };
    })
    .filter((a): a is BlackboardAction => a !== null);

  const nodeClickBehavior: HeroNodeClickBehavior =
    raw.helixNodeClickBehavior === "navigate" ||
    raw.helixNodeClickBehavior === "none" ||
    raw.helixNodeClickBehavior === "lightbox"
      ? raw.helixNodeClickBehavior
      : (fallback.hero.nodeClickBehavior ?? "lightbox");

  return {
    hero: {
      taglineLines:
        taglineLines.length > 0 ? taglineLines : fallback.hero.taglineLines,
      headlinePrefix: nonEmpty(
        raw.heroHeadlinePrefix,
        fallback.hero.headlinePrefix
      ),
      headlineEmphasis: nonEmpty(
        raw.heroHeadlineEmphasis,
        fallback.hero.headlineEmphasis
      ),
      scrollAriaLabel: fallback.hero.scrollAriaLabel,
      nodeClickBehavior,
      moments: moments.length > 0 ? moments : fallback.hero.moments,
      cornerPromo: mapPromoBanner(raw.heroCornerPromo, fallback.hero.cornerPromo),
    },
    belowHeroPromo: mapPromoBanner(raw.belowHeroPromo, fallback.belowHeroPromo),
    trustedBy: {
      enabled: raw.trustedByEnabled ?? fallback.trustedBy.enabled,
      heading: nonEmpty(raw.trustedByHeading, fallback.trustedBy.heading),
      partners: partners.length > 0 ? partners : fallback.trustedBy.partners,
    },
    whatIsEmbs: {
      enabled: raw.whatIsEmbsEnabled ?? fallback.whatIsEmbs.enabled,
      heading: nonEmpty(raw.whatIsEmbsHeading, fallback.whatIsEmbs.heading),
      defaultActiveLetter: nonEmpty(
        raw.whatIsEmbsDefaultLetter,
        fallback.whatIsEmbs.defaultActiveLetter
      ),
      pillars: pillars.length > 0 ? pillars : fallback.whatIsEmbs.pillars,
    },
    whatWeDo: {
      enabled: raw.whatWeDoEnabled ?? fallback.whatWeDo.enabled,
      heading: nonEmpty(raw.whatWeDoHeading, fallback.whatWeDo.heading),
      cards: cards.length > 0 ? cards : fallback.whatWeDo.cards,
    },
    blackboard: {
      enabled: raw.blackboardEnabled ?? fallback.blackboard.enabled,
      ariaLabel: fallback.blackboard.ariaLabel,
      stickyNotes:
        stickyNotes.length > 0 ? stickyNotes : fallback.blackboard.stickyNotes,
      beforeImage:
        resolveMediaAsset(raw.blackboardBeforeImage, {
          width: 1400,
          fallback: fallback.blackboard.beforeImage,
        }) ?? fallback.blackboard.beforeImage,
      afterImage:
        resolveMediaAsset(raw.blackboardAfterImage, {
          width: 1400,
          fallback: fallback.blackboard.afterImage,
        }) ?? fallback.blackboard.afterImage,
      actions:
        blackboardActions.length > 0
          ? blackboardActions
          : fallback.blackboard.actions,
    },
  };
}

export function mapAboutPage(
  raw: RawAboutPage | null,
  fallback: AboutPageData,
  siteSettings: Pick<SiteSettings, "currentSeasonLabel" | "socials">
): AboutPageData {
  const defaultFollowSocials = siteSettings.socials.filter(
    (channel) => channel.showOnAbout ?? channel.platform !== "Member Portal"
  );
  if (!raw) {
    return {
      ...fallback,
      seasonLabel: siteSettings.currentSeasonLabel,
      followSection: {
        ...fallback.followSection,
        socials: defaultFollowSocials,
      },
    };
  }

  const overrideSocials = mapSocialChannels(raw.followSocials);

  const paragraphs = (raw.storyParagraphs ?? [])
    .map((p) => p.trim())
    .filter(Boolean);

  const roots = (raw.institutionalRoots ?? [])
    .map(mapPartner)
    .filter((p): p is PartnerLogo => p !== null);

  const mapBoardMemberList = (
    rawList: Array<RawBoardMember | null> | null | undefined,
    prefix: string
  ): BoardMember[] =>
    (rawList ?? [])
      .map((m, idx): BoardMember | null => {
        if (!m?.name?.trim() || !m.role?.trim()) return null;
        const accent: BoardAccentTone = VALID_BOARD_ACCENTS.has(
          m.accent as BoardAccentTone
        )
          ? (m.accent as BoardAccentTone)
          : "teal";
        const photo = resolveMediaAsset(m.photo, {
          width: 640,
          fallbackAlt: m.name.trim(),
        });
        const socials: BoardMember["socials"] = {};
        if (m.linkedinUrl?.trim()) socials.linkedin = m.linkedinUrl.trim();
        if (m.email?.trim()) socials.email = m.email.trim();

        return {
          id: m._id || `${prefix}-${idx}`,
          name: m.name.trim(),
          initials: deriveInitials(m.name),
          role: m.role.trim(),
          bio: m.bio?.trim() || undefined,
          accent,
          photo,
          socials: socials.linkedin || socials.email ? socials : undefined,
        };
      })
      .filter((m): m is BoardMember => m !== null);

  const advisors = mapBoardMemberList(raw.advisors, "advisor");
  const members = mapBoardMemberList(raw.boardMembers, "board");
  const honoraryMembers = mapBoardMemberList(
    raw.honoraryBoardMembers,
    "honorary"
  );

  return {
    seasonLabel: siteSettings.currentSeasonLabel,
    title: nonEmpty(raw.title, fallback.title),
    subtitle: nonEmpty(raw.subtitle, fallback.subtitle),
    banner: mapPageBanner(raw.banner, fallback.banner),
    story: {
      pullHeading: nonEmpty(raw.storyPullHeading, fallback.story.pullHeading),
      affiliationLabel: nonEmpty(
        raw.affiliationLabel,
        fallback.story.affiliationLabel
      ),
      paragraphs:
        paragraphs.length > 0 ? paragraphs : fallback.story.paragraphs,
    },
    mission: {
      heading: nonEmpty(raw.missionHeading, fallback.mission.heading),
      body: nonEmpty(raw.missionBody, fallback.mission.body),
    },
    vision: {
      heading: nonEmpty(raw.visionHeading, fallback.vision.heading),
      body: nonEmpty(raw.visionBody, fallback.vision.body),
    },
    boardSection: {
      enabled: raw.boardEnabled ?? fallback.boardSection.enabled,
      heading: nonEmpty(raw.boardHeading, fallback.boardSection.heading),
      subtitle: nonEmpty(raw.boardSubtitle, fallback.boardSection.subtitle),
      cta: mapCtaLink(raw.boardCta) ?? fallback.boardSection.cta,
      advisorHeading: nonEmpty(raw.advisorHeading, "Chapter Advisor"),
      advisors:
        advisors.length > 0 ? advisors : fallback.boardSection.advisors,
      members: members.length > 0 ? members : fallback.boardSection.members,
      honoraryHeading: nonEmpty(raw.honoraryBoardHeading, "Honorary Board"),
      honoraryMembers:
        honoraryMembers.length > 0
          ? honoraryMembers
          : fallback.boardSection.honoraryMembers,
    },
    followSection: {
      enabled: raw.followEnabled ?? fallback.followSection.enabled,
      heading: nonEmpty(raw.followHeading, fallback.followSection.heading),
      subtitle: nonEmpty(raw.followSubtitle, fallback.followSection.subtitle),
      socials:
        overrideSocials.length > 0 ? overrideSocials : defaultFollowSocials,
    },
    roots: roots.length > 0 ? roots : fallback.roots,
  };
}

export function mapCommitteesPage(
  raw: RawCommitteesPage | null,
  fallback: CommitteesPageData
): CommitteesPageData {
  if (!raw) return fallback;

  const tracks = (raw.tracks ?? [])
    .map((track, idx): CommitteeTrackSection | null => {
      if (!track?.label?.trim()) return null;
      const slug =
        track.slug?.trim() ||
        track.label.toLowerCase().replace(/[^a-z0-9]+/g, "-");
      const accentTone: BrandAccentTone = VALID_BRAND_ACCENTS.has(
        track.accentTone as BrandAccentTone
      )
        ? (track.accentTone as BrandAccentTone)
        : "teal";

      const committees = (track.committees ?? [])
        .map((c, cIdx): CommitteeItem | null => {
          if (!c?.name?.trim()) return null;
          const image = resolveMediaAsset(c.image, {
            width: 1120,
            fallbackAlt: c.name.trim(),
          });
          if (!image) return null;
          const cSlug =
            c.slug?.trim() ||
            c.name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
          return {
            id: c._id || `${slug}-${cIdx}`,
            slug: cSlug,
            name: c.name.trim(),
            lead: c.lead?.trim() || "",
            description: c.description?.trim() || "",
            image,
          };
        })
        .filter((c): c is CommitteeItem => c !== null);

      if (committees.length === 0) return null;

      return {
        id: track._id || `${slug}-${idx}`,
        slug,
        label: track.label.trim(),
        description: track.description?.trim() || "",
        accentTone,
        committees,
      };
    })
    .filter((t): t is CommitteeTrackSection => t !== null);

  return {
    title: nonEmpty(raw.title, fallback.title),
    subtitle: nonEmpty(raw.subtitle, fallback.subtitle),
    seoDescription: nonEmpty(raw.seoDescription, fallback.seoDescription),
    banner: mapPageBanner(raw.banner, fallback.banner),
    tracks: tracks.length > 0 ? tracks : fallback.tracks,
    bottomCta: mapCtaBanner(raw.bottomCta, fallback.bottomCta),
  };
}

export function mapActivitiesPage(
  raw: RawActivitiesPage | null,
  fallback: ActivitiesPageData
): ActivitiesPageData {
  if (!raw) return fallback;

  const activities = (raw.activities ?? [])
    .map((item, idx): ActivityShowcaseItem | null => {
      if (!item?.title?.trim()) return null;
      const image = resolveMediaAsset(item.image, {
        width: 1120,
        fallbackAlt: item.title.trim(),
      });
      if (!image) return null;
      return {
        id: item._id || `activity-${idx}`,
        title: item.title.trim(),
        summary: item.summary?.trim() || "",
        highlights: (item.highlights ?? [])
          .map((h) => h.trim())
          .filter(Boolean),
        image,
      };
    })
    .filter((a): a is ActivityShowcaseItem => a !== null);

  return {
    title: nonEmpty(raw.title, fallback.title),
    subtitle: nonEmpty(raw.subtitle, fallback.subtitle),
    seoDescription: nonEmpty(raw.seoDescription, fallback.seoDescription),
    banner: mapPageBanner(raw.banner, fallback.banner),
    activities: activities.length > 0 ? activities : fallback.activities,
    bottomCta: mapCtaBanner(raw.bottomCta, fallback.bottomCta),
  };
}

export function mapContactPage(
  raw: RawContactPage | null,
  fallback: ContactPageData,
  siteSettings: SiteSettings
): ContactPageData {
  const socials = siteSettings.socials.filter((s) => s.showOnContact ?? true);
  if (!raw) {
    return {
      ...fallback,
      primaryEmail: siteSettings.primaryEmail,
      socials,
    };
  }

  const inquiryTopics = (raw.inquiryTopics ?? [])
    .map((t) => t.trim())
    .filter(Boolean);
  const overrideSocials = mapSocialChannels(raw.contactSocials);

  return {
    title: nonEmpty(raw.title, fallback.title),
    subtitle: nonEmpty(raw.subtitle, fallback.subtitle),
    seoDescription: nonEmpty(raw.seoDescription, fallback.seoDescription),
    banner: mapPageBanner(raw.banner, fallback.banner),
    formHeading: nonEmpty(raw.formHeading, fallback.formHeading),
    formSubtitle: nonEmpty(raw.formSubtitle, fallback.formSubtitle),
    directContactHeading: nonEmpty(
      raw.directContactHeading,
      fallback.directContactHeading
    ),
    directContactBody: nonEmpty(
      raw.directContactBody,
      fallback.directContactBody
    ),
    socialsHeading: nonEmpty(raw.socialsHeading, fallback.socialsHeading),
    primaryEmail: nonEmpty(raw.primaryEmailOverride, siteSettings.primaryEmail),
    campusLocation: nonEmpty(raw.campusLocation, fallback.campusLocation),
    campusDetail: nonEmpty(raw.campusDetail, fallback.campusDetail),
    inquiryTopics:
      inquiryTopics.length > 0 ? inquiryTopics : fallback.inquiryTopics,
    socials: overrideSocials.length > 0 ? overrideSocials : socials,
  };
}

function mapEventHeaderLogos(
  rawList: Array<Record<string, unknown>> | null | undefined
): EventHeaderLogo[] {
  return (rawList ?? [])
    .map((item, idx): EventHeaderLogo | null => {
      const type = typeof item._type === "string" ? item._type : "";
      const id =
        typeof item._key === "string" && item._key.trim()
          ? item._key.trim()
          : `hdr-logo-${idx}`;

      if (type === "eventHeaderLogo") {
        const name = typeof item.name === "string" ? item.name.trim() : "";
        if (!name) return null;
        const asset = resolveMediaAsset(
          item.logo as SanityImageField | null | undefined,
          { width: 320, fallbackAlt: name }
        );
        if (!asset) return null;
        const href =
          typeof item.href === "string" && item.href.trim()
            ? item.href.trim()
            : undefined;
        return {
          id,
          name,
          src: asset.src,
          alt: asset.alt,
          width: asset.width,
          height: asset.height,
          href,
        };
      }

      if (type === "eventHeaderPartnerLogo") {
        const partner = mapPartner(item.partner as RawPartner | null | undefined);
        if (!partner) return null;
        const hrefOverride =
          typeof item.hrefOverride === "string" && item.hrefOverride.trim()
            ? item.hrefOverride.trim()
            : undefined;
        return {
          id,
          name: partner.name,
          src: partner.logoSrc,
          alt: partner.alt,
          width: partner.width,
          height: partner.height,
          href: hrefOverride ?? partner.href,
        };
      }

      return null;
    })
    .filter((logo): logo is EventHeaderLogo => logo !== null);
}

function mapEventSectionBlock(
  raw: Record<string, unknown>,
  idx: number
): EventSectionBlock | null {
  const type = typeof raw._type === "string" ? raw._type : "";
  const key = typeof raw._key === "string" ? raw._key : `${type}-${idx}`;
  const showInNav =
    typeof raw.showInNav === "boolean" ? raw.showInNav : undefined;
  const navLabel =
    typeof raw.navLabel === "string" && raw.navLabel.trim()
      ? raw.navLabel.trim()
      : undefined;
  const navMeta = {
    ...(showInNav !== undefined ? { showInNav } : {}),
    ...(navLabel !== undefined ? { navLabel } : {}),
  };

  switch (type) {
    case "overviewBlock": {
      const paragraphs = Array.isArray(raw.paragraphs)
        ? raw.paragraphs
            .filter((p): p is string => typeof p === "string")
            .map((p) => p.trim())
            .filter(Boolean)
        : [];
      if (paragraphs.length === 0) return null;

      const highlights: EventHighlightPillar[] = Array.isArray(raw.highlights)
        ? raw.highlights
            .map((h, hIdx): EventHighlightPillar | null => {
              const obj = h as Record<string, unknown>;
              if (
                typeof obj?.title !== "string" ||
                typeof obj?.description !== "string"
              ) {
                return null;
              }
              return {
                id: typeof obj._key === "string" ? obj._key : `hl-${hIdx}`,
                title: obj.title.trim(),
                description: obj.description.trim(),
              };
            })
            .filter((h): h is EventHighlightPillar => h !== null)
        : [];

      return {
        _type: "overviewBlock",
        _key: key,
        ...navMeta,
        heading: typeof raw.heading === "string" ? raw.heading.trim() : undefined,
        paragraphs,
        showHighlights:
          typeof raw.showHighlights === "boolean" ? raw.showHighlights : true,
        highlightsHeading:
          typeof raw.highlightsHeading === "string"
            ? raw.highlightsHeading.trim()
            : undefined,
        highlights,
      };
    }

    case "galleryBlock": {
      const photos: EventGalleryPhoto[] = Array.isArray(raw.photos)
        ? raw.photos
            .map((photo, pIdx): EventGalleryPhoto | null => {
              const img = photo as SanityImageField & { _key?: string };
              const src = urlForImage(img, { width: 1400, quality: 82 });
              if (!src) return null;
              return {
                id: typeof img._key === "string" ? img._key : `photo-${pIdx}`,
                src,
                alt: img.alt?.trim() || "Event photograph",
                caption: img.caption?.trim() || undefined,
                objectPosition: hotspotToObjectPosition(img.hotspot),
              };
            })
            .filter((p): p is EventGalleryPhoto => p !== null)
        : [];
      if (photos.length === 0) return null;

      return {
        _type: "galleryBlock",
        _key: key,
        ...navMeta,
        heading: typeof raw.heading === "string" ? raw.heading.trim() : undefined,
        subtitle:
          typeof raw.subtitle === "string" ? raw.subtitle.trim() : undefined,
        photos,
      };
    }

    case "agendaBlock": {
      const items: EventAgendaItem[] = Array.isArray(raw.items)
        ? raw.items
            .map((item, iIdx): EventAgendaItem | null => {
              const obj = item as Record<string, unknown>;
              if (
                typeof obj?.time !== "string" ||
                typeof obj?.title !== "string"
              ) {
                return null;
              }
              return {
                id: typeof obj._key === "string" ? obj._key : `ag-${iIdx}`,
                time: obj.time.trim(),
                duration:
                  typeof obj.duration === "string"
                    ? obj.duration.trim()
                    : undefined,
                title: obj.title.trim(),
                track:
                  typeof obj.track === "string" ? obj.track.trim() : undefined,
                speaker:
                  typeof obj.speaker === "string"
                    ? obj.speaker.trim()
                    : undefined,
                location:
                  typeof obj.location === "string"
                    ? obj.location.trim()
                    : undefined,
                description:
                  typeof obj.description === "string"
                    ? obj.description.trim()
                    : undefined,
              };
            })
            .filter((i): i is EventAgendaItem => i !== null)
        : [];
      if (items.length === 0) return null;

      return {
        _type: "agendaBlock",
        _key: key,
        ...navMeta,
        heading: typeof raw.heading === "string" ? raw.heading.trim() : undefined,
        subtitle:
          typeof raw.subtitle === "string" ? raw.subtitle.trim() : undefined,
        items,
      };
    }

    case "sessionsBlock":
      return {
        _type: "sessionsBlock",
        _key: key,
        ...navMeta,
        heading: typeof raw.heading === "string" ? raw.heading.trim() : undefined,
        openSubtitle:
          typeof raw.openSubtitle === "string"
            ? raw.openSubtitle.trim()
            : undefined,
        closedSubtitle:
          typeof raw.closedSubtitle === "string"
            ? raw.closedSubtitle.trim()
            : undefined,
      };

    case "speakersBlock": {
      const speakers: EventSpeaker[] = Array.isArray(raw.speakers)
        ? raw.speakers
            .map((sp, sIdx): EventSpeaker | null => {
              const obj = sp as Record<string, unknown>;
              if (
                typeof obj?.name !== "string" ||
                typeof obj?.title !== "string" ||
                typeof obj?.organization !== "string"
              ) {
                return null;
              }
              return {
                id: typeof obj._key === "string" ? obj._key : `sp-${sIdx}`,
                name: obj.name.trim(),
                title: obj.title.trim(),
                organization: obj.organization.trim(),
                photo: resolveMediaAsset(
                  obj.photo as SanityImageField | null | undefined,
                  { width: 320, fallbackAlt: obj.name.trim() }
                ),
                linkedinUrl:
                  typeof obj.linkedinUrl === "string"
                    ? obj.linkedinUrl.trim()
                    : undefined,
              };
            })
            .filter((s): s is EventSpeaker => s !== null)
        : [];
      if (speakers.length === 0) return null;

      return {
        _type: "speakersBlock",
        _key: key,
        ...navMeta,
        heading: typeof raw.heading === "string" ? raw.heading.trim() : undefined,
        speakers,
      };
    }

    case "sponsorsBlock": {
      const sponsors: EventSponsor[] = Array.isArray(raw.sponsors)
        ? raw.sponsors
            .map((sp, sIdx): EventSponsor | null => {
              const obj = sp as {
                _key?: string;
                tier?: string;
                partner?: RawPartner | null;
              };
              const partner = mapPartner(obj?.partner);
              if (!partner || !obj?.tier?.trim()) return null;
              return {
                id: obj._key || `sponsor-${partner.id}-${sIdx}`,
                name: partner.name,
                tier: obj.tier.trim(),
                logoSrc: partner.logoSrc,
                width: partner.width,
                height: partner.height,
                href: partner.href,
              };
            })
            .filter((s): s is EventSponsor => s !== null)
        : [];
      if (sponsors.length === 0) return null;

      return {
        _type: "sponsorsBlock",
        _key: key,
        ...navMeta,
        heading: typeof raw.heading === "string" ? raw.heading.trim() : undefined,
        subtitle:
          typeof raw.subtitle === "string" ? raw.subtitle.trim() : undefined,
        sponsors,
      };
    }

    case "faqBlock": {
      const items: EventFaqItem[] = Array.isArray(raw.items)
        ? raw.items
            .map((item, fIdx): EventFaqItem | null => {
              const obj = item as Record<string, unknown>;
              if (
                typeof obj?.question !== "string" ||
                typeof obj?.answer !== "string"
              ) {
                return null;
              }
              return {
                id: typeof obj._key === "string" ? obj._key : `faq-${fIdx}`,
                question: obj.question.trim(),
                answer: obj.answer.trim(),
              };
            })
            .filter((f): f is EventFaqItem => f !== null)
        : [];
      if (items.length === 0) return null;

      return {
        _type: "faqBlock",
        _key: key,
        ...navMeta,
        heading: typeof raw.heading === "string" ? raw.heading.trim() : undefined,
        items,
      };
    }

    case "ctaBlock": {
      const rawBanner = raw.banner as RawCtaBanner | null | undefined;
      if (!rawBanner?.heading?.trim() || !rawBanner?.primaryAction?.href) {
        return null;
      }
      const primary = mapCtaLink(rawBanner.primaryAction);
      if (!primary) return null;
      return {
        _type: "ctaBlock",
        _key: key,
        ...navMeta,
        banner: {
          enabled: rawBanner.enabled ?? true,
          surface: rawBanner.surface === "white" ? "white" : "paper",
          logo: resolveMediaAsset(rawBanner.logo, { width: 240 }),
          heading: rawBanner.heading.trim(),
          body: rawBanner.body?.trim() || "",
          primaryAction: primary,
          secondaryAction: mapCtaLink(rawBanner.secondaryAction),
        },
      };
    }

    default:
      return null;
  }
}

export function mapEventDocument(
  raw: RawEventDocument | null | undefined
): EventDocument | null {
  if (!raw?.title?.trim() || !raw?.slug?.trim()) return null;

  const coverImage = resolveMediaAsset(raw.coverImage, {
    width: 1200,
    quality: 82,
    fallbackAlt: raw.title.trim(),
  });
  if (!coverImage) return null;

  const status: EventStatus = VALID_EVENT_STATUS.has(raw.status as EventStatus)
    ? (raw.status as EventStatus)
    : "upcoming";

  const headerImageUrl = urlForImage(raw.headerImage, {
    width: 1920,
    quality: 82,
  });
  const headerDims = getImageDimensions(raw.headerImage);
  const heroLayout: EventHeroLayout =
    raw.heroLayout === "poster" || raw.heroLayout === "full-bleed"
      ? raw.heroLayout
      : "auto";
  const logoUrl = urlForImage(raw.logo, { width: 420 });

  const sections = (raw.sections ?? [])
    .map(mapEventSectionBlock)
    .filter((block): block is EventSectionBlock => block !== null);

  return {
    id: raw._id || raw.slug.trim(),
    slug: raw.slug.trim(),
    registrationUrl: raw.registrationUrl?.trim() || null,
    platformEventSlug: raw.platformEventSlug?.trim() || null,
    status,
    title: raw.title.trim(),
    tagline: raw.tagline?.trim() || raw.summary?.trim() || "",
    summary: raw.summary?.trim() || raw.tagline?.trim() || "",
    dateLabel: raw.dateLabel?.trim() || "",
    timeLabel: raw.timeLabel?.trim() || "",
    format: raw.format?.trim() || "Chapter Event",
    venue: raw.venue?.trim() || "",
    locationUrl: raw.locationUrl?.trim() || undefined,
    branding: {
      headerImageUrl: headerImageUrl ?? coverImage.src,
      headerImageAlt:
        raw.headerImage?.alt?.trim() || coverImage.alt || raw.title.trim(),
      headerImageWidth: headerDims.width ?? coverImage.width,
      headerImageHeight: headerDims.height ?? coverImage.height,
      headerImagePosition:
        hotspotToObjectPosition(raw.headerImage?.hotspot) ??
        coverImage.objectPosition,
      heroLayout,
      logoUrl: logoUrl ?? undefined,
      gradientColor: raw.gradientColor?.trim() || undefined,
      accentColor: raw.accentColor?.trim() || "#ffc627",
    },
    header: {
      showEmbsLogo: raw.showEmbsLogoInHeader ?? true,
      logos: mapEventHeaderLogos(raw.headerLogos),
    },
    showBackLink: raw.showBackLink ?? true,
    showLogo: raw.showLogo ?? Boolean(logoUrl),
    showRegistration: raw.showRegistration ?? false,
    showLogistics: raw.showLogistics ?? true,
    sections,
    coverImage,
  };
}

export function mapEventsPage(
  raw: RawEventsPageBundle | null,
  fallback: EventsPageData
): EventsPageData {
  if (!raw || (!raw.page && (!raw.events || raw.events.length === 0))) {
    return fallback;
  }

  const mappedEvents = (raw.events ?? [])
    .map(mapEventDocument)
    .filter((e): e is EventDocument => e !== null);

  const events = mappedEvents.length > 0 ? mappedEvents : fallback.events;
  const page = raw.page;

  const featuredOverride = mapEventDocument(page?.featuredOngoingEvent);
  const ongoingEvent =
    featuredOverride ?? events.find((event) => event.status === "ongoing");

  const ongoingBanner: PageBannerConfig | null = ongoingEvent
    ? {
        title: ongoingEvent.title,
        subtitle: ongoingEvent.tagline,
        imageSrc:
          ongoingEvent.branding.headerImageUrl ?? ongoingEvent.coverImage.src,
        imageAlt:
          ongoingEvent.branding.headerImageAlt ?? ongoingEvent.coverImage.alt,
        imageWidth:
          ongoingEvent.branding.headerImageWidth ??
          ongoingEvent.coverImage.width,
        imageHeight:
          ongoingEvent.branding.headerImageHeight ??
          ongoingEvent.coverImage.height,
        imagePosition:
          ongoingEvent.branding.headerImagePosition ??
          ongoingEvent.coverImage.objectPosition,
        layout: ongoingEvent.branding.heroLayout,
        ctaHref: `/events/${ongoingEvent.slug}`,
        ctaLabel: "View ongoing event",
        scrimDirection: "left",
        gradientColor: ongoingEvent.branding.gradientColor,
      }
    : null;

  return {
    title: nonEmpty(page?.title, fallback.title),
    subtitle: nonEmpty(page?.subtitle, fallback.subtitle),
    seoTitle: nonEmpty(page?.seoTitle, fallback.seoTitle),
    seoDescription: nonEmpty(page?.seoDescription, fallback.seoDescription),
    listHeading: nonEmpty(page?.listHeading, fallback.listHeading),
    listSubtitle: nonEmpty(page?.listSubtitle, fallback.listSubtitle),
    showStatusFilters: page?.showStatusFilters ?? fallback.showStatusFilters,
    ongoingBanner,
    events,
    bottomCta: mapCtaBanner(page?.bottomCta, fallback.bottomCta),
  };
}
