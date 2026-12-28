import { defineQuery } from "next-sanity";

export const SANITY_TAGS = {
  siteSettings: "sanity:siteSettings",
  homePage: "sanity:homePage",
  aboutPage: "sanity:aboutPage",
  committeesPage: "sanity:committeesPage",
  eventsPage: "sanity:eventsPage",
  activitiesPage: "sanity:activitiesPage",
  contactPage: "sanity:contactPage",
  event: (slug: string) => `sanity:event:${slug}`,
} as const;

/**
 * Maps a Sanity webhook document `_type` (and optional `slug`) to the Next.js
 * cache tags that should be invalidated on publish/delete.
 */
export function getRevalidationTagsForDocument(
  documentType: string,
  slug?: string | null
): string[] {
  switch (documentType) {
    case "siteSettings":
      return [
        SANITY_TAGS.siteSettings,
        SANITY_TAGS.homePage,
        SANITY_TAGS.aboutPage,
        SANITY_TAGS.committeesPage,
        SANITY_TAGS.contactPage,
      ];
    case "homePage":
      return [SANITY_TAGS.homePage, SANITY_TAGS.siteSettings];
    case "aboutPage":
    case "boardMember":
      return [SANITY_TAGS.aboutPage];
    case "committeesPage":
    case "committeeTrack":
    case "committee":
      return [SANITY_TAGS.committeesPage];
    case "activitiesPage":
    case "activity":
      return [SANITY_TAGS.activitiesPage];
    case "contactPage":
      return [SANITY_TAGS.contactPage];
    case "eventsPage":
      return [SANITY_TAGS.eventsPage];
    case "event":
      return slug
        ? [SANITY_TAGS.eventsPage, SANITY_TAGS.event(slug)]
        : [SANITY_TAGS.eventsPage];
    case "partner":
      return [
        SANITY_TAGS.homePage,
        SANITY_TAGS.aboutPage,
        SANITY_TAGS.eventsPage,
      ];
    default:
      return [SANITY_TAGS.siteSettings];
  }
}

const IMAGE_PROJECTION = `{
  asset->{
    _id,
    url,
    metadata {
      dimensions { width, height }
    }
  },
  crop,
  hotspot,
  alt,
  caption
}`;

const CTA_LINK_PROJECTION = `{
  label,
  href,
  external
}`;

const CTA_BANNER_PROJECTION = `{
  enabled,
  surface,
  logo ${IMAGE_PROJECTION},
  heading,
  body,
  primaryAction ${CTA_LINK_PROJECTION},
  secondaryAction ${CTA_LINK_PROJECTION}
}`;

const PAGE_BANNER_PROJECTION = `{
  enabled,
  title,
  subtitle,
  image ${IMAGE_PROJECTION},
  scrimDirection,
  gradientColor,
  logo ${IMAGE_PROJECTION},
  logoInvert,
  cta ${CTA_LINK_PROJECTION}
}`;

const PROMO_BANNER_PROJECTION = `{
  enabled,
  scope,
  title,
  description,
  ctaLabel,
  ctaHref,
  external,
  image ${IMAGE_PROJECTION}
}`;

const PARTNER_PROJECTION = `{
  "_id": _id,
  name,
  href,
  square,
  logo ${IMAGE_PROJECTION}
}`;

