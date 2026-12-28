export type BrandAccentTone = "teal" | "purple" | "blue" | "gold";

export type BoardAccentTone =
  | "gold"
  | "teal"
  | "lilac"
  | "sky"
  | "emerald"
  | "rose";

export interface MediaAsset {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  objectPosition?: string;
}

export interface CtaLink {
  label: string;
  href: string;
  external?: boolean;
}

export interface CtaBannerConfig {
  enabled: boolean;
  heading: string;
  body: string;
  logo?: MediaAsset | null;
  primaryAction: CtaLink;
  secondaryAction?: CtaLink | null;
  surface?: "white" | "paper";
}

export type EventHeroLayout = "auto" | "poster" | "full-bleed";

export interface PageBannerConfig {
  title: string;
  subtitle: string;
  imageSrc: string;
  imageAlt: string;
  imageWidth?: number;
  imageHeight?: number;
  imagePosition?: string;
  layout?: EventHeroLayout;
  logoSrc?: string;
  logoAlt?: string;
  logoInvert?: boolean;
  ctaHref?: string;
  ctaLabel?: string;
  ctaExternal?: boolean;
  scrimDirection?: "bottom" | "left";
  gradientColor?: string;
}

export interface PromoBannerConfig {
  enabled: boolean;
  scope?: "home-only" | "sitewide";
  title: string;
  description?: string;
  ctaLabel: string;
  ctaHref: string;
  external?: boolean;
  image?: MediaAsset | null;
}

export type SocialPlatform =
  | "LinkedIn"
  | "Instagram"
  | "YouTube"
  | "Facebook"
  | "X"
  | "TikTok"
  | "GitHub"
  | "Discord"
  | "Linktree"
  | "Member Portal"
  | "Website";

export interface SocialChannel {
  id: string;
  platform: SocialPlatform;
  handle: string;
  href: string;
  showOnAbout?: boolean;
  showOnContact?: boolean;
}

export interface PartnerLogo {
  id: string;
  name: string;
  logoSrc: string;
  alt: string;
  width: number;
  height: number;
  href?: string;
  square?: boolean;
}

export interface RecruitmentConfig {
  isOpen: boolean;
  cycleLabel?: string;
  ctaLabel: string;
  activeFormUrl?: string | null;
  closedHeading: string;
  closedMessage: string;
  secondaryHref: string;
  secondaryLabel: string;
}

export interface NavLinkItem {
  href: string;
  label: string;
  external?: boolean;
}

export interface SiteSettings {
  siteTitle: string;
  defaultSeoDescription: string;
  currentSeasonLabel: string;
  portalUrl: string;
  primaryEmail: string;
  brandLogo: MediaAsset;
  navLinks: readonly NavLinkItem[];
  headerCta: CtaLink;
  headerPromo: PromoBannerConfig | null;
  footerDescription: string;
  footerChapterHeading: string;
  footerChapterLinks: readonly NavLinkItem[];
  footerExternalHeading: string;
  footerExternalLinks: readonly NavLinkItem[];
  footerLegalLeft: string;
  footerLegalRight: string;
  socials: readonly SocialChannel[];
  recruitment: RecruitmentConfig;
}

/* ── Home Page ──────────────────────────────────────────────────────────────────────── */

export interface ChapterMoment {
  img: string;
  previewImg?: string;
  title?: string;
  tag?: string;
  alt: string;
  route?: string;
  objectPosition?: string;
}

export interface AccordionPillar {
  id: string;
  letter: string;
  rest: string;
  description: string;
  img: string;
  alt: string;
  objectPosition?: string;
}

export interface WireCardItem {
  caption: string;
  route: string;
  img: string;
  alt: string;
  objectPosition?: string;
}

export interface StickyNoteItem {
  id: string;
  lines: readonly string[];
  tone: "yellow" | "lilac";
}

export interface BlackboardAction extends CtaLink {
  primary?: boolean;
}

export type HeroNodeClickBehavior = "lightbox" | "navigate" | "none";

