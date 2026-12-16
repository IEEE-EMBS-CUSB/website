export interface PromoAnnouncement {
  enabled: boolean;
  title: string;
  description?: string;
  ctaLabel: string;
  ctaHref: string;
  external?: boolean;
  image?: {
    src: string;
    alt: string;
    objectPosition?: string;
  };
}

/**
 * Preview configs for all 3 toggleable landing-page promo placements so you can
 * compare them live on `/` and pick one for Sanity.
 */
export const HEADER_PROMO_PREVIEW: PromoAnnouncement = {
  enabled: true,
  title: "Option 1 (Header): CUBES Summit 2027 registration is open",
  ctaLabel: "Register now",
  ctaHref: "/events/cubes",
};

export const HERO_CORNER_PROMO_PREVIEW: PromoAnnouncement = {
  enabled: true,
  title: "Option 2 (Mini spotlight): Member recruitment is open",
  description:
    "Join a Technical, Creative, or Operations committee for the new season.",
  ctaLabel: "Apply now",
  ctaHref: "/join",
  image: {
    src: "/images/activities-electronics-bench.jpg",
    alt: "Biomedical engineering bench with oscilloscope displaying an ECG waveform",
    objectPosition: "75% 48%",
  },
};

export const MID_PAGE_PROMO_PREVIEW: PromoAnnouncement = {
  enabled: true,
  title: "CUBES Summit 2027 registration is open",
  description:
    "Option 3 (Directly below the hero, above Trusted by): Reserve your seat for Cairo University's flagship biomedical engineering summit featuring clinical keynotes, student hardware booths, and CV clinics.",
  ctaLabel: "Register for CUBES",
  ctaHref: "/events/cubes",
  image: {
    src: "/images/events-cubes-keynote.jpg",
    alt: "Keynote speaker presenting biomedical waveforms on stage inside Cairo University auditorium",
    objectPosition: "65% 45%",
  },
};
