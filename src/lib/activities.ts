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
    "How IEEE EMBS Cairo University members learn, build, and collaborate across workshops, talks, hackathons, and lab projects.",
  seoDescription:
    "Committee workshops, speaker sessions, hackathons, projects, reading circles, and hospital visits at IEEE EMBS Cairo University.",
  banner: null,
  activities: [
    {
      id: "committee-workshops",
      title: "Committee Workshops",
      summary:
        "Guided weekly sessions led by committee heads and senior mentors covering biomedical AI, embedded hardware, web development, clinical equipment planning, graphic design, and media production.",
      highlights: [
        "Structured tracks designed to welcome first-year and upper-year students alike",
        "Practical bench exercises, live code reviews, and guided weekly assignments",
      ],
      image: {
        src: "/images/activities-electronics-bench.jpg",
        alt: "Biomedical engineering workbench with oscilloscope showing an ECG waveform beside a PCB and breadboard",
        objectPosition: "50% 50%",
      },
    },
    {
      id: "speaker-sessions",
      title: "Speaker Sessions",
      summary:
        "Technical talks and open Q&A sessions bringing practicing clinicians, hospital biomedical engineers, faculty researchers, and medtech alumni directly onto campus.",
      highlights: [
        "Real clinical deployment stories spanning diagnostic imaging, ICU devices, and health tech",
        "Candid career guidance covering graduate research, hospital engineering, and industry roles",
      ],
      image: {
        src: "/images/polaroid-events.jpg",
        alt: "Engineering students seated in an auditorium listening to a biomedical engineering speaker",
        objectPosition: "50% 45%",
      },
    },
    {
      id: "hackathons",
      title: "Hackathons",
      summary:
        "Focused multi-day build sprints challenging interdisciplinary student squads to take a clinical prompt from problem scoping to a working hardware or software demonstration.",
      highlights: [
        "Fast prototyping under mentor critique from SBME faculty and alumni engineers",
        "Live pitch demos judged on clinical relevance, engineering rigor, and usability",
      ],
      image: {
        src: "/images/polaroid-activities.jpg",
        alt: "Cairo University engineering students wiring a robotics prototype together during a timed build sprint",
        objectPosition: "50% 48%",
      },
    },
    {
      id: "projects",
      title: "Projects",
      summary:
        "Full-cycle biomedical engineering prototypes spanning EMG-driven prosthetic hands, ECG arrhythmia classifiers, Unity rehabilitation exercises, and campus web tools.",
      highlights: [
        "Small cross-functional teams shipping tested hardware, firmware, and software repositories",
        "Public demonstrations at chapter exhibitions and regional IEEE student competitions",
      ],
      image: {
        src: "/images/embs-e-engineering.jpg",
        alt: "Robotic prosthetic hand mounted upright on an engineering laboratory test bench",
        objectPosition: "50% 24%",
      },
    },
    {
      id: "reading-circles",
      title: "Reading Circles",
      summary:
        "Peer-led seminar discussions dissecting recent publications from IEEE Transactions on Biomedical Engineering and reproducing baseline results on open clinical datasets.",
      highlights: [
        "Hands-on notebooks replicating signal processing and medical imaging methods",
        "Preparation for undergraduate conference posters and graduation project proposals",
      ],
      image: {
        src: "/images/polaroid-committees.jpg",
        alt: "Students reviewing ECG waveforms and research notebooks together around laptops",
        objectPosition: "50% 42%",
      },
    },
    {
      id: "hospital-lab-visits",
      title: "Hospital & Lab Visits",
      summary:
        "On-site clinical walkthroughs inside partner Cairo hospitals and research labs where students inspect real imaging suites, calibration tools, and patient monitoring systems.",
      highlights: [
        "Direct exposure to MRI room shielding, ICU setups, and preventive maintenance workflows",
        "Conversations with field service and clinical engineers on hospital safety standards",
      ],
      image: {
        src: "/images/embs-m-medicine.jpg",
        alt: "Hospital MRI scanner suite with patient waveform monitoring screen",
        objectPosition: "50% 45%",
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
