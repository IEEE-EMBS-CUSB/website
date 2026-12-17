import { getSiteSettingsSync } from "@/lib/cms/site-settings";
import type {
  CommitteeItem,
  CommitteesPageData,
  CommitteeTrackSection,
  MediaAsset,
} from "@/lib/cms/types";
import { sanityFetch } from "@/lib/sanity/client";
import {
  mapCommitteesPage,
  type RawCommitteesPage,
} from "@/lib/sanity/mappers";
import { COMMITTEES_PAGE_QUERY, SANITY_TAGS } from "@/lib/sanity/queries";

export type { CommitteeItem, CommitteesPageData, CommitteeTrackSection };
export type CommitteeImage = MediaAsset;

const site = getSiteSettingsSync();

export const COMMITTEE_TRACKS: readonly CommitteeTrackSection[] = [
  {
    id: "technical",
    slug: "technical",
    label: "Technical",
    description:
      "Engineering, biomedical hardware, software, AI, and robotics committees.",
    accentTone: "teal",
    committees: [
      {
        id: "ai-and-machine-learning",
        slug: "ai-and-machine-learning",
        name: "AI and Machine Learning",
        lead: "Building machine learning foundations through practice and student-led workshops.",
        description:
          "The AI Committee is for members who already know some basics of programming and are interested in working with data and machine learning. During the learning phase, your head will help you build on that foundation through sessions and practice. Afterward, you and your teammates will prepare and deliver AI workshops for students outside the chapter. You don't need advanced AI experience, but you should be willing to practice, understand what you're doing, and learn how to explain it clearly.",
        image: {
          src: "/images/committees/ai-and-machine-learning.jpg",
          alt: "Laptop displaying data profiling charts and analytics on a wooden desk",
          objectPosition: "50% 50%",
        },
      },
      {
        id: "web-development",
        slug: "web-development",
        name: "Web Development",
        lead: "Building both user-facing interfaces and the APIs and databases behind modern web applications.",
        description:
          "Combining Frontend and Backend under one committee, Web Development covers both the screens and interfaces people use in websites and applications and the server-side systems behind them, including APIs, databases, and handling data. Basic programming familiarity—such as HTML, CSS, or foundational coding—is enough to start; you don't need to have built a complete application before. During the learning phase, you'll practice building interfaces and backend services through guided sessions and practical work, then prepare and deliver frontend and backend workshops for students outside IEEE EMBS CUSB.",
        image: {
          src: "/images/committees/web-development.jpg",
          alt: "Laptop open to a code editor and web interface preview on a workspace desk",
          objectPosition: "50% 50%",
        },
      },
      {
        id: "robotics-and-automation",
        slug: "robotics-and-automation",
        name: "Robotics and Automation",
        lead: "Exploring how programming, electronics, and hardware work together in a system.",
        description:
          "The Robotics Committee explores how programming and hardware work together in a system. You should have a basic interest or starting knowledge in programming, electronics, or robotics, and be ready to learn the parts you haven't tried yet. During the learning phase, you'll build and test ideas with your team and learn to troubleshoot them. Afterward, members will turn what they have learned into robotics workshops that they prepare and deliver to other students.",
        image: {
          src: "/images/committees/robotics-and-automation.jpg",
          alt: "Arduino microcontroller wired to a breadboard and electronics components on a workbench",
          objectPosition: "50% 50%",
        },
      },
      {
        id: "medical-equipment-and-planning",
        slug: "medical-equipment-and-planning",
        name: "Medical Equipment and Planning",
        lead: "Exploring healthcare devices, their clinical uses, and the engineering principles behind them.",
        description:
          "The Medical Equipment Committee explores healthcare devices, their uses, and the engineering principles behind how they work. You should have a basic interest and some starting knowledge of biomedical engineering concepts; experience working with medical devices is not required. During the learning phase, you'll develop your understanding through sessions, discussion, and practical activities where possible. Afterward, members will prepare and deliver workshops to share that knowledge with students outside IEEE EMBS CUSB.",
        image: {
          src: "/images/committees/medical-equipment-and-planning.jpg",
          alt: "Clinical stethoscope placed beside a laptop on a workspace desk",
          objectPosition: "50% 50%",
        },
      },
      {
        id: "r-and-d",
        slug: "r-and-d",
        name: "R&D",
        lead: "Investigating biomedical engineering questions using reliable sources and clear reasoning.",
        description:
          "The R&D Committee starts with biomedical engineering questions and investigates them using reliable sources and clear reasoning. Basic familiarity with reading about scientific or engineering topics is a good starting point; you don't need previous research experience or a publication. During the learning phase, you'll practice finding sources, discussing findings, and developing ideas with your team. Members will then prepare and deliver workshops that help other students understand and apply what the committee has learned.",
        image: {
          src: "/images/committees/r-and-d.jpg",
          alt: "Close-up of a precision laboratory pipette poised over a multi-well plate",
          objectPosition: "50% 50%",
        },
      },
      {
        id: "game-development",
        slug: "game-development",
        name: "Game Development",
        lead: "Learning gameplay, interaction, development, and testing to build playable experiences.",
        description:
          "Game Dev is a new committee for members interested in creating games. Basic programming knowledge will help you get started, but you don't need to have made a game before. During the learning phase, you'll learn about gameplay, interaction, development, and testing while building on what you already know. Afterward, members will prepare and deliver introductory Game Dev workshops for students outside the chapter.",
        image: {
          src: "/images/committees/game-development.jpg",
          alt: "Hands holding a game controller in front of an interactive 3D game monitor",
          objectPosition: "50% 50%",
        },
      },
    ],
  },
  {
    id: "creative",
    slug: "creative",
    label: "Creative",
    description:
      "Design, media production, branding, and marketing committees.",
    accentTone: "purple",
    committees: [
      {
        id: "marketing-and-content-creation",
        slug: "marketing-and-content-creation",
        name: "Marketing and Content Creation",
        lead: "Planning campaigns and crafting clear messages that connect our activities with students.",
        description:
          "This committee plans how IEEE EMBS CUSB reaches students and communicates its activities. As a member, you'll help identify the audience for a campaign, suggest ideas, write content, and plan what should be published and when. You'll think about how to make information clear and interesting, then look at the response to see what could improve. You'll work closely with Graphic Design and Media so each campaign has a consistent message across its posts, reels, and other content.",
        image: {
          src: "/images/committees/marketing-and-content-creation.jpg",
          alt: "Team members mapping out a campaign plan and audience journey on a whiteboard",
          objectPosition: "50% 42%",
        },
      },
      {
        id: "graphic-design",
        slug: "graphic-design",
        name: "Graphic Design",
        lead: "Creating clear visuals that fit IEEE EMBS CUSB's identity across campaigns and events.",
        description:
          "The Graphic Design Committee creates the visuals used in the chapter's campaigns, announcements, and events. You'll learn how to work from a brief, arrange information clearly, and make designs that fit IEEE EMBS CUSB's visual identity. You'll receive feedback on your work and have the chance to try different types of materials as your skills develop. You'll also coordinate with Marketing & Content Creation and Media so your designs support the message and suit where they will be published.",
        image: {
          src: "/images/committees/graphic-design.jpg",
          alt: "Overhead view of a designer working with a pen tablet, color swatches, and layout sketches",
          objectPosition: "50% 50%",
        },
      },
      {
        id: "multimedia",
        slug: "multimedia",
        name: "Multimedia",
        lead: "Telling the story of the chapter through event photography, filming, and video editing.",
        description:
          "The Media Committee tells the story of the chapter through photography and video. You may help plan what to capture before an event, take photos or film on the day or other videos, and organize the material for later use. You'll work with the other creative committees to make sure the coverage supports their campaigns and shows the people behind our activities. Professional equipment is not required; we care about your interest in learning and improving your work.",
        image: {
          src: "/images/committees/multimedia.jpg",
          alt: "Close-up of a video editing timeline sequencing live event stage footage",
          objectPosition: "50% 50%",
        },
      },
    ],
  },
  {
    id: "operations",
    slug: "operations",
    label: "Operations",
    description:
      "HR, PR, logistics, fundraising, and chapter operations committees.",
    accentTone: "blue",
    committees: [
      {
        id: "human-resources",
        slug: "human-resources",
        name: "Human Resources",
        lead: "Supporting members throughout the season with fair evaluation, feedback, and follow-up.",
        description:
          "HR helps make sure members are followed up with and supported throughout the season. As a member, you'll help keep attendance and task records organized, gather feedback, and check in when someone is having difficulty participating. You'll work with committee heads to understand how their teams are doing and help make the chapter's evaluation process clear and fair. This role needs someone who can pay attention to details while also listening to people without jumping to conclusions.",
        image: {
          src: "/images/committees/human-resources.jpg",
          alt: "Team members holding a collaborative check-in meeting around a table",
          objectPosition: "50% 45%",
        },
      },
      {
        id: "public-relations-and-fund-raising",
        slug: "public-relations-and-fund-raising",
        name: "Public Relations and Fund Raising",
        lead: "Building relationships with companies, speakers, sponsors, and partners outside the chapter.",
        description:
          "PR & Fundraising builds relationships between IEEE EMBS CUSB and people or organizations outside the chapter. You'll help research companies, speakers, sponsors, and other potential partners; prepare messages or proposals; and follow up on conversations. The team supports events by finding resources and also works on opportunities for members, such as internships and field visits. You don't need existing contacts to join, but you should be ready to communicate professionally and keep track of commitments.",
        image: {
          src: "/images/committees/public-relations-and-fund-raising.jpg",
          alt: "Partners reviewing proposals and collaboration documents across a meeting table",
          objectPosition: "50% 50%",
        },
      },
      {
        id: "organizing-and-logistics",
        slug: "organizing-and-logistics",
        name: "Organizing and Logistics",
        lead: "Handling the preparation, venue setup, and on-site coordination that make events run smoothly.",
        description:
          "Logistics & OC handles the practical work that allows chapter events to happen. As a member, you'll help prepare the venue, materials, registration process, schedule, and on-site team assignments. During events, you'll work with others to guide attendees, keep activities moving, and respond when something changes. You'll learn how much preparation goes into an event before its doors open, and how important clear communication and dependable teamwork are on the day.",
        image: {
          src: "/images/committees/organizing-and-logistics.jpg",
          alt: "Packed conference auditorium with speakers on stage and attendees seated across the hall",
          objectPosition: "50% 48%",
        },
      },
    ],
  },
];