export interface HomePageData {
  hero: {
    taglineLines: readonly string[];
    headlinePrefix: string;
    headlineEmphasis: string;
    scrollAriaLabel: string;
    nodeClickBehavior?: HeroNodeClickBehavior;
    moments: readonly ChapterMoment[];
    cornerPromo: PromoBannerConfig | null;
  };
  belowHeroPromo: PromoBannerConfig | null;
  trustedBy: {
    enabled: boolean;
    heading: string;
    partners: readonly PartnerLogo[];
  };
  whatIsEmbs: {
    enabled: boolean;
    heading: string;
    defaultActiveLetter: string;
    pillars: readonly AccordionPillar[];
  };
  whatWeDo: {
    enabled: boolean;
    heading: string;
    cards: readonly WireCardItem[];
  };
  blackboard: {
    enabled: boolean;
    ariaLabel: string;
    stickyNotes: readonly StickyNoteItem[];
    beforeImage: MediaAsset;
    afterImage: MediaAsset;
    actions: readonly BlackboardAction[];
  };
}

/* ── About Page ─────────────────────────────────────────────────────────────────────── */

export interface BoardMember {
  id: string;
  name: string;
  initials: string;
  role: string;
  bio?: string;
  accent: BoardAccentTone;
  photo: MediaAsset | null;
  socials?: {
    linkedin?: string;
    email?: string;
  };
}

export interface AboutPageData {
  seasonLabel: string;
  title: string;
  subtitle: string;
  banner: PageBannerConfig | null;
  story: {
    pullHeading: string;
    affiliationLabel: string;
    paragraphs: readonly string[];
  };
  mission: {
    heading: string;
    body: string;
  };
  vision: {
    heading: string;
    body: string;
  };
  boardSection: {
    enabled: boolean;
    heading: string;
    subtitle: string;
    cta: CtaLink | null;
    advisorHeading?: string;
    advisors?: readonly BoardMember[];
    members: readonly BoardMember[];
    honoraryHeading?: string;
    honoraryMembers?: readonly BoardMember[];
  };
  followSection: {
    enabled: boolean;
    heading: string;
    subtitle: string;
    socials: readonly SocialChannel[];
  };
  roots: readonly PartnerLogo[];
}

/* ── Committees Page ────────────────────────────────────────────────────────────────── */

export interface CommitteeItem {
  id: string;
  slug: string;
  name: string;
  lead: string;
  description: string;
  image: MediaAsset;
}

export interface CommitteeTrackSection {
  id: string;
  slug: string;
  label: string;
  description: string;
  accentTone: BrandAccentTone;
  committees: readonly CommitteeItem[];
}

export interface CommitteesPageData {
  title: string;
  subtitle: string;
  seoDescription: string;
  banner: PageBannerConfig | null;
  tracks: readonly CommitteeTrackSection[];
  bottomCta: CtaBannerConfig;
}

/* ── Activities Page ────────────────────────────────────────────────────────────────── */

export interface ActivityShowcaseItem {
  id: string;
  title: string;
  summary: string;
  highlights: readonly string[];
  image: MediaAsset;
}

export interface ActivitiesPageData {
  title: string;
  subtitle: string;
  seoDescription: string;
  banner: PageBannerConfig | null;
  activities: readonly ActivityShowcaseItem[];
  bottomCta: CtaBannerConfig;
}

/* ── Contact Page ───────────────────────────────────────────────────────────────────── */

export interface ContactPageData {
  title: string;
  subtitle: string;
  seoDescription: string;
  banner: PageBannerConfig | null;
  formHeading: string;
  formSubtitle: string;
  directContactHeading: string;
  directContactBody: string;
  socialsHeading: string;
  primaryEmail: string;
  campusLocation: string;
  campusDetail: string;
  inquiryTopics: readonly string[];
  socials: readonly SocialChannel[];
}

/* ── Events & Composable Page Builder Blocks ────────────────────────────────────────── */

export type EventStatus = "ongoing" | "upcoming" | "past";

export interface EventBrandingConfig {
  headerImageUrl?: string;
  headerImageAlt?: string;
  headerImageWidth?: number;
  headerImageHeight?: number;
  headerImagePosition?: string;
  heroLayout?: EventHeroLayout;
  logoUrl?: string;
  gradientColor?: string;
  accentColor?: string;
}

