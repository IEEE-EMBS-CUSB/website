export type CommitteeTrackId = "technical" | "creative" | "operations";

/**
 * Mirrors a Sanity image field resolved to a URL plus focal-point CSS position.
 * Swap `getCommitteeTracks()` to a Sanity GROQ query when the CMS is wired up.
 */
export interface CommitteeImage {
  src: string;
  alt: string;
  objectPosition?: string;
}

export interface CommitteeItem {
  id: string;
  slug: string;
  name: string;
  trackId: CommitteeTrackId;
  lead: string;
  description: string;
  image: CommitteeImage;
}

export interface CommitteeTrackSection {
  id: CommitteeTrackId;
  label: string;
  description: string;
  committees: readonly CommitteeItem[];
}

export const COMMITTEE_TRACKS: readonly CommitteeTrackSection[] = [
  {
    id: "technical",
    label: "Technical",
    description:
      "Engineering, biomedical hardware, software, AI, and robotics committees.",
    committees: [
      {
        id: "ai-and-machine-learning",
        slug: "ai-and-machine-learning",
        name: "AI and Machine Learning",
        trackId: "technical",
        lead: "Training models on real clinical datasets and biomedical signals.",
        description:
          "Members work through Python, PyTorch, and classical signal processing before moving onto ECG arrhythmia classifiers, medical imaging segmentation, and small diagnostic pipelines. Weekly sessions pair short lectures with live notebook reviews so newcomers ship working code early in the season.",
        image: {
          src: "/images/polaroid-committees.jpg",
          alt: "Students reviewing ECG waveforms and machine learning notebooks on laptops",
          objectPosition: "50% 42%",
        },
      },
      {
        id: "web-development",
        slug: "web-development",
        name: "Web Development",
        trackId: "technical",
        lead: "Building the software tools and public web apps that run the chapter.",
        description:
          "This committee builds the public chapter website, internal dashboards, and event registration portals using TypeScript, React, Next.js, and backend APIs. Members review pull requests, debug real releases, and maintain tools used by hundreds of students across Cairo University.",
        image: {
          src: "/images/polaroid-activities.jpg",
          alt: "Engineering students debugging code and hardware prototypes at a lab table",
          objectPosition: "50% 52%",
        },
      },
      {
        id: "robotics-and-automation",
        slug: "robotics-and-automation",
        name: "Robotics and Automation",
        trackId: "technical",
        lead: "Turning microcontrollers, sensors, and actuators into moving biomedical prototypes.",
        description:
          "Sessions cover embedded C, PCB wiring, motor control, and ROS fundamentals on real lab benches. By mid-season, small teams wire up EMG-driven grippers, autonomous lab rovers, and closed-loop sensor rigs built to survive live demos at chapter exhibitions.",
        image: {
          src: "/images/embs-e-engineering.jpg",
          alt: "Robotic prosthetic hand mounted on an engineering lab bench",
          objectPosition: "50% 24%",
        },
      },
      {
        id: "medical-equipment-and-planning",
        slug: "medical-equipment-and-planning",
        name: "Medical Equipment and Planning",
        trackId: "technical",
        lead: "Connecting engineering fundamentals to hospital rooms, clinical safety, and device lifecycles.",
        description:
          "Members study how MRI suites, patient monitors, ventilators, and ICU layouts are specified, calibrated, and maintained in real hospitals. Through site visits, preventive maintenance case studies, and clinical standards workshops, students learn what happens after a medical device leaves the factory.",
        image: {
          src: "/images/embs-m-medicine.jpg",
          alt: "Hospital MRI scanner suite with patient waveform monitoring console",
          objectPosition: "50% 45%",
        },
      },
      {
        id: "r-and-d",
        slug: "r-and-d",
        name: "R&D",
        trackId: "technical",
        lead: "Reading current biomedical literature and testing early-stage research ideas in the lab.",
        description:
          "The R&D committee bridges coursework and academic publishing. Members dissect IEEE Transactions papers, replicate experimental baselines, and draft technical proposals with faculty mentors so undergraduate teams can submit credible posters and papers to regional and international conferences.",
        image: {
          src: "/images/embs-b-biology.jpg",
          alt: "Optical fluorescence microscope illuminated over a laboratory specimen slide",
          objectPosition: "50% 52%",
        },
      },
      {
        id: "game-development",
        slug: "game-development",
        name: "Game Development",
        trackId: "technical",
        lead: "Using real-time 3D engines for rehabilitation tools, medical training, and interactive simulations.",
        description:
          "Members learn Unity, C#, shader basics, and interaction design by building playable prototypes rather than slide decks. Projects include gamified physical-therapy exercises and interactive anatomy walkthroughs that make clinical topics easier to explore.",
        image: {
          src: "/images/polaroid-committees.jpg",
          alt: "Students collaborating around laptops and sketches during a technical workshop",
          objectPosition: "50% 62%",
        },
      },
    ],
  },
  {
    id: "creative",
    label: "Creative",
    description:
      "Design, media production, branding, and marketing committees.",
    committees: [
      {
        id: "marketing-and-content-creation",
        slug: "marketing-and-content-creation",
        name: "Marketing and Content Creation",
        trackId: "creative",
        lead: "Shaping how the chapter speaks to students, speakers, and the wider engineering community.",
        description:
          "This team plans campaign calendars, writes announcements and technical explainers, and runs social channels across recruitment and flagship summits. Members learn audience positioning, copywriting, and campaign analytics on live chapter launches.",
        image: {
          src: "/images/polaroid-events.jpg",
          alt: "Packed Cairo University auditorium during an IEEE EMBS engineering summit",
          objectPosition: "50% 45%",
        },
      },
      {
        id: "graphic-design",
        slug: "graphic-design",
        name: "Graphic Design",
        trackId: "creative",
        lead: "Building visual systems for summits, workshops, print collateral, and digital campaigns.",
        description:
          "Designers translate technical topics into clear posters, stage banners, event booklets, and social templates that stay consistent with IEEE EMBS brand guidelines. Workshops focus on typography, layout grids, color contrast, and fast Figma handoffs.",
        image: {
          src: "/images/polaroid-committees.jpg",
          alt: "Chapter members reviewing visual layouts and technical notes together",
          objectPosition: "50% 34%",
        },
      },
      {
        id: "multimedia",
        slug: "multimedia",
        name: "Multimedia",
        trackId: "creative",
        lead: "Capturing every lab sprint, summit keynote, and chapter milestone on camera and in motion.",
        description:
          "Multimedia handles event photography, lighting setups, promo reels, and motion graphics throughout the season. Members practice shooting in live auditoriums, color grading, audio cleanup, and short-form video editing under real event deadlines.",
        image: {
          src: "/images/polaroid-activities.jpg",
          alt: "Hands-on student workshop captured inside the faculty engineering lab",
          objectPosition: "50% 38%",
        },
      },
    ],
  },
  {
    id: "operations",
    label: "Operations",
    description:
      "HR, PR, logistics, fundraising, and chapter operations committees.",
    committees: [
      {
        id: "human-resources",
        slug: "human-resources",
        name: "Human Resources",
        trackId: "operations",
        lead: "Supporting members from recruitment interviews through monthly feedback and season wrap-up.",
        description:
          "HR keeps every committee healthy by running recruitment cycles, tracking attendance and member growth, and mediating team blockers before they stall a project. Members build practical skills in interviewing, performance coaching, and people operations across a 150-plus student chapter.",
        image: {
          src: "/images/embs-s-society.webp",
          alt: "IEEE EMBS Cairo University student chapter members gathered by the Nile",
          objectPosition: "50% 46%",
        },
      },
      {
        id: "public-relations-and-fund-raising",
        slug: "public-relations-and-fund-raising",
        name: "Public Relations and Fund Raising",
        trackId: "operations",
        lead: "Securing industry speakers, hospital partnerships, and sponsorships that keep events free for students.",
        description:
          "This committee represents IEEE EMBS Cairo University to medtech companies, clinics, alumni, and institutional sponsors. Members draft sponsorship packages, negotiate partner deliverables, and coordinate guest speakers for CUBES and technical seminars.",
        image: {
          src: "/images/polaroid-events.jpg",
          alt: "Attendees listening to industry speakers at the CUBES biomedical engineering summit",
          objectPosition: "50% 32%",
        },
      },
      {
        id: "organizing-and-logistics",
        slug: "organizing-and-logistics",
        name: "Organizing and Logistics",
        trackId: "operations",
        lead: "Running the rooms, schedules, equipment, and on-ground flow behind every chapter event.",
        description:
          "When hundreds of attendees arrive at Cairo University Faculty of Engineering for a summit or lab day, Logistics handles venue booking, check-in desks, AV checks, supplies, and minute-by-minute run sheets. Members learn how to plan under tight campus constraints and solve venue surprises on the fly.",
        image: {
          src: "/images/embs-s-society.webp",
          alt: "Chapter organizers and members together after a Cairo University EMBS event",
          objectPosition: "50% 34%",
        },
      },
    ],
  },
];

export async function getCommitteeTracks(): Promise<
  readonly CommitteeTrackSection[]
> {
  return COMMITTEE_TRACKS;
}
