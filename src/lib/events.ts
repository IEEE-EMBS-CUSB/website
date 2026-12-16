import { CHAPTER_PARTNER_LOGOS } from "@/lib/cms/site-settings";
import type {
  EventAgendaItem,
  EventBrandingConfig,
  EventDocument,
  EventFaqItem,
  EventGalleryPhoto,
  EventHighlightPillar,
  EventSectionBlock,
  EventsPageData,
  EventSpeaker,
  EventSponsor,
  EventStatus,
} from "@/lib/cms/types";
import { sanityFetch } from "@/lib/sanity/client";
import {
  mapEventDocument,
  mapEventsPage,
  type RawEventDocument,
  type RawEventsPageBundle,
} from "@/lib/sanity/mappers";
import {
  EVENT_BY_SLUG_QUERY,
  EVENTS_PAGE_QUERY,
  SANITY_TAGS,
} from "@/lib/sanity/queries";

export type {
  EventAgendaItem,
  EventBrandingConfig,
  EventDocument,
  EventFaqItem,
  EventGalleryPhoto,
  EventHighlightPillar,
  EventSectionBlock,
  EventsPageData,
  EventSpeaker,
  EventSponsor,
  EventStatus,
};

export type SanityEventDocument = EventDocument;

const FALLBACK_SPONSORS: readonly EventSponsor[] = [
  {
    id: "sponsor-sbme",
    name: CHAPTER_PARTNER_LOGOS.sbme.name,
    tier: "Academic Partner",
    logoSrc: CHAPTER_PARTNER_LOGOS.sbme.logoSrc,
    width: 140,
    height: 82,
  },
  {
    id: "sponsor-faculty",
    name: CHAPTER_PARTNER_LOGOS.engineeringFaculty.name,
    tier: "Host Institution",
    logoSrc: CHAPTER_PARTNER_LOGOS.engineeringFaculty.logoSrc,
    width: 88,
    height: 88,
  },
  {
    id: "sponsor-gesca",
    name: CHAPTER_PARTNER_LOGOS.gesca.name,
    tier: "Silver Sponsor",
    logoSrc: CHAPTER_PARTNER_LOGOS.gesca.logoSrc,
    width: 96,
    height: 96,
  },
  {
    id: "sponsor-cu",
    name: CHAPTER_PARTNER_LOGOS.cairoUniversity.name,
    tier: "Institutional Patron",
    logoSrc: CHAPTER_PARTNER_LOGOS.cairoUniversity.logoSrc,
    width: 74,
    height: 94,
  },
];

const SAMPLE_GALLERY_5: readonly EventGalleryPhoto[] = [
  {
    id: "g-auditorium",
    src: "/images/polaroid-events.jpg",
    alt: "Students seated across a packed Cairo University auditorium during a keynote",
    caption: "Opening keynote inside Cairo University Grand Hall",
    objectPosition: "50% 45%",
  },
  {
    id: "g-stage",
    src: "/images/events-cubes-keynote.jpg",
    alt: "Speaker presenting biomedical waveforms on stage during the summit",
    caption: "Clinical biosignals and radiology keynote session",
    objectPosition: "65% 45%",
  },
  {
    id: "g-prosthetics",
    src: "/images/embs-e-engineering.jpg",
    alt: "Undergraduate prosthetic hand prototype displayed on a lab bench",
    caption: "Student prosthetic hand prototype on the exhibition floor",
    objectPosition: "50% 24%",
  },
  {
    id: "g-robotics",
    src: "/images/polaroid-activities.jpg",
    alt: "Student team testing a wired robotics platform on a wooden bench",
    caption: "Live robotics and embedded hardware booth demos",
    objectPosition: "50% 48%",
  },
  {
    id: "g-family",
    src: "/images/embs-s-society.webp",
    alt: "IEEE EMBS Cairo University organizers and members gathered together after the event",
    caption: "Organizing committees and volunteers after closing remarks",
    objectPosition: "50% 42%",
  },
];

