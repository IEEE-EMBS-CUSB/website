import type {
  ActivitiesPageData,
  ActivityShowcaseItem,
} from "@/lib/cms/types";
import { sanityFetch } from "@/lib/sanity/client";
import {
  mapActivitiesPage,
  type RawActivitiesPage,
} from "@/lib/sanity/mappers";
import { ACTIVITIES_PAGE_QUERY, SANITY_TAGS } from "@/lib/sanity/queries";

export type { ActivitiesPageData, ActivityShowcaseItem };

const ACTIVITIES_DATA: ActivitiesPageData = {
  title: "Activities",
  subtitle:
    "How IEEE EMBS Cairo University members learn, compete, build, and grow together across workshops, competitions, hackathons, projects, hospital visits, and chapter meetings.",
  seoDescription:
    "Workshops, competitions like Youth Scope, hackathons, projects, hospital visits including 57357, and internal member meetings at IEEE EMBS Cairo University.",
  banner: null,
  activities: [
    {
      id: "workshops",
      title: "Workshops",
      summary:
        "Guided learning tracks and student-led workshops across AI, web development, robotics, medical equipment, R&D, game development, design, and media. Members build strong foundations during the internal learning phase, then prepare and deliver hands-on workshops to students outside the chapter.",
      highlights: [
        "Structured learning phases guided by committee heads with practical exercises and feedback",
        "Student-delivered public workshops opening biomedical and technical skills to the wider campus",
      ],
      image: {
        src: "/images/activities-electronics-bench.jpg",
        alt: "Biomedical engineering workbench with oscilloscope showing an ECG waveform beside a PCB and breadboard",
        objectPosition: "50% 50%",
      },
    },
    {
      id: "competitions",
      title: "Competitions",
      summary:
        "Representing Cairo University in national and regional student innovation challenges. At Youth Scope (Feb 13, 2026 at The Greek Campus), our chapter team won 1st place and a 15,000 EGP prize with TAAZOR | Learn by Teaching—a peer-to-peer skill-exchange learning platform.",
      highlights: [
        "1st place (15,000 EGP) at Youth Scope with TAAZOR | Learn by Teaching",
        "Interdisciplinary teams turning student ideas into pitched, judge-tested solutions",
      ],
      image: {
        src: "/images/polaroid-events.jpg",
        alt: "Cairo University students presenting and competing in front of judges and peers",
        objectPosition: "50% 45%",
      },
    },
    {
      id: "hackathons",
      title: "Hackathons",
      summary:
        "High-energy build sprints and innovation challenges where interdisciplinary teams turn real healthcare and industrial briefs into working prototypes under mentorship and tight deadlines—including organizing SMARTX with ITIDA and EME Labs.",
      highlights: [
        "Rapid hardware and software prototyping backed by technical and business mentors",
        "Live pitch showcases and working demos judged by industry engineers",
      ],
      image: {
        src: "/images/polaroid-activities.jpg",
        alt: "Cairo University engineering students wiring a prototype together during a timed hackathon sprint",
        objectPosition: "50% 48%",
      },
    },
    {
      id: "projects",
      title: "Projects",
      summary:
        "Hands-on engineering builds developed across our technical committees, turning classroom theory into tangible biomedical prototypes, software applications, hardware rigs, and interactive simulations.",
      highlights: [
        "Small collaborative squads building, testing, and troubleshooting real systems from scratch",
        "Showcased at campus exhibitions, technical reviews, and chapter flagship events",
      ],
      image: {
        src: "/images/embs-e-engineering.jpg",
        alt: "Robotic prosthetic hand mounted upright on an engineering laboratory test bench",
        objectPosition: "50% 24%",
      },
    },
    {
      id: "hospital-visits",
      title: "Hospital Visits",
      summary:
        "Organized field visits to leading clinical institutions such as Children's Cancer Hospital 57357, giving biomedical engineering students firsthand exposure to hospital environments, medical imaging systems, and clinical engineering workflows.",
      highlights: [
        "On-site clinical walkthroughs at partner institutions including Children's Cancer Hospital 57357",
        "Direct conversations with practicing hospital biomedical engineers on device safety and maintenance",
      ],
      image: {
        src: "/images/embs-m-medicine.jpg",
        alt: "Hospital medical imaging suite and clinical patient monitoring console",
        objectPosition: "50% 45%",
      },
    },
    {
      id: "internal-member-meetings",
      title: "Internal Member Meetings",
      summary:
        "Chapter-wide gatherings that kick off, align, and celebrate every season—from our Opening Ceremony welcoming new members with icebreakers and the season roadmap, to the General Meeting recognizing standout committee members with certificates.",
      highlights: [
        "Opening Ceremony (Cozy Hive Workspace) uniting new recruits and committees around the season vision",
        "General Meeting (El Ray Club, Zamalek) celebrating mid-season progress and honoring top-performing members",
      ],
      image: {
        src: "/images/embs-s-society.webp",
        alt: "IEEE EMBS Cairo University members gathered together during a chapter meeting",
        objectPosition: "50% 42%",
      },
    },
  ],
  bottomCta: {
    enabled: true,
    surface: "paper",
    heading: "Interested in joining our activities?",
    body: "Explore our committees to find the workshops and project tracks that match your goals.",
    primaryAction: {
      label: "Explore committees",
      href: "/committees",
    },
  },
};

export async function getActivitiesPageData(): Promise<ActivitiesPageData> {
  const raw = await sanityFetch<RawActivitiesPage>({
    query: ACTIVITIES_PAGE_QUERY,
    tags: [SANITY_TAGS.activitiesPage],
  });
  return mapActivitiesPage(raw, ACTIVITIES_DATA);
}