const EVENT_PROJECTION = `{
  "_id": _id,
  title,
  "slug": slug.current,
  status,
  startDate,
  format,
  tagline,
  summary,
  dateLabel,
  timeLabel,
  venue,
  locationUrl,
  registrationUrl,
  platformEventSlug,
  coverImage ${IMAGE_PROJECTION},
  headerImage ${IMAGE_PROJECTION},
  heroLayout,
  logo ${IMAGE_PROJECTION},
  gradientColor,
  accentColor,
  showBackLink,
  showLogo,
  showRegistration,
  showLogistics,
  showEmbsLogoInHeader,
  headerLogos[] {
    _type,
    _key,
    _type == "eventHeaderLogo" => {
      name,
      href,
      logo ${IMAGE_PROJECTION}
    },
    _type == "eventHeaderPartnerLogo" => {
      hrefOverride,
      partner-> ${PARTNER_PROJECTION}
    }
  },
  sections[] {
    _type,
    _key,
    showInNav,
    navLabel,
    _type == "overviewBlock" => {
      heading,
      paragraphs,
      showHighlights,
      highlightsHeading,
      highlights[] {
        _key,
        title,
        description
      }
    },
    _type == "galleryBlock" => {
      heading,
      subtitle,
      photos[] ${IMAGE_PROJECTION}
    },
    _type == "agendaBlock" => {
      heading,
      subtitle,
      items[] {
        _key,
        time,
        duration,
        title,
        track,
        speaker,
        location,
        description
      }
    },
    _type == "sessionsBlock" => {
      heading,
      openSubtitle,
      closedSubtitle
    },
    _type == "speakersBlock" => {
      heading,
      speakers[] {
        _key,
        name,
        title,
        organization,
        linkedinUrl,
        photo ${IMAGE_PROJECTION}
      }
    },
    _type == "sponsorsBlock" => {
      heading,
      subtitle,
      sponsors[] {
        _key,
        tier,
        partner-> ${PARTNER_PROJECTION}
      }
    },
    _type == "faqBlock" => {
      heading,
      items[] {
        _key,
        question,
        answer
      }
    },
    _type == "ctaBlock" => {
      banner ${CTA_BANNER_PROJECTION}
    }
  }
}`;

export const SITE_SETTINGS_QUERY = defineQuery(`
  *[_type == "siteSettings" && _id == "siteSettings"][0] {
    siteTitle,
    defaultSeoDescription,
    currentSeasonLabel,
    portalUrl,
    primaryEmail,
    brandLogo ${IMAGE_PROJECTION},
    navLinks[] ${CTA_LINK_PROJECTION},
    headerCta ${CTA_LINK_PROJECTION},
    "headerPromo": coalesce(
      *[_type == "homePage" && _id == "homePage"][0].headerPromo,
      headerPromo
    ) ${PROMO_BANNER_PROJECTION},
    footerDescription,
    footerChapterHeading,
    footerChapterLinks[] ${CTA_LINK_PROJECTION},
    footerExternalHeading,
    footerExternalLinks[] ${CTA_LINK_PROJECTION},
    footerLegalLeft,
    footerLegalRight,
    recruitment {
      isOpen,
      cycleLabel,
      ctaLabel,
      activeFormUrl,
      closedHeading,
      closedMessage,
      secondaryHref,
      secondaryLabel
    },
    socials[] {
      _key,
      platform,
      handle,
      href,
      showOnAbout,
      showOnContact
    }
  }
`);

export const HOME_PAGE_QUERY = defineQuery(`
  *[_type == "homePage" && _id == "homePage"][0] {
    heroTaglineLines,
    heroHeadlinePrefix,
    heroHeadlineEmphasis,
    helixNodeClickBehavior,
    helixMoments[] {
      _key,
      title,
      tag,
      route,
      image ${IMAGE_PROJECTION}
    },
    heroCornerPromo ${PROMO_BANNER_PROJECTION},
    belowHeroPromo ${PROMO_BANNER_PROJECTION},
    trustedByEnabled,
    trustedByHeading,
    trustedByPartners[]-> ${PARTNER_PROJECTION},
    whatIsEmbsEnabled,
    whatIsEmbsHeading,
    whatIsEmbsDefaultLetter,
    whatIsEmbsPillars[] {
      _key,
      letter,
      rest,
      description,
      image ${IMAGE_PROJECTION}
    },
    whatWeDoEnabled,
    whatWeDoHeading,
    whatWeDoCards[] {
      _key,
      caption,
      route,
      image ${IMAGE_PROJECTION}
    },
    blackboardEnabled,
    blackboardStickyNotes[] {
      _key,
      lines,
      tone
    },
    blackboardBeforeImage ${IMAGE_PROJECTION},
    blackboardAfterImage ${IMAGE_PROJECTION},
    blackboardActions[] {
      _key,
      label,
      href,
      external,
      primary
    }
  }
`);