const SAMPLE_GALLERY_10: readonly EventGalleryPhoto[] = [
  ...SAMPLE_GALLERY_5,
  {
    id: "g-campus",
    src: "/images/about-campus-engineering.jpg",
    alt: "Cairo University engineering students discussing notebooks and hardware outside the faculty hall",
    caption: "Pre-session networking outside the Faculty of Engineering",
    objectPosition: "50% 42%",
  },
  {
    id: "g-bench",
    src: "/images/activities-electronics-bench.jpg",
    alt: "Biomedical engineering bench with oscilloscope displaying an ECG trace beside a PCB",
    caption: "ECG acquisition and signal-filtering demo station",
    objectPosition: "50% 50%",
  },
  {
    id: "g-committees",
    src: "/images/polaroid-committees.jpg",
    alt: "Undergraduate members reviewing code and sensor diagrams together during a technical session",
    caption: "Committee mentors walking attendees through live sensor code",
    objectPosition: "50% 42%",
  },
  {
    id: "g-imaging",
    src: "/images/embs-m-medicine.jpg",
    alt: "Clinical MRI scanner room and diagnostic imaging console",
    caption: "Clinical imaging systems showcase with partner hospital engineers",
    objectPosition: "50% 45%",
  },
  {
    id: "g-bioscience",
    src: "/images/embs-b-biology.jpg",
    alt: "Biomedical engineering laboratory setup with microscopy and biological analysis tools",
    caption: "Bio-instrumentation and laboratory diagnostics spotlight",
    objectPosition: "50% 45%",
  },
];

