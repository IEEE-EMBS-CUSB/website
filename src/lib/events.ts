import { CHAPTER_PARTNER_LOGOS } from "@/lib/cms/site-settings";
import type {
  EventAgendaItem,
  EventBrandingConfig,
  EventDocument,
  EventFaqItem,
  EventGalleryPhoto,
  EventHeaderConfig,
  EventHeaderLogo,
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
  EventHeaderConfig,
  EventHeaderLogo,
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

const CUBES_2026_GALLERY: readonly EventGalleryPhoto[] = [
  {
    id: "c26-auditorium",
    src: "/images/polaroid-events.jpg",
    alt: "Students seated across a packed Cairo University auditorium during CUBES 2026",
    caption: "Main stage sessions inside Cairo University Faculty of Engineering",
    objectPosition: "50% 45%",
  },
  {
    id: "c26-stage",
    src: "/images/events-cubes-keynote.jpg",
    alt: "Speaker presenting biomedical engineering insights on stage during CUBES",
    caption: "Industry keynotes and biomedical engineering panels",
    objectPosition: "65% 45%",
  },
  {
    id: "c26-prosthetics",
    src: "/images/embs-e-engineering.jpg",
    alt: "Undergraduate prosthetic hand prototype displayed on a lab bench",
    caption: "Biomedical engineering prototypes and partner booths",
    objectPosition: "50% 24%",
  },
  {
    id: "c26-robotics",
    src: "/images/polaroid-activities.jpg",
    alt: "Student team testing a wired robotics platform on a workbench",
    caption: "Hands-on technical booths and student demonstrations",
    objectPosition: "50% 48%",
  },
  {
    id: "c26-family",
    src: "/images/embs-s-society.webp",
    alt: "IEEE EMBS Cairo University organizers and members gathered together",
    caption: "IEEE EMBS CUSB organizing team closing out the summit",
    objectPosition: "50% 42%",
  },
];

const EVENTS_LIST: readonly EventDocument[] = [
  {
    id: "cubes-2027",
    slug: "cubes-2027",
    registrationUrl: "https://events.embs.ieeecusb.org/cubes-2027",
    platformEventSlug: "cubes-2027",
    status: "upcoming",
    title: "CUBES 2027",
    tagline:
      "The next edition of the Cairo University Biomedical Engineering Summit, uniting students, SBME faculty, clinicians, and medtech leaders.",
    dateLabel: "Fall 2027",
    timeLabel: "Full-Day Summit (Cairo Time)",
    format: "Flagship Summit",
    venue: "Faculty of Engineering, Cairo University, Giza",
    locationUrl:
      "https://maps.google.com/?q=Faculty+of+Engineering+Cairo+University",
    summary:
      "Our annual flagship summit co-hosted with the Systems & Biomedical Engineering (SBME) Department, featuring industry keynotes, panel discussions, hands-on workshops, 1-on-1 CV reviews, and partner booths.",
    branding: {
      headerImageUrl: "/images/events-cubes-keynote.jpg",
      headerImageAlt:
        "Keynote speaker presenting biomedical waveforms on stage inside a Cairo University auditorium",
      headerImagePosition: "68% 45%",
      logoUrl: "/images/cubes-logo.png",
      accentColor: "#ffc627",
    },
    header: {
      showEmbsLogo: true,
      logos: [
        {
          id: "cubes-logo",
          name: "CUBES",
          src: "/images/cubes-logo.png",
          alt: "CUBES",
          width: 140,
          height: 56,
          href: "#top",
        },
        {
          id: "sbme-logo",
          name: CHAPTER_PARTNER_LOGOS.sbme.name,
          src: CHAPTER_PARTNER_LOGOS.sbme.logoSrc,
          alt: CHAPTER_PARTNER_LOGOS.sbme.name,
          width: 140,
          height: 82,
        },
      ],
    },
    showBackLink: true,
    showLogo: true,
    showRegistration: true,
    showLogistics: true,
    sections: [
      {
        _type: "overviewBlock",
        _key: "cubes27-overview",
        heading: "About this event",
        paragraphs: [
          "The Cairo University Biomedical Engineering Summit (CUBES) is the annual flagship gathering co-organized by the Department of Systems and Biomedical Engineering (SBME) and IEEE EMBS Cairo University Student Branch.",
          "Building on the momentum of CUBES 2026, CUBES 2027 will bring students, researchers, hospital specialists, and medical technology leaders back to Cairo University for a full day of technical talks, honest career panels, practical workshops, 1-on-1 CV clinics, and company booths.",
        ],
        showHighlights: true,
        highlightsHeading: "What to expect",
        highlights: [
          {
            id: "keynotes-panels",
            title: "Industry keynotes & panels",
            description:
              "Candid conversations with medical imaging executives, R&D leads, startup founders, and SBME faculty.",
          },
          {
            id: "workshops-clinics",
            title: "Hands-on workshops & CV clinics",
            description:
              "Practical technical sessions paired with 1-on-1 CV and portfolio reviews led by industry engineers.",
          },
          {
            id: "partner-booths",
            title: "Medtech booths & networking",
            description:
              "Direct access to Egyptian and regional healthcare technology companies, startups, and alumni mentors.",
          },
        ],
      },
      {
        _type: "sessionsBlock",
        _key: "cubes27-sessions",
        heading: "Sessions & Workshops",
        openSubtitle:
          "Reserve individual workshop or CV clinic seats after completing event registration.",
        closedSubtitle:
          "Session booking opens once CUBES 2027 registration goes live.",
      },
      {
        _type: "sponsorsBlock",
        _key: "cubes27-sponsors",
        heading: "Academic Partners",
        subtitle:
          "Hosted inside Cairo University Faculty of Engineering with the SBME Department.",
        sponsors: FALLBACK_SPONSORS.slice(0, 2),
      },
      {
        _type: "faqBlock",
        _key: "cubes27-faq",
        heading: "Frequently asked questions",
        items: [
          {
            id: "faq-27-who",
            question: "Who can attend CUBES 2027?",
            answer:
              "CUBES welcomes Cairo University students as well as biomedical, electrical, computer engineering, and healthcare students and graduates across Egypt.",
          },
          {
            id: "faq-27-updates",
            question: "When will the speaker lineup and registration open?",
            answer:
              "Speaker announcements, workshop tracks, and registration dates will be published here and across our official social channels ahead of the summit.",
          },
        ],
      },
    ],
    coverImage: {
      src: "/images/events-cubes-keynote.jpg",
      alt: "Keynote speaker presenting biomedical waveforms on stage inside a university auditorium",
      objectPosition: "68% 45%",
    },
  },
  {
    id: "smartx",
    slug: "smartx",
    platformEventSlug: null,
    status: "past",
    title: "SMARTX",
    tagline:
      "A hands-on industry and healthcare innovation challenge hosted with ITIDA and EME Labs around one simple goal: build what matters.",
    dateLabel: "Sep 29, 2026",
    timeLabel: "Showcase Day (Cairo Time)",
    format: "Innovation Challenge",
    venue: "EME Innovation Labs, Creativa Giza",
    summary:
      "Brought 20 selected teams across Industrial Solutions and Healthcare Solutions through technical and business mentorship to live Showcase Day pitches for 60,000 EGP in prizes.",
    branding: {
      headerImageUrl: "/images/activities-electronics-bench.jpg",
      headerImageAlt:
        "Electronics engineering workbench with oscilloscope and hardware prototype",
      headerImagePosition: "50% 50%",
      logoUrl: "/ieee-embs-logo.png",
      accentColor: "#009ca6",
    },
    header: { showEmbsLogo: true, logos: [] },
    showBackLink: true,
    showLogo: true,
    showRegistration: false,
    showLogistics: true,
    sections: [
      {
        _type: "overviewBlock",
        _key: "smartx-overview",
        heading: "Event recap",
        paragraphs: [
          "SMARTX was hosted by IEEE EMBS Cairo University in collaboration with ITIDA and Egypt Makes Electronics (EME) Labs at Creativa Giza. Built around the idea of turning real engineering problems into tangible prototypes, the challenge ran across two tracks: Industrial Solutions and Healthcare Solutions.",
          "Twenty selected teams—including university students, developers, graduation project teams, and early-stage startups—worked through intensive technical and business mentorship before stepping onto the Showcase Day stage on September 29 to pitch and demo live prototypes in front of industry judges.",
          "Six winning teams took home a share of 60,000 EGP in prizes, with support from ITIDA, EME Labs, Creativa, and Origin Integrated Systems.",
        ],
        showHighlights: true,
        highlightsHeading: "By the numbers",
        highlights: [
          {
            id: "smartx-tracks",
            title: "Two applied tracks",
            description:
              "Teams tackled practical engineering briefs across Industrial Solutions and Healthcare Solutions.",
          },
          {
            id: "smartx-teams",
            title: "20 mentored teams",
            description:
              "Selected student teams, graduation projects, and early-stage builders received both technical and business guidance.",
          },
          {
            id: "smartx-prizes",
            title: "60,000 EGP across 6 winners",
            description:
              "Finalists demonstrated working prototypes live on Showcase Day in front of industry judges at EME Innovation Labs.",
          },
        ],
      },
      {
        _type: "agendaBlock",
        _key: "smartx-agenda",
        heading: "Program journey",
        items: [
          {
            id: "sx-1",
            time: "Phase 1",
            title: "Team selection across Industrial & Healthcare tracks",
            location: "20 Selected Teams",
            description:
              "Applications screened for engineering feasibility and real-world impact across both challenge tracks.",
          },
          {
            id: "sx-2",
            time: "Phase 2",
            title: "Technical & business mentorship sprints",
            location: "EME Innovation Labs",
            description:
              "Teams refined hardware/software architectures, validated clinical or industrial use cases, and prepared live demos.",
          },
          {
            id: "sx-3",
            time: "Sep 29",
            title: "Showcase Day pitches, live demos & awards",
            location: "Creativa Giza",
            description:
              "Finalists pitched and demonstrated working prototypes to industry judges, awarding 60,000 EGP across 6 winning teams.",
          },
        ],
      },
    ],
    coverImage: {
      src: "/images/activities-electronics-bench.jpg",
      alt: "Biomedical and electronics prototyping bench with oscilloscope and circuit board",
      objectPosition: "50% 50%",
    },
  },
  {
    id: "cubes-2026",
    slug: "cubes-2026",
    platformEventSlug: null,
    status: "past",
    title: "CUBES 2026",
    tagline:
      "Cairo University Biomedical Engineering Summit—a full day of keynotes, panels, LLMs/Agents workshop, 1-on-1 CV reviews, and industry booths.",
    dateLabel: "Sep 19, 2026",
    timeLabel: "9:00 AM - 4:40 PM (Cairo Time)",
    format: "Flagship Summit",
    venue: "Faculty of Engineering, Cairo University, Giza",
    locationUrl:
      "https://maps.google.com/?q=Faculty+of+Engineering+Cairo+University",
    summary:
      "Co-organized by the SBME Department and IEEE EMBS CUSB, featuring 4 main-stage panels, career and startup talks, an LLMs/Agents workshop, 1-on-1 CV review clinics, and medtech partner booths.",
    branding: {
      headerImageUrl: "/images/polaroid-events.jpg",
      headerImageAlt:
        "Packed Cairo University auditorium during CUBES 2026 biomedical engineering summit",
      headerImagePosition: "50% 45%",
      logoUrl: "/images/cubes-logo.png",
      accentColor: "#ffc627",
    },
    header: {
      showEmbsLogo: true,
      logos: [
        {
          id: "cubes-logo",
          name: "CUBES",
          src: "/images/cubes-logo.png",
          alt: "CUBES",
          width: 140,
          height: 56,
          href: "#top",
        },
        {
          id: "sbme-logo",
          name: CHAPTER_PARTNER_LOGOS.sbme.name,
          src: CHAPTER_PARTNER_LOGOS.sbme.logoSrc,
          alt: CHAPTER_PARTNER_LOGOS.sbme.name,
          width: 140,
          height: 82,
        },
      ],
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
          "Held on September 19, 2026 at the Faculty of Engineering, Cairo University, CUBES 2026 was co-organized by the Department of Systems and Biomedical Engineering (SBME) and IEEE EMBS Cairo University Student Branch.",
          "Across a packed full-day schedule, attendees heard from medical imaging leaders, R&D directors, startup founders, mental health counselors, and SBME faculty across four main-stage panels—covering Inside the R&D Lab, How to Ensure AI Doesn't Go Wrong, Reading Between the Pixels: Medical Imaging, and Biomedical Engineering: From Innovation to Sustainable Impact.",
          "Alongside the main stage, students joined the two-hour hands-on LLMs/Agents in Practice workshop, booked 1-on-1 CV review clinics, and met industry booths from EZZ Medical, Medical Jobs, BM-Egypt, DigiTAAM, Nebras, and Silver Sponsor GESCA, with refreshments supported by Frozy Fruit, Fox, and Frita.",
        ],
        showHighlights: true,
        highlightsHeading: "Summit highlights",
        highlights: [
          {
            id: "c26-panels",
            title: "Four main-stage industry panels",
            description:
              "Deep dives on R&D labs, trustworthy medical AI, diagnostic imaging systems, and scaling biomedical innovation.",
          },
          {
            id: "c26-workshop",
            title: "LLMs/Agents workshop & CV clinics",
            description:
              "A two-hour practical AI agents workshop led by Eng. Mohamed Ibrahim alongside 1-on-1 CV review clinics.",
          },
          {
            id: "c26-sponsors",
            title: "Medtech sponsor & career booths",
            description:
              "Sponsored by EZZ Medical, Medical Jobs, BM-Egypt, DigiTAAM, Nebras, and GESCA, with catering from Frozy Fruit, Fox, and Frita.",
          },
        ],
      },
      {
        _type: "galleryBlock",
        _key: "c26-gallery",
        heading: "Event gallery",
        subtitle:
          "Highlights from CUBES 2026 at Cairo University Faculty of Engineering.",
        photos: CUBES_2026_GALLERY,
      },
      {
        _type: "agendaBlock",
        _key: "c26-agenda",
        heading: "Full program",
        subtitle: "Official CUBES 2026 schedule (Cairo local time).",
        items: [
          {
            id: "c26-reg",
            time: "09:00 AM",
            duration: "60 min",
            title: "CUBES Registration",
            track: "Main Stage",
            location: "Faculty of Engineering Foyer",
          },
          {
            id: "c26-open",
            time: "10:00 AM",
            duration: "20 min",
            title: "CUBES Opening",
            track: "Main Stage",
            speaker: "Dr. Ahmed M. Ehab Mahmoud & Dr. Eman Ayman",
            location: "Main Hall",
            description:
              "Opening remarks from SBME Department Chair and IEEE EMBS CUSB Faculty Advisor.",
          },
          {
            id: "c26-colors",
            time: "10:25 AM",
            duration: "25 min",
            title:
              "True Colors of Personalities and Their Impact on Biomedical Engineers' Career",
            track: "Main Stage",
            speaker: "Dr. Sherif Rashed",
            location: "Main Hall",
          },
          {
            id: "c26-startup",
            time: "10:55 AM",
            duration: "25 min",
            title: "When and How to Build a Startup",
            track: "Main Stage",
            speaker: "Eng. Ramzy Mohamed",
            location: "Main Hall",
          },
          {
            id: "c26-rd",
            time: "11:40 AM",
            duration: "45 min",
            title: "Panel — Inside the R&D Lab",
            track: "Main Stage",
            speaker:
              "Dr. Ahmed M. Ehab Mahmoud, Dr. Aliaa Rehan, Dr. Gina El-Feky & Dr. Thanaa Mohannad",
            location: "Main Hall",
          },
          {
            id: "c26-stress",
            time: "12:30 PM",
            duration: "30 min",
            title: "We've Got This: Confidence & Stress",
            track: "Main Stage",
            speaker: "Ms. Salma Akl",
            location: "Main Hall",
          },
          {
            id: "c26-balance",
            time: "01:00 PM",
            duration: "30 min",
            title: "Your Journey: Finding Your Balance",
            track: "Main Stage",
            speaker: "Dr. Samah El-Shafei Tantawy",
            location: "Main Hall",
          },
          {
            id: "c26-llm",
            time: "02:00 PM",
            duration: "120 min",
            title:
              "Workshop — LLMs/Agents in Practice & 1-on-1 CV Review Clinics",
            track: "Workshops",
            speaker: "Eng. Mohamed Ibrahim & Industry Reviewers",
            location: "Workshop Rooms",
            description:
              "Hands-on technical workshop on practical LLM agent workflows running alongside bookable 1-on-1 CV review clinics.",
          },
          {
            id: "c26-ai",
            time: "02:10 PM",
            duration: "45 min",
            title: "Panel — How to Ensure AI Doesn't Go Wrong",
            track: "Main Stage",
            speaker:
              "Dr. Inas A. Yassine, Dr. Muhammad Rushdi, Dr. Mustafa Elattar & Dr. Sherif Rashed",
            location: "Main Hall",
          },
          {
            id: "c26-imaging",
            time: "02:55 PM",
            duration: "45 min",
            title: "Panel — Reading Between the Pixels: Medical Imaging",
            track: "Main Stage",
            speaker:
              "Dr. AbdEl Monem El-Sharkawy, Eng. Amr El Ghorab, Dr. Mohamed Haroun & Dr. Tamer Basha",
            location: "Main Hall",
          },
          {
            id: "c26-impact",
            time: "03:40 PM",
            duration: "45 min",
            title:
              "Panel — Biomedical Engineering: From Innovation to Sustainable Impact",
            track: "Main Stage",
            speaker:
              "Eng. Ahmed Al-Argawy, Eng. Ahmed Kotb, Dr. Ahmed Torki, Eng. Mohamed Elnoby Awad & Dr. Sherif Hamdy Ahmed ElGohary",
            location: "Main Hall",
          },
          {
            id: "c26-close",
            time: "04:25 PM",
            duration: "15 min",
            title: "Closing Remarks",
            track: "Main Stage",
            location: "Main Hall",
          },
        ],
      },
      {
        _type: "speakersBlock",
        _key: "c26-speakers",
        heading: "Featured speakers",
        speakers: [
          {
            id: "sp-ahmed-ehab",
            name: "Dr. Ahmed M. Ehab Mahmoud",
            title: "Professor & Chair, SBME Department",
            organization: "Cairo University",
          },
          {
            id: "sp-eman-ayman",
            name: "Dr. Eman Ayman",
            title: "Assistant Professor & IEEE EMBS CUSB Advisor",
            organization: "SBME, Cairo University",
          },
          {
            id: "sp-sherif-rashed",
            name: "Dr. Sherif Rashed",
            title: "C-Suite MedTech Leader",
            organization: "Medical Imaging & Image-Guided Therapy",
          },
          {
            id: "sp-mohamed-haroun",
            name: "Dr. Mohamed Haroun",
            title: "General Manager, Africa",
            organization: "GE HealthCare",
          },
          {
            id: "sp-amr-elghorab",
            name: "Eng. Amr El Ghorab",
            title: "Head of Service",
            organization: "Siemens Healthineers",
          },
          {
            id: "sp-ramzy-mohamed",
            name: "Eng. Ramzy Mohamed",
            title: "Co-Founder & VP of Operations",
            organization: "i'SUPPLY",
          },
          {
            id: "sp-mustafa-elattar",
            name: "Dr. Mustafa Elattar",
            title: "Faculty & CTO",
            organization: "Nile University / RAMYRO Inc.",
          },
          {
            id: "sp-gina-elfeky",
            name: "Dr. Gina El-Feky",
            title: "Former President",
            organization: "Academy of Scientific Research & Technology (ASRT)",
          },
          {
            id: "sp-thanaa-mohannad",
            name: "Dr. Thanaa Mohannad",
            title: "Co-Founder & CEO",
            organization: "DigiTAAM",
          },
          {
            id: "sp-ahmed-kotb",
            name: "Eng. Ahmed Kotb",
            title: "IGT EMEA Leader",
            organization: "Philips",
          },
          {
            id: "sp-ahmed-torki",
            name: "Dr. Ahmed Torki",
            title: "Vice Chairman & Co-Founder",
            organization: "EBMES",
          },
          {
            id: "sp-mohamed-ibrahim",
            name: "Eng. Mohamed Ibrahim",
            title: "Graduate Research Assistant & Workshop Lead",
            organization: "The American University in Cairo (AUC)",
          },
        ],
      },
      {
        _type: "sponsorsBlock",
        _key: "c26-sponsors",
        heading: "Partners & Sponsors",
        subtitle:
          "Supported by Cairo University, SBME Department, Silver Sponsor GESCA, EZZ Medical, Medical Jobs, BM-Egypt, DigiTAAM, and Nebras.",
        sponsors: FALLBACK_SPONSORS,
      },
    ],
    coverImage: {
      src: "/images/polaroid-events.jpg",
      alt: "Students seated across a packed Cairo University auditorium during CUBES 2026",
      objectPosition: "50% 45%",
    },
  },
  {
    id: "bioconnect",
    slug: "bioconnect",
    platformEventSlug: null,
    status: "past",
    title: "BioConnect 2026",
    tagline:
      "A cross-chapter meetup uniting IEEE EMBS officers and biomedical engineering student groups across Egypt.",
    dateLabel: "Apr 24, 2026",
    timeLabel: "Officer Meetup (Cairo Time)",
    format: "Inter-Chapter Meetup",
    venue: "Cozy Hive Workspace, Cairo",
    summary:
      "Hosted by IEEE EMBS CUSB to bring together officers from IEEE EMBS chapters and biomedical engineering & bioinformatics student groups to share activities, swap lessons learned, and plan joint collaborations.",
    branding: {
      headerImageUrl: "/images/about-campus-engineering.jpg",
      headerImageAlt:
        "Biomedical engineering student officers collaborating and sharing notes",
      headerImagePosition: "50% 42%",
      logoUrl: "/ieee-embs-logo.png",
      accentColor: "#772583",
    },
    header: { showEmbsLogo: true, logos: [] },
    showBackLink: true,
    showLogo: true,
    showRegistration: false,
    showLogistics: true,
    sections: [
      {
        _type: "overviewBlock",
        _key: "bioconnect-overview",
        heading: "Event recap",
        paragraphs: [
          "On April 24, 2026, IEEE EMBS Cairo University hosted BioConnect 2026 at Cozy Hive Workspace—a dedicated meetup bringing together officers from IEEE EMBS student chapters alongside other IEEE groups active in biomedical engineering and bioinformatics.",
          "Chapter leaders shared what they built across the season, walked through standout workshops and events, spoke honestly about operational challenges and lessons learned, and mapped out ideas for cross-chapter collaborations across the community.",
        ],
        showHighlights: true,
        highlightsHeading: "Highlights",
        highlights: [
          {
            id: "bc-exchange",
            title: "Chapter experience exchange",
            description:
              "Officers compared workshop structures, recruitment strategies, and event formats across universities.",
          },
          {
            id: "bc-collab",
            title: "Cross-chapter collaboration",
            description:
              "Opened direct lines between biomedical engineering and bioinformatics student groups for shared speakers and joint initiatives.",
          },
        ],
      },
    ],
    coverImage: {
      src: "/images/about-campus-engineering.jpg",
      alt: "Biomedical engineering student leaders sharing chapter notes and plans",
      objectPosition: "50% 42%",
    },
  },
  {
    id: "ramadan-iftar",
    slug: "ramadan-iftar",
    platformEventSlug: null,
    status: "past",
    title: "Ramadan Iftar",
    tagline:
      "Iftar tastes better with your department—bringing SBME students, professors, and teaching assistants around one table.",
    dateLabel: "Mar 10, 2026",
    timeLabel: "Maghrib Gathering (Cairo Time)",
    format: "Community Gathering",
    venue: "Faculty of Engineering, Cairo University, Giza",
    locationUrl:
      "https://maps.google.com/?q=Faculty+of+Engineering+Cairo+University",
    summary:
      "Gathered students, professors, and teaching assistants from the Systems and Biomedical Engineering Department for Ramadan Iftar at the Faculty of Engineering, complete with group games and live Arabic calligraphy keepsakes.",
    branding: {
      headerImageUrl: "/images/embs-s-society.webp",
      headerImageAlt:
        "IEEE EMBS Cairo University students and chapter family gathered together",
      headerImagePosition: "50% 42%",
      logoUrl: "/ieee-embs-logo.png",
      accentColor: "#00629b",
    },
    header: { showEmbsLogo: true, logos: [] },
    showBackLink: true,
    showLogo: true,
    showRegistration: false,
    showLogistics: true,
    sections: [
      {
        _type: "overviewBlock",
        _key: "iftar-overview",
        heading: "Event recap",
        paragraphs: [
          "Hosted on March 10, 2026 inside the Faculty of Engineering at Cairo University, our annual Ramadan Iftar brought together students, professors, and teaching assistants from across the Systems and Biomedical Engineering (SBME) Department.",
          "Guests arrived to prepared date bags so everyone could break fast on time together, followed by lively group games and a live Arabic calligrapher writing attendees' names as personalized keepsakes. The evening was supported by sponsors V7 and Friday Ice Cream.",
        ],
        showHighlights: true,
        highlightsHeading: "Evening highlights",
        highlights: [
          {
            id: "iftar-dept",
            title: "Department-wide table",
            description:
              "Students across years broke fast side by side with SBME professors and teaching assistants.",
          },
          {
            id: "iftar-activities",
            title: "Games & Arabic calligraphy",
            description:
              "Group games and a live Arabic calligrapher writing personalized name keepsakes, supported by V7 and Friday Ice Cream.",
          },
        ],
      },
    ],
    coverImage: {
      src: "/images/embs-s-society.webp",
      alt: "IEEE EMBS Cairo University students and department members gathered together",
      objectPosition: "50% 42%",
    },
  },
];

function getDefaultEventsPageData(): EventsPageData {
  const ongoingEvent = EVENTS_LIST.find((event) => event.status === "ongoing");

  return {
    title: "Events",
    subtitle:
      "Flagship summits, innovation challenges, inter-chapter meetups, and community gatherings hosted by IEEE EMBS Cairo University.",
    seoTitle: "Events",
    seoDescription:
      "Explore CUBES 2026, CUBES 2027, SMARTX, BioConnect 2026, and Ramadan Iftar hosted by IEEE EMBS Cairo University.",
    listHeading: "Chapter events",
    listSubtitle:
      "Open any event for the full program, speaker lineup, gallery, and recap details.",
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