export const ABOUT_PAGE_QUERY = defineQuery(`
  *[_type == "aboutPage" && _id == "aboutPage"][0] {
    title,
    subtitle,
    banner ${PAGE_BANNER_PROJECTION},
    storyPullHeading,
    affiliationLabel,
    storyParagraphs,
    institutionalRoots[]-> ${PARTNER_PROJECTION},
    missionHeading,
    missionBody,
    visionHeading,
    visionBody,
    boardEnabled,
    boardHeading,
    boardSubtitle,
    boardCta ${CTA_LINK_PROJECTION},
    advisorHeading,
    advisors[]-> {
      _id,
      name,
      role,
      bio,
      accent,
      photo ${IMAGE_PROJECTION},
      linkedinUrl,
      email
    },
    boardMembers[]-> {
      _id,
      name,
      role,
      bio,
      accent,
      photo ${IMAGE_PROJECTION},
      linkedinUrl,
      email
    },
    honoraryBoardHeading,
    honoraryBoardMembers[]-> {
      _id,
      name,
      role,
      bio,
      accent,
      photo ${IMAGE_PROJECTION},
      linkedinUrl,
      email
    },
    followEnabled,
    followHeading,
    followSubtitle,
    followSocials[] {
      _key,
      platform,
      handle,
      href,
      showOnAbout,
      showOnContact
    }
  }
`);

export const COMMITTEES_PAGE_QUERY = defineQuery(`
  *[_type == "committeesPage" && _id == "committeesPage"][0] {
    title,
    subtitle,
    seoDescription,
    banner ${PAGE_BANNER_PROJECTION},
    tracks[]-> {
      _id,
      label,
      "slug": slug.current,
      description,
      accentTone,
      committees[]-> {
        _id,
        name,
        "slug": slug.current,
        lead,
        description,
        image ${IMAGE_PROJECTION}
      }
    },
    bottomCta ${CTA_BANNER_PROJECTION}
  }
`);

export const ACTIVITIES_PAGE_QUERY = defineQuery(`
  *[_type == "activitiesPage" && _id == "activitiesPage"][0] {
    title,
    subtitle,
    seoDescription,
    banner ${PAGE_BANNER_PROJECTION},
    activities[]-> {
      _id,
      title,
      summary,
      highlights,
      image ${IMAGE_PROJECTION}
    },
    bottomCta ${CTA_BANNER_PROJECTION}
  }
`);

export const CONTACT_PAGE_QUERY = defineQuery(`
  *[_type == "contactPage" && _id == "contactPage"][0] {
    title,
    subtitle,
    seoDescription,
    banner ${PAGE_BANNER_PROJECTION},
    formHeading,
    formSubtitle,
    inquiryTopics,
    directContactHeading,
    directContactBody,
    primaryEmailOverride,
    campusLocation,
    campusDetail,
    socialsHeading,
    contactSocials[] {
      _key,
      platform,
      handle,
      href,
      showOnAbout,
      showOnContact
    }
  }
`);

export const EVENTS_PAGE_QUERY = defineQuery(`{
  "page": *[_type == "eventsPage" && _id == "eventsPage"][0] {
    title,
    subtitle,
    seoTitle,
    seoDescription,
    featuredOngoingEvent-> ${EVENT_PROJECTION},
    listHeading,
    listSubtitle,
    showStatusFilters,
    bottomCta ${CTA_BANNER_PROJECTION}
  },
  "events": *[_type == "event" && defined(slug.current)] | order(startDate desc) ${EVENT_PROJECTION}
}`);

export const EVENT_BY_SLUG_QUERY = defineQuery(`{
  "event": *[_type == "event" && slug.current == $slug][0] ${EVENT_PROJECTION},
  "hasAnyEvents": count(*[_type == "event"]) > 0
}`);
