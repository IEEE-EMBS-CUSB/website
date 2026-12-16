import {
  CHAPTER_PARTNER_LOGOS,
  getSiteSettings,
  getSiteSettingsSync,
} from "@/lib/cms/site-settings";
import type { AboutPageData, BoardMember } from "@/lib/cms/types";
import { sanityFetch } from "@/lib/sanity/client";
import { mapAboutPage, type RawAboutPage } from "@/lib/sanity/mappers";
import { ABOUT_PAGE_QUERY, SANITY_TAGS } from "@/lib/sanity/queries";

export type { AboutPageData, BoardMember };

const site = getSiteSettingsSync();

const ABOUT_DATA: AboutPageData = {
  seasonLabel: site.currentSeasonLabel,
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
    ctaLabel: "Explore our committees",
    scrimDirection: "bottom",
  },
  story: {
    pullHeading: "Where engineering classrooms meet hospital floors.",
    affiliationLabel:
      "IEEE Egypt Section · Faculty of Engineering, Cairo University",
    paragraphs: [
      "IEEE Engineering in Medicine and Biology Society Cairo University Student Branch Chapter is a pioneering student chapter dedicated to biomedical engineering in Egypt. Operating inside the Faculty of Engineering and the Systems and Biomedical Engineering department, the chapter bridges classroom coursework with practical healthcare technology through technical workshops, undergraduate graduation project guidance, and international IEEE conference exposure.",
      "Every season brings students across engineering years into specialized committees spanning Technical, Creative, and Operations tracks. Together, members wire physiological sensors, train diagnostic models, plan clinical equipment workflows, and host flagship campus summits so students across Egypt can explore biomedical engineering firsthand.",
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
  boardSection: {
    enabled: true,
    heading: `${site.currentSeasonLabel} board`,
    subtitle:
      "Executive officers and track directors guiding our committees across Cairo University.",
    cta: {
      label: "Partner with our board",
      href: "/contact",
    },
    members: [
      {
        id: "chapter-chair",
        name: "Chapter Chair",
        initials: "CC",
        role: "Chair",
        bio: "Leads executive direction, IEEE Egypt Section coordination, and faculty advisory partnerships across the academic season.",
        accent: "gold",
        photo: null,
        socials: {
          linkedin:
            "https://www.linkedin.com/company/ieee-engineering-in-medicine-and-biology-society-cairo-university-chapter",
          email: site.primaryEmail,
        },
      },
      {
        id: "vice-chair",
        name: "Vice Chair",
        initials: "VC",
        role: "Vice Chair",
        bio: "Aligns technical, creative, and operational milestones across all chapter committees and oversees season readiness.",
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
        role: "Operations & Finance",
        bio: "Maintains chapter reporting with IEEE Region 8, seasonal budgeting, and official campus event documentation.",
        accent: "sky",
        photo: null,
        socials: {
          email: site.primaryEmail,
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
        bio: "Coordinates campus logistics, partner sponsorships, and operational execution behind chapter workshops and summits.",
        accent: "sky",
        photo: null,
        socials: {
          linkedin:
            "https://www.linkedin.com/company/ieee-engineering-in-medicine-and-biology-society-cairo-university-chapter",
        },
      },
    ],
  },
  followSection: {
    enabled: true,
    heading: "Follow us",
    subtitle:
      "Stay up to date with workshop recaps, speaker announcements, and flagship event highlights across our official channels.",
    socials: site.socials.filter(
      (channel) => channel.showOnAbout ?? channel.platform !== "Member Portal"
    ),
  },
  roots: [
    {
      ...CHAPTER_PARTNER_LOGOS.cairoUniversity,
      width: 64,
      height: 82,
    },
    {
      ...CHAPTER_PARTNER_LOGOS.engineeringFaculty,
      name: "Faculty of Engineering",
      width: 72,
      height: 72,
    },
    {
      ...CHAPTER_PARTNER_LOGOS.sbme,
      name: "SBME Department",
      width: 118,
      height: 70,
    },
  ],
};

export async function getAboutPageData(): Promise<AboutPageData> {
  const [raw, settings] = await Promise.all([
    sanityFetch<RawAboutPage>({
      query: ABOUT_PAGE_QUERY,
      tags: [SANITY_TAGS.aboutPage],
    }),
    getSiteSettings(),
  ]);
  return mapAboutPage(raw, ABOUT_DATA, settings);
}
