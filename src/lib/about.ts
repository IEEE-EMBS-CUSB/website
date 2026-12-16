import type { PageBannerConfig } from "@/components/layout/page-hero";

export interface BoardMember {
  id: string;
  name: string;
  initials: string;
  role: string;
  bio: string;
  accent: "sky" | "teal" | "lilac" | "gold";
  photo: {
    src: string;
    alt: string;
  } | null;
  socials?: {
    linkedin?: string;
    email?: string;
  };
}

export interface InstitutionalRoot {
  id: string;
  name: string;
  logoSrc: string;
  width: number;
  height: number;
}

export interface AboutPageData {
  seasonLabel: string;
  title: string;
  subtitle: string;
  banner: PageBannerConfig | null;
  story: {
    pullHeading: string;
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
  board: readonly BoardMember[];
  roots: readonly InstitutionalRoot[];
}

const ABOUT_DATA: AboutPageData = {
  seasonLabel: "Season 26/27",
  title: "About IEEE EMBS Cairo University",
  subtitle:
    "Egypt's pioneering student chapter in biomedical engineering inside Cairo University Faculty of Engineering.",
  banner: {
    title: "Built by Cairo University biomedical engineers.",
    subtitle:
      "Part of the IEEE Egypt Section in Region 8, connecting undergraduates with hands-on medical technology, research guidance, and healthcare leaders.",
    imageSrc: "/images/embs-s-society.webp",
    imageAlt:
      "IEEE EMBS Cairo University Student Branch Chapter members gathered together along the Nile",
    imagePosition: "50% 38%",
    logoSrc: "/ieee-embs-logo.png",
    logoAlt: "IEEE EMBS Cairo University",
    logoInvert: true,
    ctaHref: "/committees",
    ctaLabel: "Explore our 12 committees",
    scrimDirection: "bottom",
  },
  story: {
    pullHeading: "Where engineering classrooms meet hospital floors.",
    paragraphs: [
      "IEEE Engineering in Medicine and Biology Society Cairo University Student Branch Chapter is a pioneering student chapter dedicated to biomedical engineering in Egypt. Operating inside the Faculty of Engineering and the Systems and Biomedical Engineering department, the chapter bridges classroom coursework with practical healthcare technology through technical workshops, undergraduate graduation project guidance, and international IEEE conference exposure.",
      "Every season brings students across engineering years into twelve specialized committees spanning Technical, Creative, and Operations tracks. Together, members wire physiological sensors, train diagnostic models, plan clinical equipment workflows, and host flagship campus summits like CUBES so students across Egypt can explore biomedical engineering firsthand.",
    ],
  },
  mission: {
    heading: "Our Mission",
    body: "Enable biomedical and engineering students at Cairo University through practical technical workshops, undergraduate research and graduation-project mentorship, and direct connections with clinicians and medical technology teams.",
  },
  vision: {
    heading: "Our Vision",
    body: "Serve as the leading student biomedical engineering hub in the IEEE Egypt Section, where student ideas mature into working healthcare prototypes, peer-reviewed research, and confident engineering leadership.",
  },
  board: [
    {
      id: "chapter-chair",
      name: "Chapter Chair",
      initials: "CC",
      role: "Chair (Sanity Placeholder)",
      bio: "Leads executive direction, IEEE Egypt Section coordination, and faculty advisory partnerships across the academic season.",
      accent: "gold",
      photo: null,
      socials: {
        linkedin:
          "https://www.linkedin.com/company/ieee-engineering-in-medicine-and-biology-society-cairo-university-chapter",
        email: "contact@embs.ieeecusb.org",
      },
    },
    {
      id: "vice-chair",
      name: "Vice Chair",
      initials: "VC",
      role: "Vice Chair (Sanity Placeholder)",
      bio: "Aligns technical, creative, and operational milestones across all twelve committees and oversees season readiness.",
      accent: "gold",
      photo: null,
      socials: {
        linkedin:
          "https://www.linkedin.com/company/ieee-engineering-in-medicine-and-biology-society-cairo-university-chapter",
      },
    },
    {
      id: "secretary-treasurer",
      name: "Secretary & Treasurer",
      initials: "ST",
      role: "Operations & Finance (Placeholder)",
      bio: "Maintains chapter reporting with IEEE Region 8, seasonal budgeting, and official campus event documentation.",
      accent: "sky",
      photo: null,
      socials: {
        email: "contact@embs.ieeecusb.org",
      },
    },
    {
      id: "ahmed-anan",
      name: "Ahmed Anan",
      initials: "AA",
      role: "Technical Director",
      bio: "Guides technical committees across AI and Machine Learning, Web Development, Robotics, Medical Equipment, R&D, and Game Development.",
      accent: "teal",
      photo: null,
      socials: {
        linkedin:
          "https://www.linkedin.com/company/ieee-engineering-in-medicine-and-biology-society-cairo-university-chapter",
      },
    },
    {
      id: "mazen-mohamed-ali",
      name: "Mazen Mohamed Ali",
      initials: "MM",
      role: "Technical Director",
      bio: "Oversees technical workshop tracks, hardware lab sprints, and graduation-level biomedical prototype reviews.",
      accent: "teal",
      photo: null,
      socials: {
        linkedin:
          "https://www.linkedin.com/company/ieee-engineering-in-medicine-and-biology-society-cairo-university-chapter",
      },
    },
    {
      id: "noureldin-islam",
      name: "Noureldin Islam",
      initials: "NI",
      role: "Creative Director",
      bio: "Directs Marketing and Content Creation, Graphic Design, and Multimedia production across chapter campaigns and summits.",
      accent: "lilac",
      photo: null,
      socials: {
        linkedin:
          "https://www.linkedin.com/company/ieee-engineering-in-medicine-and-biology-society-cairo-university-chapter",
      },
    },
    {
      id: "hend-aboelouon",
      name: "Hend Aboelouon",
      initials: "HA",
      role: "Operations Director",
      bio: "Leads Human Resources, Public Relations and Fund Raising, and Organizing and Logistics for chapter events and member growth.",
      accent: "sky",
      photo: null,
      socials: {
        linkedin:
          "https://www.linkedin.com/company/ieee-engineering-in-medicine-and-biology-society-cairo-university-chapter",
      },
    },
    {
      id: "mahmoud-zahran",
      name: "Mahmoud Zahran",
      initials: "MZ",
      role: "Operations Director",
      bio: "Coordinates campus logistics, partner sponsorships, and operational execution behind workshops and CUBES.",
      accent: "sky",
      photo: null,
      socials: {
        linkedin:
          "https://www.linkedin.com/company/ieee-engineering-in-medicine-and-biology-society-cairo-university-chapter",
      },
    },
  ],
  roots: [
    {
      id: "cairo-university",
      name: "Cairo University",
      logoSrc: "/images/cairo-university-logo.png",
      width: 64,
      height: 82,
    },
    {
      id: "engineering-faculty",
      name: "Faculty of Engineering",
      logoSrc: "/images/engineering-faculty-logo.png",
      width: 72,
      height: 72,
    },
    {
      id: "sbme",
      name: "SBME Department",
      logoSrc: "/images/sbme-logo-2.png",
      width: 118,
      height: 70,
    },
  ],
};

export async function getAboutPageData(): Promise<AboutPageData> {
  return ABOUT_DATA;
}