const COMMITTEES_PAGE_DATA: CommitteesPageData = {
  title: "Committees",
  subtitle:
    "Student-led committees run weekly workshops, lab projects, and chapter operations at Cairo University. Jump to a track below to see what each team builds and learns across the season.",
  seoDescription:
    "Explore the student-led Technical, Creative, and Operations committees at IEEE EMBS Cairo University.",
  banner: null,
  tracks: COMMITTEE_TRACKS,
  bottomCta: {
    enabled: true,
    surface: "white",
    heading: "Find your committee",
    body: "Applications open during chapter recruitment windows. Current members can manage workshop tasks and attendance on the portal.",
    primaryAction: {
      label: site.recruitment.ctaLabel,
      href: "/join",
    },
    secondaryAction: {
      label: "Open Member Portal",
      href: site.portalUrl,
      external: true,
    },
  },
};

export async function getCommitteeTracks(): Promise<
  readonly CommitteeTrackSection[]
> {
  const page = await getCommitteesPageData();
  return page.tracks;
}

export async function getCommitteesPageData(): Promise<CommitteesPageData> {
  const raw = await sanityFetch<RawCommitteesPage>({
    query: COMMITTEES_PAGE_QUERY,
    tags: [SANITY_TAGS.committeesPage],
  });
  return mapCommitteesPage(raw, COMMITTEES_PAGE_DATA);
}