export interface EventHeaderLogo {
  id: string;
  name: string;
  src: string;
  alt: string;
  width?: number;
  height?: number;
  href?: string;
}

export interface EventHeaderConfig {
  showEmbsLogo: boolean;
  logos: readonly EventHeaderLogo[];
}

export interface EventAgendaItem {
  id: string;
  time: string;
  duration?: string;
  title: string;
  track?: string;
  speaker?: string;
  location?: string;
  description?: string;
}

export interface EventSpeaker {
  id: string;
  name: string;
  title: string;
  organization: string;
  photo?: MediaAsset | null;
  linkedinUrl?: string;
}

export interface EventSponsor {
  id: string;
  name: string;
  tier: string;
  logoSrc: string;
  width: number;
  height: number;
  href?: string;
}

export interface EventGalleryPhoto {
  id: string;
  src: string;
  alt: string;
  caption?: string;
  objectPosition?: string;
}

export interface EventHighlightPillar {
  id: string;
  title: string;
  description: string;
}

export interface EventFaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface EventOverviewBlock {
  _type: "overviewBlock";
  _key: string;
  showInNav?: boolean;
  navLabel?: string;
  heading?: string;
  paragraphs: readonly string[];
  showHighlights?: boolean;
  highlightsHeading?: string;
  highlights?: readonly EventHighlightPillar[];
}

export interface EventGalleryBlock {
  _type: "galleryBlock";
  _key: string;
  showInNav?: boolean;
  navLabel?: string;
  heading?: string;
  subtitle?: string;
  photos: readonly EventGalleryPhoto[];
}

export interface EventAgendaBlock {
  _type: "agendaBlock";
  _key: string;
  showInNav?: boolean;
  navLabel?: string;
  heading?: string;
  subtitle?: string;
  items: readonly EventAgendaItem[];
}

export interface EventSessionsBlock {
  _type: "sessionsBlock";
  _key: string;
  showInNav?: boolean;
  navLabel?: string;
  heading?: string;
  openSubtitle?: string;
  closedSubtitle?: string;
}

export interface EventSpeakersBlock {
  _type: "speakersBlock";
  _key: string;
  showInNav?: boolean;
  navLabel?: string;
  heading?: string;
  speakers: readonly EventSpeaker[];
}

export interface EventSponsorsBlock {
  _type: "sponsorsBlock";
  _key: string;
  showInNav?: boolean;
  navLabel?: string;
  heading?: string;
  subtitle?: string;
  sponsors: readonly EventSponsor[];
}

export interface EventFaqBlock {
  _type: "faqBlock";
  _key: string;
  showInNav?: boolean;
  navLabel?: string;
  heading?: string;
  items: readonly EventFaqItem[];
}

export interface EventCtaBlock {
  _type: "ctaBlock";
  _key: string;
  showInNav?: boolean;
  navLabel?: string;
  banner: CtaBannerConfig;
}

export type EventSectionBlock =
  | EventOverviewBlock
  | EventGalleryBlock
  | EventAgendaBlock
  | EventSessionsBlock
  | EventSpeakersBlock
  | EventSponsorsBlock
  | EventFaqBlock
  | EventCtaBlock;

export interface EventDocument {
  id: string;
  slug: string;
  registrationUrl?: string | null;
  platformEventSlug: string | null;
  status: EventStatus;
  title: string;
  tagline: string;
  dateLabel: string;
  timeLabel: string;
  format: string;
  venue: string;
  locationUrl?: string;
  summary: string;
  branding: EventBrandingConfig;
  header?: EventHeaderConfig;
  showBackLink?: boolean;
  showLogo?: boolean;
  showRegistration?: boolean;
  showLogistics?: boolean;
  sections: readonly EventSectionBlock[];
  coverImage: MediaAsset;
}

export interface EventsPageData {
  title: string;
  subtitle: string;
  seoTitle: string;
  seoDescription: string;
  listHeading: string;
  listSubtitle: string;
  showStatusFilters: boolean;
  ongoingBanner: PageBannerConfig | null;
  events: readonly EventDocument[];
  bottomCta: CtaBannerConfig;
}