const EVENTS_LIST: readonly EventDocument[] = [
  {
    id: "cubes-2027",
    slug: "cubes",
    platformEventSlug: "cubes-2027",
    status: "ongoing",
    title: "CUBES Summit 2027",
    tagline:
      "Cairo University's flagship student biomedical engineering summit bringing clinicians, medtech engineers, and undergraduate builders onto one stage.",
    dateLabel: "Mar 14, 2027",
    timeLabel: "10:00 AM - 6:30 PM (Cairo Time)",
    format: "Flagship Summit",
    venue: "Cairo University Faculty of Engineering Auditorium, Giza",
    locationUrl:
      "https://maps.google.com/?q=Faculty+of+Engineering+Cairo+University",
    summary:
      "Full-day biomedical engineering summit pairing clinical keynotes, a student hardware expo, CV review clinics, and direct career tables with Egyptian and regional medtech teams.",
    branding: {
      headerImageUrl: "/images/events-cubes-keynote.jpg",
      headerImageAlt:
        "Keynote speaker presenting biomedical waveforms inside a Cairo University summit auditorium",
      headerImagePosition: "68% 45%",
      logoUrl: "/images/cubes-logo.png",
      accentColor: "#ffc627",
    },
    showBackLink: true,
    showLogo: true,
    showRegistration: true,
    showLogistics: true,
    sections: [
      {
        _type: "overviewBlock",
        _key: "cubes-overview",
        heading: "About this event",
        paragraphs: [
          "The Cairo University Biomedical Engineering Summit (CUBES) is IEEE EMBS CUSB's flagship annual gathering. Every spring, students from Cairo University and visiting Egyptian engineering faculties step into the grand auditorium to hear how medical devices, clinical software, and hospital infrastructure operate beyond textbooks.",
          "Alongside main stage keynotes, chapter committees open live demonstration booths featuring working EMG prosthetic arms, ECG arrhythmia classifiers, Unity rehabilitation games, and hospital planning models. Attendees can also reserve 1-on-1 CV review clinics and lab walkthroughs through the registration portal.",
        ],
        showHighlights: true,
        highlightsHeading: "Highlights",
        highlights: [
          {
            id: "keynotes",
            title: "Clinical and industry keynotes",
            description:
              "Practicing physicians, hospital biomedical engineers, and R&D leads unpack real deployment bottlenecks rather than marketing slides.",
          },
          {
            id: "expo",
            title: "Student hardware and software expo",
            description:
              "Committees demo live prototypes on the exhibition floor so attendees can test sensors, inspect PCBs, and ask builders how each system works.",
          },
          {
            id: "careers",
            title: "Medtech career and CV clinics",
            description:
              "Partner companies and alumni host bookable CV reviews, internship briefings, and candid career Q&A sessions throughout the afternoon.",
          },
        ],
      },
      {
        _type: "galleryBlock",
        _key: "cubes-gallery",
        heading: "Event gallery",
        subtitle:
          "Highlights from recent CUBES editions and student exhibition booths across Cairo University.",
        photos: SAMPLE_GALLERY_5,
      },
      {
        _type: "agendaBlock",
        _key: "cubes-agenda",
        heading: "Agenda",
        subtitle: "Session times are listed in Cairo local time.",
        items: [
          {
            id: "ag-checkin",
            time: "10:00 AM",
            duration: "60 min",
            title: "Registration check-in & student prototype expo doors open",
            track: "Main Stage",
            location: "Grand Auditorium Foyer",
            description:
              "Badge pickup, QR check-in, and early access to committee hardware and software booths.",
          },
          {
            id: "ag-keynote",
            time: "11:00 AM",
            duration: "50 min",
            title:
              "AI-assisted radiology workflows inside Egyptian university hospitals",
            track: "Main Stage",
            speaker: "SBME Faculty Keynote",
            location: "Grand Auditorium",
            description:
              "How diagnostic models move from clean benchmark datasets into real clinical PACS infrastructure.",
          },
          {
            id: "ag-cv",
            time: "12:30 PM",
            duration: "90 min",
            title: "1-on-1 Biomedical CV & Portfolio Clinic",
            track: "Career Track",
            speaker: "Partner Industry Mentors",
            location: "Seminar Wing, Room 204",
            description:
              "Bookable 15-minute review slots covering internships, research CVs, and clinical engineering portfolios.",
          },
          {
            id: "ag-emg",
            time: "1:00 PM",
            duration: "60 min",
            title: "Prosthetic EMG Hardware Bench Walkthrough",
            track: "Lab Floor",
            speaker: "Robotics & Automation Squad",
            location: "Exhibition Bay B",
            description:
              "Live inspection of forearm electrode placement, analog front-ends, real-time filtering, and tendon actuation.",
          },
          {
            id: "ag-panel",
            time: "2:45 PM",
            duration: "60 min",
            title: "Clinical engineering vs. biomedical R&D career panel",
            track: "Main Stage",
            speaker: "Industry & Alumni Panelists",
            location: "Grand Auditorium",
            description:
              "Honest comparison of hospital field engineering, medical device R&D, and postgraduate tracks.",
          },
          {
            id: "ag-closing",
            time: "4:30 PM",
            duration: "45 min",
            title: "Student prototype awards & closing remarks",
            track: "Main Stage",
            location: "Grand Auditorium",
            description:
              "Faculty recognition of standout undergraduate prototypes and group chapter photo.",
          },
        ],
      },
      {
        _type: "sessionsBlock",
        _key: "cubes-sessions",
        heading: "Sessions & Workshops",
        openSubtitle:
          "Reserve individual workshop or clinic seats after completing event registration.",
        closedSubtitle: "Session booking is currently closed.",
      },
      {
        _type: "speakersBlock",
        _key: "cubes-speakers",
        heading: "Featured speakers",
        speakers: [
          {
            id: "speaker-1",
            name: "SBME Faculty Speaker",
            title: "Professor of Biomedical Engineering",
            organization: "SBME Department, Cairo University",
          },
          {
            id: "speaker-2",
            name: "Clinical Imaging Specialist",
            title: "Senior Clinical Imaging Engineer",
            organization: "Regional Medical Technology Partner",
          },
          {
            id: "speaker-3",
            name: "Biomedical Robotics Lead",
            title: "Lead Embedded Systems Engineer",
            organization: "Biomedical Robotics Alumni Network",
          },
        ],
      },
      {
        _type: "sponsorsBlock",
        _key: "cubes-sponsors",
        heading: "Sponsors & Partners",
        subtitle:
          "Academic institutions and industry partners supporting this event.",
        sponsors: FALLBACK_SPONSORS,
      },
      {
        _type: "faqBlock",
        _key: "cubes-faq",
        heading: "Frequently asked questions",
        items: [
          {
            id: "faq-open",
            question: "Who can attend CUBES Summit?",
            answer:
              "Registration is open to Cairo University undergraduates as well as biomedical, electrical, and computer engineering students from other Egyptian universities.",
          },
          {
            id: "faq-sessions",
            question: "How do I book CV clinics or lab walkthroughs?",
            answer:
              "Complete main event registration on the Member Portal first. Once your ticket is confirmed, you can reserve individual session slots directly from your ticket page.",
          },
        ],
      },
    ],
    coverImage: {
      src: "/images/events-cubes-keynote.jpg",
      alt: "Keynote speaker presenting biomedical waveforms on stage inside a deep navy university auditorium",
      objectPosition: "68% 45%",
    },
  },
  {
    id: "clinical-imaging-seminar",
    slug: "clinical-imaging-seminar",
    platformEventSlug: "clinical-imaging-seminar",
    status: "upcoming",
    title: "Clinical Imaging & Hospital Safety Seminar",
    tagline:
      "Inside real MRI suites, preventive maintenance schedules, and clinical fault diagnostics across Cairo hospitals.",
    dateLabel: "Feb 20, 2027",
    timeLabel: "11:00 AM - 3:00 PM (Cairo Time)",
    format: "Clinical Talk",
    venue: "SBME Seminar Hall, Cairo University",
    summary:
      "Visiting hospital field engineers walk through MRI room shielding, calibration workflows, and patient-monitor electrical safety audits.",
    branding: {
      headerImageUrl: "/images/embs-m-medicine.jpg",
      headerImageAlt: "Hospital MRI scanner room and diagnostic patient monitor",
      headerImagePosition: "50% 45%",
      logoUrl: "/ieee-embs-logo.png",
      accentColor: "#009ca6",
    },
    showBackLink: true,
    showLogo: true,
    showRegistration: true,
    showLogistics: true,
    sections: [
      {
        _type: "overviewBlock",
        _key: "imaging-overview",
        heading: "About this event",
        paragraphs: [
          "Hosted in collaboration with the Medical Equipment and Planning committee, this seminar gives undergraduates a realistic view of clinical engineering inside busy Egyptian hospitals.",
          "Speakers walk through real site-planning drawings, RF shielding checklists, and preventive calibration case studies before opening the floor for student Q&A.",
        ],
        showHighlights: true,
        highlightsHeading: "Highlights",
        highlights: [
          {
            id: "site-planning",
            title: "MRI suite site planning",
            description:
              "How structural, cryogenic, and RF shielding requirements shape real hospital floor plans for 1.5T and 3T scanners.",
          },
          {
            id: "safety-audits",
            title: "Electrical safety & calibration",
            description:
              "Practical walkthrough of IEC leakage-current limits, patient monitor alarm testing, and maintenance logs.",
          },
        ],
      },
      {
        _type: "galleryBlock",
        _key: "imaging-gallery",
        heading: "Event gallery",
        subtitle:
          "Preview snapshots from hospital imaging walkthroughs and calibration bench demos.",
        photos: [
          {
            id: "img-gal-1",
            src: "/images/embs-m-medicine.jpg",
            alt: "Hospital MRI scanner suite inspected during clinical engineering walkthroughs",
            caption: "1.5T and 3T MRI suite shielding and layout walkthrough",
            objectPosition: "50% 45%",
          },
          {
            id: "img-gal-2",
            src: "/images/activities-electronics-bench.jpg",
            alt: "Oscilloscope and calibration bench used for patient-monitor electrical safety testing",
            caption: "Electrical safety and signal calibration bench setup",
            objectPosition: "50% 50%",
          },
        ],
      },
      {
        _type: "agendaBlock",
        _key: "imaging-agenda",
        items: [
          {
            id: "img-1",
            time: "11:00 AM",
            duration: "60 min",
            title: "MRI room shielding and hospital installation constraints",
            speaker: "Visiting Field Service Engineer",
            location: "SBME Seminar Hall",
            description:
              "Reviewing architectural drawings, quench pipe routing, and fringe-field safety zones.",
          },
          {
            id: "img-2",
            time: "12:30 PM",
            duration: "60 min",
            title:
              "Live walkthrough of patient monitor calibration and safety checks",
            location: "SBME Seminar Hall",
            description:
              "Hands-on demonstration of alarm verification and electrical leakage testing.",
          },
          {
            id: "img-3",
            time: "2:00 PM",
            duration: "45 min",
            title: "Open Q&A with visiting hospital biomedical engineers",
            location: "SBME Seminar Hall",
          },
        ],
      },
      {
        _type: "speakersBlock",
        _key: "imaging-speakers",
        speakers: [
          {
            id: "imaging-speaker-1",
            name: "Field Service Engineering Guest",
            title: "Senior Field Service Engineer",
            organization: "Cairo Diagnostic Imaging Center",
          },
        ],
      },
      {
        _type: "sponsorsBlock",
        _key: "imaging-sponsors",
        sponsors: FALLBACK_SPONSORS.slice(0, 2),
      },
    ],
    coverImage: {
      src: "/images/embs-m-medicine.jpg",
      alt: "Clinical MRI scanner room and diagnostic patient monitor console",
      objectPosition: "50% 45%",
    },
  },
  {
    id: "prototype-demo-day",
    slug: "prototype-demo-day",
    platformEventSlug: "prototype-demo-day",
    status: "upcoming",
    title: "Mid-Season Prototype Demo Day",
    tagline:
      "Open faculty bench testing where technical committees put early hardware and software builds under peer review.",
    dateLabel: "Jan 28, 2027",
    timeLabel: "12:00 PM - 5:00 PM (Cairo Time)",
    format: "Exhibition",
    venue: "Engineering Faculty Courtyard & Lab Wing",
    summary:
      "Technical committees set up working benches for open faculty and peer testing ahead of spring exhibitions and regional student competitions.",
    branding: {
      headerImageUrl: "/images/activities-electronics-bench.jpg",
      headerImageAlt: "Biomedical engineering bench with oscilloscope and PCB",
      headerImagePosition: "50% 50%",
      logoUrl: "/ieee-embs-logo.png",
      accentColor: "#00629b",
    },
    showBackLink: true,
    showLogo: true,
    showRegistration: true,
    showLogistics: true,
    sections: [
      {
        _type: "overviewBlock",
        _key: "demo-overview",
        heading: "About this event",
        paragraphs: [
          "Mid-Season Prototype Demo Day pushes every technical team to move code and circuits off personal laptops and onto a public bench.",
          "Visiting SBME faculty and senior alumni inspect wiring, test real-time latency, and give structured feedback while there is still time to iterate before spring.",
        ],
        showHighlights: true,
        highlightsHeading: "Highlights",
        highlights: [
          {
            id: "hardware-benches",
            title: "Live hardware stress tests",
            description:
              "Robotics and Automation squads run real sensor-to-actuator trials under unfamiliar test subjects.",
          },
          {
            id: "ml-critique",
            title: "Model & interface reviews",
            description:
              "AI, Web, and Game Development teams present live demos and receive architecture feedback from alumni engineers.",
          },
        ],
      },
      {
        _type: "agendaBlock",
        _key: "demo-agenda",
        items: [
          {
            id: "demo-1",
            time: "12:00 PM",
            duration: "90 min",
            title: "Bench setup and oscilloscope verification checks",
            location: "Lab Wing",
          },
          {
            id: "demo-2",
            time: "1:30 PM",
            duration: "120 min",
            title: "Open walkthrough for students and faculty advisors",
            location: "Faculty Courtyard",
          },
          {
            id: "demo-3",
            time: "3:30 PM",
            duration: "90 min",
            title: "Structured critique rounds with R&D and alumni mentors",
            location: "Lab Wing",
          },
        ],
      },
    ],
    coverImage: {
      src: "/images/activities-electronics-bench.jpg",
      alt: "Biomedical engineering bench with oscilloscope displaying an ECG waveform next to a PCB and breadboard",
      objectPosition: "50% 50%",
    },
  },
  {
    id: "season-26-opening",
    slug: "season-26-opening",
    platformEventSlug: null,
    status: "past",
    title: "Season 26/27 Opening Ceremony",
    tagline:
      "Launching the academic year with chapter committees, live project booths, and incoming member orientation.",
    dateLabel: "Oct 18, 2026",
    timeLabel: "1:00 PM - 5:00 PM (Cairo Time)",
    format: "Chapter Launch",
    venue: "Cairo University Faculty of Engineering",
    summary:
      "Kicked off the academic year with track introductions from committee heads, alumni spotlights, and live Q&A booths for prospective members.",
    branding: {
      headerImageUrl: "/images/about-campus-engineering.jpg",
      headerImageAlt: "Engineering students collaborating on Cairo University steps",
      headerImagePosition: "50% 42%",
      logoUrl: "/ieee-embs-logo.png",
      accentColor: "#772583",
    },
    showBackLink: true,
    showLogo: true,
    showRegistration: false,
    showLogistics: true,
    sections: [
      {
        _type: "overviewBlock",
        _key: "opening-overview",
        heading: "Event recap",
        paragraphs: [
          "The Season 26/27 Opening Ceremony welcomed incoming undergraduates into the chapter with live demonstrations from every Technical, Creative, and Operations committee.",
          "Students toured prototype tables, spoke directly with committee directors, and learned how weekly workshops connect to graduation-level biomedical projects.",
        ],
        showHighlights: true,
        highlightsHeading: "Highlights",
        highlights: [
          {
            id: "roadmap",
            title: "Committee showcase",
            description:
              "Interactive booths where prospective members tried out hardware kits, design collateral, and web tools built in prior seasons.",
          },
        ],
      },
      {
        _type: "galleryBlock",
        _key: "opening-gallery",
        heading: "Event gallery",
        photos: [
          {
            id: "op-1",
            src: "/images/about-campus-engineering.jpg",
            alt: "Students reviewing laptops and circuit notebooks outside the engineering faculty hall",
            caption: "Committee booths outside the engineering building",
            objectPosition: "50% 42%",
          },
          {
            id: "op-2",
            src: "/images/polaroid-committees.jpg",
            alt: "Incoming members reviewing ECG diagrams and code with committee mentors",
            caption: "Technical track Q&A table with incoming freshmen",
            objectPosition: "50% 42%",
          },
          {
            id: "op-3",
            src: "/images/activities-electronics-bench.jpg",
            alt: "Oscilloscope and microcontroller kit displayed for prospective members",
            caption: "Live electronics bench demo prepared by hardware committees",
            objectPosition: "50% 50%",
          },
          {
            id: "op-4",
            src: "/images/embs-s-society.webp",
            alt: "IEEE EMBS Cairo University chapter members gathered together",
            caption: "Chapter group photo closing out opening day",
            objectPosition: "50% 42%",
          },
        ],
      },
      {
        _type: "agendaBlock",
        _key: "opening-agenda",
        items: [
          {
            id: "open-1",
            time: "1:00 PM",
            duration: "60 min",
            title: "Welcome address and chapter roadmap",
            location: "Main Lecture Hall",
          },
          {
            id: "open-2",
            time: "2:30 PM",
            duration: "90 min",
            title:
              "Committee booth tour across Technical, Creative, and Operations tracks",
            location: "Faculty Courtyard",
          },
          {
            id: "open-3",
            time: "4:00 PM",
            duration: "60 min",
            title: "Recruitment Q&A and onboarding sign-ups",
            location: "Faculty Courtyard",
          },
        ],
      },
      {
        _type: "sponsorsBlock",
        _key: "opening-sponsors",
        sponsors: FALLBACK_SPONSORS.slice(0, 2),
      },
    ],
    coverImage: {
      src: "/images/about-campus-engineering.jpg",
      alt: "Cairo University engineering students discussing notebooks and breadboards outside a sandstone faculty hall",
      objectPosition: "50% 42%",
    },
  },
  {
    id: "cubes-2026",
    slug: "cubes-2026",
    platformEventSlug: null,
    status: "past",
    title: "CUBES Summit 2026 Archive",
    tagline:
      "Preserved highlights, photo gallery, and program archive from our 2026 flagship biomedical engineering summit.",
    dateLabel: "Mar 22, 2026",
    timeLabel: "Full-Day Archive",
    format: "Flagship Summit",
    venue: "Cairo University Grand Hall",
    summary:
      "Brought together over 600 biomedical engineering students, hospital specialists, and medtech sponsors across two keynote tracks and a student exhibition floor.",
    branding: {
      headerImageUrl: "/images/polaroid-events.jpg",
      headerImageAlt: "Packed Cairo University auditorium during CUBES 2026",
      headerImagePosition: "50% 45%",
      logoUrl: "/images/cubes-logo.png",
      accentColor: "#ffc627",
    },
    showBackLink: true,
    showLogo: true,
    showRegistration: false,
    showLogistics: true,
    sections: [
      {
        _type: "overviewBlock",
        _key: "c26-overview",
        heading: "Event recap",
        paragraphs: [
          "CUBES Summit 2026 filled Cairo University Grand Hall for a full day of talks spanning clinical biosignals, prosthetics, hospital IT, and medical device startups.",
          "Twenty undergraduate prototype teams exhibited live demos judged by SBME faculty alongside sponsor networking tables for summer internships.",
        ],
        showHighlights: true,
        highlightsHeading: "Highlights",
        highlights: [
          {
            id: "archive-expo",
            title: "Twenty student prototypes on display",
            description:
              "Undergraduate teams presented functional biomedical hardware and diagnostic software developed across the season.",
          },
          {
            id: "archive-talks",
            title: "Six clinical and industry keynotes",
            description:
              "Hospital engineers, researchers, and alumni speakers addressed over 600 attendees across two auditorium tracks.",
          },
        ],
      },
      {
        _type: "galleryBlock",
        _key: "c26-gallery",
        heading: "Event gallery",
        photos: SAMPLE_GALLERY_10,
      },
      {
        _type: "agendaBlock",
        _key: "c26-agenda",
        items: [
          {
            id: "c26-1",
            time: "10:30 AM",
            duration: "120 min",
            title: "Clinical and industry keynotes across two parallel tracks",
            track: "Main Stage",
            location: "Grand Hall",
          },
          {
            id: "c26-2",
            time: "1:30 PM",
            duration: "120 min",
            title: "Student hardware and software exhibition floor",
            track: "Expo Floor",
            location: "Exhibition Hall",
          },
          {
            id: "c26-3",
            time: "3:30 PM",
            duration: "90 min",
            title: "Medtech sponsor internship briefings and networking",
            track: "Career Lounge",
            location: "Partner Lounge",
          },
        ],
      },
      {
        _type: "sponsorsBlock",
        _key: "c26-sponsors",
        sponsors: FALLBACK_SPONSORS,
      },
    ],
    coverImage: {
      src: "/images/polaroid-events.jpg",
      alt: "Students seated across a packed Cairo University summit auditorium during CUBES",
      objectPosition: "50% 45%",
    },
  },
];

