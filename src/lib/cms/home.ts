import { CHAPTER_PARTNER_LOGOS } from "@/lib/cms/site-settings";
import type { HomePageData } from "@/lib/cms/types";
import { sanityFetch } from "@/lib/sanity/client";
import { mapHomePage, type RawHomePage } from "@/lib/sanity/mappers";
import { HOME_PAGE_QUERY, SANITY_TAGS } from "@/lib/sanity/queries";

const DEFAULT_HOME_DATA: HomePageData = {
  hero: {
    taglineLines: [
      "Cairo University's IEEE EMBS chapter,",
      "building biomedical systems and research.",
    ],
    headlinePrefix: "You make us",
    headlineEmphasis: "who we are",
    scrollAriaLabel: "Scroll to next section",
    nodeClickBehavior: "lightbox",
    moments: [
      {
        img: "/images/polaroid-events.jpg",
        title: "CUBES Summit",
        tag: "Events",
        alt: "Students seated in a Cairo University summit auditorium",
        route: "/events/cubes-2026",
      },
      {
        img: "/images/polaroid-activities.jpg",
        title: "Robotics Lab",
        tag: "Activities",
        alt: "Engineering students wiring a robotics prototype together",
        route: "/activities",
      },
      {
        img: "/images/polaroid-committees.jpg",
        title: "AI & Signals",
        tag: "Committees",
        alt: "Students reviewing ECG waveforms and code notebooks",
        route: "/committees",
      },
      {
        img: "/images/embs-s-society.webp",
        title: "Chapter Family",
        tag: "About",
        alt: "IEEE EMBS Cairo University members gathered by the Nile",
        route: "/about",
      },
      {
        img: "/images/embs-e-engineering.jpg",
        title: "Prosthetics Lab",
        tag: "Projects",
        alt: "Biomedical prosthetic hand prototype on a lab bench",
        route: "/activities",
      },
      {
        img: "/images/embs-b-biology.jpg",
        title: "Bio Microscopy",
        tag: "R&D",
        alt: "Fluorescence microscope illuminated in a biomedical lab",
        route: "/committees",
      },
      {
        img: "/images/embs-m-medicine.jpg",
        title: "Med Imaging",
        tag: "Clinical",
        alt: "Clinical MRI scanner room and diagnostic display",
        route: "/activities",
      },
    ],
    cornerPromo: {
      enabled: false,
      title: "Member recruitment is open",
      description:
        "Join a Technical, Creative, or Operations committee for the new season.",
      ctaLabel: "Apply now",
      ctaHref: "/join",
      image: {
        src: "/images/activities-electronics-bench.jpg",
        alt: "Biomedical engineering bench with oscilloscope displaying an ECG waveform",
        objectPosition: "75% 48%",
      },
    },
  },
  belowHeroPromo: {
    enabled: false,
    title: "CUBES Summit 2027 registration is open",
    description:
      "Reserve your seat for Cairo University's flagship biomedical engineering summit featuring clinical keynotes, student hardware booths, and CV clinics.",
    ctaLabel: "Register now",
    ctaHref: "/events/cubes-2027",
    image: {
      src: "/images/events-cubes-keynote.jpg",
      alt: "Keynote speaker presenting biomedical waveforms on stage inside Cairo University auditorium",
      objectPosition: "65% 45%",
    },
  },
  trustedBy: {
    enabled: true,
    heading: "Trusted by",
    partners: [
      CHAPTER_PARTNER_LOGOS.sbme,
      CHAPTER_PARTNER_LOGOS.cairoUniversity,
      CHAPTER_PARTNER_LOGOS.engineeringFaculty,
      CHAPTER_PARTNER_LOGOS.cubes,
      CHAPTER_PARTNER_LOGOS.gesca,
      CHAPTER_PARTNER_LOGOS.ieeeEmbs,
    ],
  },
  whatIsEmbs: {
    enabled: true,
    heading: "What is EMBS",
    defaultActiveLetter: "S",
    pillars: [
      {
        id: "engineering",
        letter: "E",
        rest: "ngineering",
        description:
          "Turning biomedical theory into hardware, embedded prosthetics, medical AI models, and full-stack software built by Cairo University engineers.",
        img: "/images/embs-e-engineering.jpg",
        alt: "Articulated bionic prosthetic hand under cobalt and teal studio light",
        objectPosition: "50% 32%",
      },
      {
        id: "medicine",
        letter: "M",
        rest: "edicine",
        description:
          "Grounding every technical project in real clinical workflows, diagnostic imaging systems, hospital equipment planning, and patient impact.",
        img: "/images/embs-m-medicine.jpg",
        alt: "Surgeon working beneath an LED operating room lamp in purple and teal scrubs",
        objectPosition: "50% 38%",
      },
      {
        id: "biology",
        letter: "B",
        rest: "iology",
        description:
          "Studying neural signals, cellular mechanics, and human physiology through research reading circles and graduation-level prototypes.",
        img: "/images/embs-b-biology.jpg",
        alt: "Biomedical researcher pipetting purple and blue biological samples into microcentrifuge tubes",
        objectPosition: "50% 52%",
      },
      {
        id: "society",
        letter: "S",
        rest: "ociety",
        description:
          "A student-led community connecting Cairo University talent with global IEEE networks, industry mentors, and lifelong teammates.",
        img: "/images/embs-s-society.webp",
        alt: "IEEE EMBS Cairo University student chapter group photo by the Nile",
      },
    ],
  },
  whatWeDo: {
    enabled: true,
    heading: "What we do",
    cards: [
      {
        caption: "Events",
        route: "/events",
        img: "/images/polaroid-events.jpg",
        alt: "Packed university engineering summit auditorium",
      },
      {
        caption: "Activities",
        route: "/activities",
        img: "/images/polaroid-activities.jpg",
        alt: "Hands-on student robotics and electronics workshop",
      },
      {
        caption: "Committees",
        route: "/committees",
        img: "/images/polaroid-committees.jpg",
        alt: "Biomedical engineering committee collaborating on signals and code",
      },
      {
        caption: "Our Family",
        route: "/about",
        img: "/images/embs-s-society.webp",
        alt: "IEEE EMBS Cairo University chapter members gathered by the Nile",
      },
      {
        caption: "Top Leaders",
        route: "/leaderboards",
        img: "/images/embs-e-engineering.jpg",
        alt: "Biomedical prosthetic arm prototype on lab bench",
      },
    ],
  },
  blackboard: {
    enabled: true,
    ariaLabel: "Join EMBS",
    stickyNotes: [
      { id: "note-dept", lines: ["CU", "SBME"], tone: "yellow" },
      { id: "note-embs", lines: ["IEEE", "EMBS"], tone: "lilac" },
    ],
    beforeImage: {
      src: "/images/chalkboard-equations.jpg",
      alt: "Classroom blackboard filled with handwritten math and biomedical engineering equations",
    },
    afterImage: {
      src: "/images/chalkboard-join-embs.jpg",
      alt: "Hand-chalked Join EMBS! with sketchy underlines, stars, and rocket doodles on a wiped blackboard",
    },
    actions: [
      { href: "/join", label: "Join the chapter", primary: true },
      { href: "/committees", label: "Explore committees", primary: false },
    ],
  },
};

export async function getHomePageData(): Promise<HomePageData> {
  const raw = await sanityFetch<RawHomePage>({
    query: HOME_PAGE_QUERY,
    tags: [SANITY_TAGS.homePage],
  });
  return mapHomePage(raw, DEFAULT_HOME_DATA);
}
