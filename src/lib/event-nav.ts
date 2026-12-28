import { parseBannerRgb } from "@/lib/banner-scrim";
import type { EventSectionBlock } from "@/lib/cms/types";

export interface EventNavItem {
  id: string;
  label: string;
}

const EVENT_DETAIL_PATH_PATTERN = /^\/events\/[^/]+\/?$/;

export function isEventDetailPath(pathname: string | null | undefined): boolean {
  return Boolean(pathname && EVENT_DETAIL_PATH_PATTERN.test(pathname));
}

function linearizeChannel(channel: number): number {
  const c = channel / 255;
  return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

// Precomputed relative luminance for IEEE Navy (#002855).
const IEEE_NAVY_LUMINANCE =
  0.2126 * linearizeChannel(0x00) +
  0.7152 * linearizeChannel(0x28) +
  0.0722 * linearizeChannel(0x55);

export function getReadableTextOnHex(hex: string): "#002855" | "#ffffff" {
  const { r, g, b } = parseBannerRgb(hex);
  const luminance =
    0.2126 * linearizeChannel(r) +
    0.7152 * linearizeChannel(g) +
    0.0722 * linearizeChannel(b);

  const contrastWithWhite = 1.05 / (luminance + 0.05);
  const contrastWithNavy =
    luminance > IEEE_NAVY_LUMINANCE
      ? (luminance + 0.05) / (IEEE_NAVY_LUMINANCE + 0.05)
      : (IEEE_NAVY_LUMINANCE + 0.05) / (luminance + 0.05);

  return contrastWithWhite >= contrastWithNavy ? "#ffffff" : "#002855";
}

const DEFAULT_ANCHOR_SLUGS: Record<EventSectionBlock["_type"], string> = {
  overviewBlock: "overview",
  galleryBlock: "gallery",
  agendaBlock: "agenda",
  sessionsBlock: "sessions",
  speakersBlock: "speakers",
  sponsorsBlock: "sponsors",
  faqBlock: "faq",
  ctaBlock: "action",
};

const DEFAULT_NAV_LABELS: Record<EventSectionBlock["_type"], string> = {
  overviewBlock: "Overview",
  galleryBlock: "Gallery",
  agendaBlock: "Agenda",
  sessionsBlock: "Sessions",
  speakersBlock: "Speakers",
  sponsorsBlock: "Sponsors",
  faqBlock: "FAQ",
  ctaBlock: "More",
};

function isBlockRenderable(
  block: EventSectionBlock,
  firstOverviewKey: string | undefined,
  showDetailsRail: boolean,
  hasRenderableSessions: boolean
): boolean {
  switch (block._type) {
    case "overviewBlock": {
      const hasParagraphs = block.paragraphs.length > 0;
      const hasHighlights =
        (block.showHighlights ?? true) && (block.highlights?.length ?? 0) > 0;
      const attachRail = block._key === firstOverviewKey && showDetailsRail;
      return hasParagraphs || hasHighlights || attachRail;
    }
    case "galleryBlock":
      return block.photos.length > 0;
    case "agendaBlock":
      return block.items.length > 0;
    case "sessionsBlock":
      return hasRenderableSessions;
    case "speakersBlock":
      return block.speakers.length > 0;
    case "sponsorsBlock":
      return block.sponsors.length > 0;
    case "faqBlock":
      return block.items.length > 0;
    case "ctaBlock":
      return block.banner.enabled;
  }
}

export interface BuildEventSectionNavigationParams {
  sections: readonly EventSectionBlock[];
  firstOverviewKey?: string;
  showDetailsRail: boolean;
  hasRenderableSessions: boolean;
}

export interface EventSectionNavigation {
  anchorIdsByKey: Record<string, string>;
  navItems: EventNavItem[];
}

export function buildEventSectionNavigation({
  sections,
  firstOverviewKey,
  showDetailsRail,
  hasRenderableSessions,
}: BuildEventSectionNavigationParams): EventSectionNavigation {
  const anchorIdsByKey: Record<string, string> = {};
  const navItems: EventNavItem[] = [];
  const baseCounts = new Map<string, number>();

  for (const block of sections) {
    if (
      !isBlockRenderable(
        block,
        firstOverviewKey,
        showDetailsRail,
        hasRenderableSessions
      )
    ) {
      continue;
    }

    const baseSlug = DEFAULT_ANCHOR_SLUGS[block._type];
    const nextCount = (baseCounts.get(baseSlug) ?? 0) + 1;
    baseCounts.set(baseSlug, nextCount);
    const id = nextCount === 1 ? baseSlug : `${baseSlug}-${nextCount}`;
    anchorIdsByKey[block._key] = id;

    const includeInNav =
      block._type === "ctaBlock"
        ? block.showInNav === true
        : block.showInNav !== false;

    if (includeInNav) {
      navItems.push({
        id,
        label: block.navLabel?.trim() || DEFAULT_NAV_LABELS[block._type],
      });
    }
  }

  return { anchorIdsByKey, navItems };
}