function getDefaultEventsPageData(): EventsPageData {
  const ongoingEvent = EVENTS_LIST.find((event) => event.status === "ongoing");

  return {
    title: "Events",
    subtitle:
      "Flagship summits, clinical talks, and campus prototype exhibitions hosted by IEEE EMBS Cairo University.",
    seoTitle: "Events",
    seoDescription:
      "Flagship biomedical engineering summits, clinical seminars, and prototype exhibitions hosted by IEEE EMBS Cairo University.",
    listHeading: "Chapter events",
    listSubtitle:
      "Open any event for the full agenda, speaker lineup, gallery, and registration details.",
    showStatusFilters: true,
    ongoingBanner: ongoingEvent
      ? {
          title: ongoingEvent.title,
          subtitle: ongoingEvent.tagline,
          imageSrc:
            ongoingEvent.branding.headerImageUrl ??
            ongoingEvent.coverImage.src,
          imageAlt:
            ongoingEvent.branding.headerImageAlt ??
            ongoingEvent.coverImage.alt,
          imagePosition:
            ongoingEvent.branding.headerImagePosition ??
            ongoingEvent.coverImage.objectPosition,
          ctaHref: `/events/${ongoingEvent.slug}`,
          ctaLabel: "View ongoing event",
          scrimDirection: "left",
        }
      : null,
    events: EVENTS_LIST,
    bottomCta: {
      enabled: true,
      surface: "paper",
      heading: "Speak at or sponsor a chapter event",
      body: "Clinicians, hospital engineers, and medical technology teams can reach our Public Relations and Fund Raising team directly.",
      primaryAction: {
        label: "Contact our partners team",
        href: "/contact",
      },
    },
  };
}

export async function getEventsPageData(): Promise<EventsPageData> {
  const fallback = getDefaultEventsPageData();
  const raw = await sanityFetch<RawEventsPageBundle>({
    query: EVENTS_PAGE_QUERY,
    tags: [SANITY_TAGS.eventsPage],
  });
  return mapEventsPage(raw, fallback);
}

export async function getEventBySlug(
  slug: string
): Promise<EventDocument | null> {
  const raw = await sanityFetch<{
    event: RawEventDocument | null;
    hasAnyEvents: boolean;
  }>({
    query: EVENT_BY_SLUG_QUERY,
    params: { slug },
    tags: [SANITY_TAGS.eventsPage, SANITY_TAGS.event(slug)],
  });

  if (raw?.event) {
    return mapEventDocument(raw.event);
  }
  if (raw?.hasAnyEvents) {
    return null;
  }
  return EVENTS_LIST.find((event) => event.slug === slug) ?? null;
}
