import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  createClient,
  type IdentifiedSanityDocumentStub,
  type SanityClient,
} from "@sanity/client";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const STUDIO_DIR = path.resolve(__dirname, "..");
const PUBLIC_DIR = path.resolve(STUDIO_DIR, "..", "public");

function loadDotEnv(filePath: string): void {
  if (!fs.existsSync(filePath)) return;
  const raw = fs.readFileSync(filePath, "utf8");
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIndex = trimmed.indexOf("=");
    if (eqIndex <= 0) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    let value = trimmed.slice(eqIndex + 1).trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    if (!(key in process.env)) {
      process.env[key] = value;
    }
  }
}

loadDotEnv(path.join(STUDIO_DIR, ".env"));

const IS_DRY_RUN = process.argv.includes("--dry-run");
const PORTAL_URL = "https://portal.embs.ieeecusb.org";
const PRIMARY_EMAIL = "contact@embs.ieeecusb.org";
const SEASON_LABEL = "Season 26/27";

interface SanityReference {
  _type: "reference";
  _ref: string;
}

interface KeyedReference extends SanityReference {
  _key: string;
}

interface ImageInput {
  src: string;
  alt: string;
  caption?: string;
  objectPosition?: string;
}

interface SanityImageAssetField {
  _type: "imageAsset";
  asset: SanityReference;
  alt: string;
  caption?: string;
  hotspot?: {
    _type: "sanity.imageHotspot";
    x: number;
    y: number;
    width: number;
    height: number;
  };
  crop?: {
    _type: "sanity.imageCrop";
    top: number;
    bottom: number;
    left: number;
    right: number;
  };
}

function ref(id: string): SanityReference {
  return { _type: "reference", _ref: id };
}

function keyedRef(id: string, key?: string): KeyedReference {
  return { _key: key ?? id, _type: "reference", _ref: id };
}

function slugField(current: string) {
  return { _type: "slug" as const, current };
}

function parseHotspot(objectPosition?: string) {
  if (!objectPosition) return undefined;
  const match = objectPosition.match(/(\d+(?:\.\d+)?)%\s+(\d+(?:\.\d+)?)%/);
  if (!match) return undefined;
  const x = Math.min(1, Math.max(0, Number(match[1]) / 100));
  const y = Math.min(1, Math.max(0, Number(match[2]) / 100));
  return {
    _type: "sanity.imageHotspot" as const,
    x,
    y,
    width: 0.5,
    height: 0.5,
  };
}

function mimeTypeFor(filePath: string): string {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === ".png") return "image/png";
  if (ext === ".webp") return "image/webp";
  if (ext === ".svg") return "image/svg+xml";
  return "image/jpeg";
}

class AssetUploader {
  private cache = new Map<string, string>();
  public readonly verifiedFiles = new Set<string>();
  public uploadedCount = 0;
  public reusedCount = 0;

  constructor(private readonly client: SanityClient | null) {}

  async image(input: ImageInput): Promise<SanityImageAssetField> {
    const assetId = await this.ensureAsset(input.src);
    const hotspot = parseHotspot(input.objectPosition);
    const result: SanityImageAssetField = {
      _type: "imageAsset",
      asset: ref(assetId),
      alt: input.alt,
    };
    if (input.caption) {
      result.caption = input.caption;
    }
    if (hotspot) {
      result.hotspot = hotspot;
      result.crop = {
        _type: "sanity.imageCrop",
        top: 0,
        bottom: 0,
        left: 0,
        right: 0,
      };
    }
    return result;
  }

  private async ensureAsset(publicSrc: string): Promise<string> {
    const relativePath = publicSrc.replace(/^\/+/, "");
    const cached = this.cache.get(relativePath);
    if (cached) return cached;

    const absolutePath = path.join(PUBLIC_DIR, relativePath);
    if (!fs.existsSync(absolutePath)) {
      throw new Error(
        `Missing local image asset "${publicSrc}" (expected at ${absolutePath})`
      );
    }
    this.verifiedFiles.add(relativePath);

    const filename = `embs-seed-${relativePath.replace(/[\\/]+/g, "-")}`;

    if (!this.client) {
      const dryId = `image-dryrun-${filename.replace(/[^a-zA-Z0-9_-]/g, "_")}`;
      this.cache.set(relativePath, dryId);
      return dryId;
    }

    const existingId = await this.client.fetch<string | null>(
      `*[_type == "sanity.imageAsset" && originalFilename == $filename][0]._id`,
      { filename }
    );
    if (existingId) {
      this.reusedCount += 1;
      this.cache.set(relativePath, existingId);
      return existingId;
    }

    const buffer = fs.readFileSync(absolutePath);
    const uploaded = await this.client.assets.upload("image", buffer, {
      filename,
      contentType: mimeTypeFor(absolutePath),
    });
    this.uploadedCount += 1;
    this.cache.set(relativePath, uploaded._id);
    return uploaded._id;
  }
}

async function buildDocuments(uploader: AssetUploader) {
  const img = (input: ImageInput) => uploader.image(input);

  // 1. Partners & Sponsors (6 documents)
  const partners = [
    {
      _id: "partner-sbme",
      _type: "partner",
      name: "Systems & Biomedical Engineering Department",
      logo: await img({
        src: "/images/sbme-logo-2.png",
        alt: "SBME Cairo University",
      }),
      square: false,
    },
    {
      _id: "partner-cairo-university",
      _type: "partner",
      name: "Cairo University",
      logo: await img({
        src: "/images/cairo-university-logo.png",
        alt: "Cairo University",
      }),
      square: false,
    },
    {
      _id: "partner-engineering-faculty",
      _type: "partner",
      name: "Faculty of Engineering, Cairo University",
      logo: await img({
        src: "/images/engineering-faculty-logo.png",
        alt: "Faculty of Engineering, Cairo University",
      }),
      square: false,
    },
    {
      _id: "partner-cubes",
      _type: "partner",
      name: "CUBES Summit",
      logo: await img({
        src: "/images/cubes-logo.png",
        alt: "CUBES Summit logo",
      }),
      square: false,
    },
    {
      _id: "partner-gesca",
      _type: "partner",
      name: "GESCA",
      logo: await img({
        src: "/images/gesca-silver.jpeg",
        alt: "GESCA logo",
      }),
      square: true,
    },
    {
      _id: "partner-ieee-embs",
      _type: "partner",
      name: "IEEE EMBS Cairo University",
      logo: await img({
        src: "/ieee-embs-logo.png",
        alt: "IEEE EMBS Cairo University logo",
      }),
      square: false,
    },
  ];

  // 2. Board Members (8 documents)
  const LINKEDIN_CHAPTER =
    "https://www.linkedin.com/company/ieee-engineering-in-medicine-and-biology-society-cairo-university-chapter";

  const boardMembers = [
    {
      _id: "board-chapter-chair",
      _type: "boardMember",
      name: "Chapter Chair",
      role: "Chair",
      bio: "Leads executive direction, IEEE Egypt Section coordination, and faculty advisory partnerships across the academic season.",
      accent: "gold",
      linkedinUrl: LINKEDIN_CHAPTER,
      email: PRIMARY_EMAIL,
    },
    {
      _id: "board-vice-chair",
      _type: "boardMember",
      name: "Vice Chair",
      role: "Vice Chair",
      bio: "Aligns technical, creative, and operational milestones across all chapter committees and oversees season readiness.",
      accent: "gold",
      linkedinUrl: LINKEDIN_CHAPTER,
    },
    {
      _id: "board-secretary-treasurer",
      _type: "boardMember",
      name: "Secretary & Treasurer",
      role: "Operations & Finance",
      bio: "Maintains chapter reporting with IEEE Region 8, seasonal budgeting, and official campus event documentation.",
      accent: "sky",
      email: PRIMARY_EMAIL,
    },
    {
      _id: "board-ahmed-anan",
      _type: "boardMember",
      name: "Ahmed Anan",
      role: "Technical Director",
      bio: "Guides technical committees across AI and Machine Learning, Web Development, Robotics, Medical Equipment, R&D, and Game Development.",
      accent: "teal",
      linkedinUrl: LINKEDIN_CHAPTER,
    },
    {
      _id: "board-mazen-mohamed-ali",
      _type: "boardMember",
      name: "Mazen Mohamed Ali",
      role: "Technical Director",
      bio: "Oversees technical workshop tracks, hardware lab sprints, and graduation-level biomedical prototype reviews.",
      accent: "teal",
      linkedinUrl: LINKEDIN_CHAPTER,
    },
    {
      _id: "board-noureldin-islam",
      _type: "boardMember",
      name: "Noureldin Islam",
      role: "Creative Director",
      bio: "Directs Marketing and Content Creation, Graphic Design, and Multimedia production across chapter campaigns and summits.",
      accent: "lilac",
      linkedinUrl: LINKEDIN_CHAPTER,
    },
    {
      _id: "board-hend-aboelouon",
      _type: "boardMember",
      name: "Hend Aboelouon",
      role: "Operations Director",
      bio: "Leads Human Resources, Public Relations and Fund Raising, and Organizing and Logistics for chapter events and member growth.",
      accent: "sky",
      linkedinUrl: LINKEDIN_CHAPTER,
    },
    {
      _id: "board-mahmoud-zahran",
      _type: "boardMember",
      name: "Mahmoud Zahran",
      role: "Operations Director",
      bio: "Coordinates campus logistics, partner sponsorships, and operational execution behind chapter workshops and summits.",
      accent: "sky",
      linkedinUrl: LINKEDIN_CHAPTER,
    },
  ];

  // 3. Committees (12 documents)
  const committees = [
    {
      _id: "committee-ai-and-machine-learning",
      _type: "committee",
      name: "AI and Machine Learning",
      slug: slugField("ai-and-machine-learning"),
      lead: "Training models on real clinical datasets and biomedical signals.",
      description:
        "Members work through Python, PyTorch, and classical signal processing before moving onto ECG arrhythmia classifiers, medical imaging segmentation, and small diagnostic pipelines. Weekly sessions pair short lectures with live notebook reviews so newcomers ship working code early in the season.",
      image: await img({
        src: "/images/polaroid-committees.jpg",
        alt: "Students reviewing ECG waveforms and machine learning notebooks on laptops",
        objectPosition: "50% 42%",
      }),
    },
    {
      _id: "committee-web-development",
      _type: "committee",
      name: "Web Development",
      slug: slugField("web-development"),
      lead: "Building the software tools and public web apps that run the chapter.",
      description:
        "This committee builds the public chapter website, internal dashboards, and event registration portals using TypeScript, React, Next.js, and backend APIs. Members review pull requests, debug real releases, and maintain tools used by hundreds of students across Cairo University.",
      image: await img({
        src: "/images/polaroid-activities.jpg",
        alt: "Engineering students debugging code and hardware prototypes at a lab table",
        objectPosition: "50% 52%",
      }),
    },
    {
      _id: "committee-robotics-and-automation",
      _type: "committee",
      name: "Robotics and Automation",
      slug: slugField("robotics-and-automation"),
      lead: "Turning microcontrollers, sensors, and actuators into moving biomedical prototypes.",
      description:
        "Sessions cover embedded C, PCB wiring, motor control, and ROS fundamentals on real lab benches. By mid-season, small teams wire up EMG-driven grippers, autonomous lab rovers, and closed-loop sensor rigs built to survive live demos at chapter exhibitions.",
      image: await img({
        src: "/images/embs-e-engineering.jpg",
        alt: "Robotic prosthetic hand mounted on an engineering lab bench",
        objectPosition: "50% 24%",
      }),
    },
    {
      _id: "committee-medical-equipment-and-planning",
      _type: "committee",
      name: "Medical Equipment and Planning",
      slug: slugField("medical-equipment-and-planning"),
      lead: "Connecting engineering fundamentals to hospital rooms, clinical safety, and device lifecycles.",
      description:
        "Members study how MRI suites, patient monitors, ventilators, and ICU layouts are specified, calibrated, and maintained in real hospitals. Through site visits, preventive maintenance case studies, and clinical standards workshops, students learn what happens after a medical device leaves the factory.",
      image: await img({
        src: "/images/embs-m-medicine.jpg",
        alt: "Hospital MRI scanner suite with patient waveform monitoring console",
        objectPosition: "50% 45%",
      }),
    },
    {
      _id: "committee-r-and-d",
      _type: "committee",
      name: "R&D",
      slug: slugField("r-and-d"),
      lead: "Reading current biomedical literature and testing early-stage research ideas in the lab.",
      description:
        "The R&D committee bridges coursework and academic publishing. Members dissect IEEE Transactions papers, replicate experimental baselines, and draft technical proposals with faculty mentors so undergraduate teams can submit credible posters and papers to regional and international conferences.",
      image: await img({
        src: "/images/embs-b-biology.jpg",
        alt: "Optical fluorescence microscope illuminated over a laboratory specimen slide",
        objectPosition: "50% 52%",
      }),
    },
    {
      _id: "committee-game-development",
      _type: "committee",
      name: "Game Development",
      slug: slugField("game-development"),
      lead: "Using real-time 3D engines for rehabilitation tools, medical training, and interactive simulations.",
      description:
        "Members learn Unity, C#, shader basics, and interaction design by building playable prototypes rather than slide decks. Projects include gamified physical-therapy exercises and interactive anatomy walkthroughs that make clinical topics easier to explore.",
      image: await img({
        src: "/images/polaroid-committees.jpg",
        alt: "Students collaborating around laptops and sketches during a technical workshop",
        objectPosition: "50% 62%",
      }),
    },
    {
      _id: "committee-marketing-and-content-creation",
      _type: "committee",
      name: "Marketing and Content Creation",
      slug: slugField("marketing-and-content-creation"),
      lead: "Shaping how the chapter speaks to students, speakers, and the wider engineering community.",
      description:
        "This team plans campaign calendars, writes announcements and technical explainers, and runs social channels across recruitment and flagship summits. Members learn audience positioning, copywriting, and campaign analytics on live chapter launches.",
      image: await img({
        src: "/images/polaroid-events.jpg",
        alt: "Packed Cairo University auditorium during an IEEE EMBS engineering summit",
        objectPosition: "50% 45%",
      }),
    },
    {
      _id: "committee-graphic-design",
      _type: "committee",
      name: "Graphic Design",
      slug: slugField("graphic-design"),
      lead: "Building visual systems for summits, workshops, print collateral, and digital campaigns.",
      description:
        "Designers translate technical topics into clear posters, stage banners, event booklets, and social templates that stay consistent with IEEE EMBS brand guidelines. Workshops focus on typography, layout grids, color contrast, and fast Figma handoffs.",
      image: await img({
        src: "/images/polaroid-committees.jpg",
        alt: "Chapter members reviewing visual layouts and technical notes together",
        objectPosition: "50% 34%",
      }),
    },
    {
      _id: "committee-multimedia",
      _type: "committee",
      name: "Multimedia",
      slug: slugField("multimedia"),
      lead: "Capturing every lab sprint, summit keynote, and chapter milestone on camera and in motion.",
      description:
        "Multimedia handles event photography, lighting setups, promo reels, and motion graphics throughout the season. Members practice shooting in live auditoriums, color grading, audio cleanup, and short-form video editing under real event deadlines.",
      image: await img({
        src: "/images/polaroid-activities.jpg",
        alt: "Hands-on student workshop captured inside the faculty engineering lab",
        objectPosition: "50% 38%",
      }),
    },
    {
      _id: "committee-human-resources",
      _type: "committee",
      name: "Human Resources",
      slug: slugField("human-resources"),
      lead: "Supporting members from recruitment interviews through monthly feedback and season wrap-up.",
      description:
        "HR keeps every committee healthy by running recruitment cycles, tracking attendance and member growth, and mediating team blockers before they stall a project. Members build practical skills in interviewing, performance coaching, and people operations across a 150-plus student chapter.",
      image: await img({
        src: "/images/embs-s-society.webp",
        alt: "IEEE EMBS Cairo University student chapter members gathered by the Nile",
        objectPosition: "50% 46%",
      }),
    },
    {
      _id: "committee-public-relations-and-fund-raising",
      _type: "committee",
      name: "Public Relations and Fund Raising",
      slug: slugField("public-relations-and-fund-raising"),
      lead: "Securing industry speakers, hospital partnerships, and sponsorships that keep events free for students.",
      description:
        "This committee represents IEEE EMBS Cairo University to medtech companies, clinics, alumni, and institutional sponsors. Members draft sponsorship packages, negotiate partner deliverables, and coordinate guest speakers for flagship summits and technical seminars.",
      image: await img({
        src: "/images/polaroid-events.jpg",
        alt: "Attendees listening to industry speakers at a biomedical engineering summit",
        objectPosition: "50% 32%",
      }),
    },
    {
      _id: "committee-organizing-and-logistics",
      _type: "committee",
      name: "Organizing and Logistics",
      slug: slugField("organizing-and-logistics"),
      lead: "Running the rooms, schedules, equipment, and on-ground flow behind every chapter event.",
      description:
        "When hundreds of attendees arrive at Cairo University Faculty of Engineering for a summit or lab day, Logistics handles venue booking, check-in desks, AV checks, supplies, and minute-by-minute run sheets. Members learn how to plan under tight campus constraints and solve venue surprises on the fly.",
      image: await img({
        src: "/images/embs-s-society.webp",
        alt: "Chapter organizers and members together after a Cairo University EMBS event",
        objectPosition: "50% 34%",
      }),
    },
  ];

  // 4. Committee Tracks (3 documents)
  const committeeTracks = [
    {
      _id: "track-technical",
      _type: "committeeTrack",
      label: "Technical",
      slug: slugField("technical"),
      description:
        "Engineering, biomedical hardware, software, AI, and robotics committees.",
      accentTone: "teal",
      committees: [
        keyedRef("committee-ai-and-machine-learning"),
        keyedRef("committee-web-development"),
        keyedRef("committee-robotics-and-automation"),
        keyedRef("committee-medical-equipment-and-planning"),
        keyedRef("committee-r-and-d"),
        keyedRef("committee-game-development"),
      ],
    },
    {
      _id: "track-creative",
      _type: "committeeTrack",
      label: "Creative",
      slug: slugField("creative"),
      description:
        "Design, media production, branding, and marketing committees.",
      accentTone: "purple",
      committees: [
        keyedRef("committee-marketing-and-content-creation"),
        keyedRef("committee-graphic-design"),
        keyedRef("committee-multimedia"),
      ],
    },
    {
      _id: "track-operations",
      _type: "committeeTrack",
      label: "Operations",
      slug: slugField("operations"),
      description:
        "HR, PR, logistics, fundraising, and chapter operations committees.",
      accentTone: "blue",
      committees: [
        keyedRef("committee-human-resources"),
        keyedRef("committee-public-relations-and-fund-raising"),
        keyedRef("committee-organizing-and-logistics"),
      ],
    },
  ];

  // 5. Activities Showcase (6 documents)
  const activities = [
    {
      _id: "activity-committee-workshops",
      _type: "activity",
      title: "Committee Workshops",
      summary:
        "Guided weekly sessions led by committee heads and senior mentors covering biomedical AI, embedded hardware, web development, clinical equipment planning, graphic design, and media production.",
      highlights: [
        "Structured tracks designed to welcome first-year and upper-year students alike",
        "Practical bench exercises, live code reviews, and guided weekly assignments",
      ],
      image: await img({
        src: "/images/activities-electronics-bench.jpg",
        alt: "Biomedical engineering workbench with oscilloscope showing an ECG waveform beside a PCB and breadboard",
        objectPosition: "50% 50%",
      }),
    },
    {
      _id: "activity-speaker-sessions",
      _type: "activity",
      title: "Speaker Sessions",
      summary:
        "Technical talks and open Q&A sessions bringing practicing clinicians, hospital biomedical engineers, faculty researchers, and medtech alumni directly onto campus.",
      highlights: [
        "Real clinical deployment stories spanning diagnostic imaging, ICU devices, and health tech",
        "Candid career guidance covering graduate research, hospital engineering, and industry roles",
      ],
      image: await img({
        src: "/images/polaroid-events.jpg",
        alt: "Engineering students seated in an auditorium listening to a biomedical engineering speaker",
        objectPosition: "50% 45%",
      }),
    },
    {
      _id: "activity-hackathons",
      _type: "activity",
      title: "Hackathons",
      summary:
        "Focused multi-day build sprints challenging interdisciplinary student squads to take a clinical prompt from problem scoping to a working hardware or software demonstration.",
      highlights: [
        "Fast prototyping under mentor critique from SBME faculty and alumni engineers",
        "Live pitch demos judged on clinical relevance, engineering rigor, and usability",
      ],
      image: await img({
        src: "/images/polaroid-activities.jpg",
        alt: "Cairo University engineering students wiring a robotics prototype together during a timed build sprint",
        objectPosition: "50% 48%",
      }),
    },
    {
      _id: "activity-projects",
      _type: "activity",
      title: "Projects",
      summary:
        "Full-cycle biomedical engineering prototypes spanning EMG-driven prosthetic hands, ECG arrhythmia classifiers, Unity rehabilitation exercises, and campus web tools.",
      highlights: [
        "Small cross-functional teams shipping tested hardware, firmware, and software repositories",
        "Public demonstrations at chapter exhibitions and regional IEEE student competitions",
      ],
      image: await img({
        src: "/images/embs-e-engineering.jpg",
        alt: "Robotic prosthetic hand mounted upright on an engineering laboratory test bench",
        objectPosition: "50% 24%",
      }),
    },
    {
      _id: "activity-reading-circles",
      _type: "activity",
      title: "Reading Circles",
      summary:
        "Peer-led seminar discussions dissecting recent publications from IEEE Transactions on Biomedical Engineering and reproducing baseline results on open clinical datasets.",
      highlights: [
        "Hands-on notebooks replicating signal processing and medical imaging methods",
        "Preparation for undergraduate conference posters and graduation project proposals",
      ],
      image: await img({
        src: "/images/polaroid-committees.jpg",
        alt: "Students reviewing ECG waveforms and research notebooks together around laptops",
        objectPosition: "50% 42%",
      }),
    },
    {
      _id: "activity-hospital-lab-visits",
      _type: "activity",
      title: "Hospital & Lab Visits",
      summary:
        "On-site clinical walkthroughs inside partner Cairo hospitals and research labs where students inspect real imaging suites, calibration tools, and patient monitoring systems.",
      highlights: [
        "Direct exposure to MRI room shielding, ICU setups, and preventive maintenance workflows",
        "Conversations with field service and clinical engineers on hospital safety standards",
      ],
      image: await img({
        src: "/images/embs-m-medicine.jpg",
        alt: "Hospital MRI scanner suite with patient waveform monitoring screen",
        objectPosition: "50% 45%",
      }),
    },
  ];

  // Shared event gallery photos
  const gallery5 = [
    {
      _key: "g-auditorium",
      ...(await img({
        src: "/images/polaroid-events.jpg",
        alt: "Students seated across a packed Cairo University auditorium during a keynote",
        caption: "Opening keynote inside Cairo University Grand Hall",
        objectPosition: "50% 45%",
      })),
    },
    {
      _key: "g-stage",
      ...(await img({
        src: "/images/events-cubes-keynote.jpg",
        alt: "Speaker presenting biomedical waveforms on stage during the summit",
        caption: "Clinical biosignals and radiology keynote session",
        objectPosition: "65% 45%",
      })),
    },
    {
      _key: "g-prosthetics",
      ...(await img({
        src: "/images/embs-e-engineering.jpg",
        alt: "Undergraduate prosthetic hand prototype displayed on a lab bench",
        caption: "Student prosthetic hand prototype on the exhibition floor",
        objectPosition: "50% 24%",
      })),
    },
    {
      _key: "g-robotics",
      ...(await img({
        src: "/images/polaroid-activities.jpg",
        alt: "Student team testing a wired robotics platform on a wooden bench",
        caption: "Live robotics and embedded hardware booth demos",
        objectPosition: "50% 48%",
      })),
    },
    {
      _key: "g-family",
      ...(await img({
        src: "/images/embs-s-society.webp",
        alt: "IEEE EMBS Cairo University organizers and members gathered together after the event",
        caption: "Organizing committees and volunteers after closing remarks",
        objectPosition: "50% 42%",
      })),
    },
  ];

  const gallery10 = [
    ...gallery5,
    {
      _key: "g-campus",
      ...(await img({
        src: "/images/about-campus-engineering.jpg",
        alt: "Cairo University engineering students discussing notebooks and hardware outside the faculty hall",
        caption: "Pre-session networking outside the Faculty of Engineering",
        objectPosition: "50% 42%",
      })),
    },
    {
      _key: "g-bench",
      ...(await img({
        src: "/images/activities-electronics-bench.jpg",
        alt: "Biomedical engineering bench with oscilloscope displaying an ECG trace beside a PCB",
        caption: "ECG acquisition and signal-filtering demo station",
        objectPosition: "50% 50%",
      })),
    },
    {
      _key: "g-committees",
      ...(await img({
        src: "/images/polaroid-committees.jpg",
        alt: "Undergraduate members reviewing code and sensor diagrams together during a technical session",
        caption: "Committee mentors walking attendees through live sensor code",
        objectPosition: "50% 42%",
      })),
    },
    {
      _key: "g-imaging",
      ...(await img({
        src: "/images/embs-m-medicine.jpg",
        alt: "Clinical MRI scanner room and diagnostic imaging console",
        caption: "Clinical imaging systems showcase with partner hospital engineers",
        objectPosition: "50% 45%",
      })),
    },
    {
      _key: "g-bioscience",
      ...(await img({
        src: "/images/embs-b-biology.jpg",
        alt: "Biomedical engineering laboratory setup with microscopy and biological analysis tools",
        caption: "Bio-instrumentation and laboratory diagnostics spotlight",
        objectPosition: "50% 45%",
      })),
    },
  ];

  const defaultSponsors = [
    {
      _key: "sponsor-sbme",
      _type: "eventSponsorRef",
      partner: ref("partner-sbme"),
      tier: "Academic Partner",
    },
    {
      _key: "sponsor-faculty",
      _type: "eventSponsorRef",
      partner: ref("partner-engineering-faculty"),
      tier: "Host Institution",
    },
    {
      _key: "sponsor-gesca",
      _type: "eventSponsorRef",
      partner: ref("partner-gesca"),
      tier: "Silver Sponsor",
    },
    {
      _key: "sponsor-cu",
      _type: "eventSponsorRef",
      partner: ref("partner-cairo-university"),
      tier: "Institutional Patron",
    },
  ];

  // 6. Events (5 documents using Page Builder sections[])
  const events = [
    {
      _id: "event-cubes-2027",
      _type: "event",
      title: "CUBES Summit 2027",
      slug: slugField("cubes"),
      status: "ongoing",
      startDate: "2027-03-14",
      format: "Flagship Summit",
      tagline:
        "Cairo University's flagship student biomedical engineering summit bringing clinicians, medtech engineers, and undergraduate builders onto one stage.",
      summary:
        "Full-day biomedical engineering summit pairing clinical keynotes, a student hardware expo, CV review clinics, and direct career tables with Egyptian and regional medtech teams.",
      dateLabel: "Mar 14, 2027",
      timeLabel: "10:00 AM - 6:30 PM (Cairo Time)",
      venue: "Cairo University Faculty of Engineering Auditorium, Giza",
      locationUrl:
        "https://maps.google.com/?q=Faculty+of+Engineering+Cairo+University",
      platformEventSlug: "cubes-2027",
      coverImage: await img({
        src: "/images/events-cubes-keynote.jpg",
        alt: "Keynote speaker presenting biomedical waveforms on stage inside a deep navy university auditorium",
        objectPosition: "68% 45%",
      }),
      headerImage: await img({
        src: "/images/events-cubes-keynote.jpg",
        alt: "Keynote speaker presenting biomedical waveforms inside a Cairo University summit auditorium",
        objectPosition: "68% 45%",
      }),
      logo: await img({
        src: "/images/cubes-logo.png",
        alt: "CUBES Summit logo",
      }),
      accentColor: "#ffc627",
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
              _type: "eventHighlight",
              _key: "keynotes",
              title: "Clinical and industry keynotes",
              description:
                "Practicing physicians, hospital biomedical engineers, and R&D leads unpack real deployment bottlenecks rather than marketing slides.",
            },
            {
              _type: "eventHighlight",
              _key: "expo",
              title: "Student hardware and software expo",
              description:
                "Committees demo live prototypes on the exhibition floor so attendees can test sensors, inspect PCBs, and ask builders how each system works.",
            },
            {
              _type: "eventHighlight",
              _key: "careers",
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
          photos: gallery5,
        },
        {
          _type: "agendaBlock",
          _key: "cubes-agenda",
          heading: "Agenda",
          subtitle: "Session times are listed in Cairo local time.",
          items: [
            {
              _type: "agendaItem",
              _key: "ag-checkin",
              time: "10:00 AM",
              duration: "60 min",
              title: "Registration check-in & student prototype expo doors open",
              track: "Main Stage",
              location: "Grand Auditorium Foyer",
              description:
                "Badge pickup, QR check-in, and early access to committee hardware and software booths.",
            },
            {
              _type: "agendaItem",
              _key: "ag-keynote",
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
              _type: "agendaItem",
              _key: "ag-cv",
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
              _type: "agendaItem",
              _key: "ag-emg",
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
              _type: "agendaItem",
              _key: "ag-panel",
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
              _type: "agendaItem",
              _key: "ag-closing",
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
              _type: "eventSpeaker",
              _key: "speaker-1",
              name: "SBME Faculty Speaker",
              title: "Professor of Biomedical Engineering",
              organization: "SBME Department, Cairo University",
            },
            {
              _type: "eventSpeaker",
              _key: "speaker-2",
              name: "Clinical Imaging Specialist",
              title: "Senior Clinical Imaging Engineer",
              organization: "Regional Medical Technology Partner",
            },
            {
              _type: "eventSpeaker",
              _key: "speaker-3",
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
          sponsors: defaultSponsors,
        },
        {
          _type: "faqBlock",
          _key: "cubes-faq",
          heading: "Frequently asked questions",
          items: [
            {
              _type: "faqItem",
              _key: "faq-open",
              question: "Who can attend CUBES Summit?",
              answer:
                "Registration is open to Cairo University undergraduates as well as biomedical, electrical, and computer engineering students from other Egyptian universities.",
            },
            {
              _type: "faqItem",
              _key: "faq-sessions",
              question: "How do I book CV clinics or lab walkthroughs?",
              answer:
                "Complete main event registration on the Member Portal first. Once your ticket is confirmed, you can reserve individual session slots directly from your ticket page.",
            },
          ],
        },
      ],
    },
    {
      _id: "event-clinical-imaging-seminar",
      _type: "event",
      title: "Clinical Imaging & Hospital Safety Seminar",
      slug: slugField("clinical-imaging-seminar"),
      status: "upcoming",
      startDate: "2027-02-20",
      format: "Clinical Talk",
      tagline:
        "Inside real MRI suites, preventive maintenance schedules, and clinical fault diagnostics across Cairo hospitals.",
      summary:
        "Visiting hospital field engineers walk through MRI room shielding, calibration workflows, and patient-monitor electrical safety audits.",
      dateLabel: "Feb 20, 2027",
      timeLabel: "11:00 AM - 3:00 PM (Cairo Time)",
      venue: "SBME Seminar Hall, Cairo University",
      platformEventSlug: "clinical-imaging-seminar",
      coverImage: await img({
        src: "/images/embs-m-medicine.jpg",
        alt: "Clinical MRI scanner room and diagnostic patient monitor console",
        objectPosition: "50% 45%",
      }),
      headerImage: await img({
        src: "/images/embs-m-medicine.jpg",
        alt: "Hospital MRI scanner room and diagnostic patient monitor",
        objectPosition: "50% 45%",
      }),
      logo: await img({
        src: "/ieee-embs-logo.png",
        alt: "IEEE EMBS Cairo University logo",
      }),
      accentColor: "#009ca6",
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
              _type: "eventHighlight",
              _key: "site-planning",
              title: "MRI suite site planning",
              description:
                "How structural, cryogenic, and RF shielding requirements shape real hospital floor plans for 1.5T and 3T scanners.",
            },
            {
              _type: "eventHighlight",
              _key: "safety-audits",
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
              _key: "img-gal-1",
              ...(await img({
                src: "/images/embs-m-medicine.jpg",
                alt: "Hospital MRI scanner suite inspected during clinical engineering walkthroughs",
                caption: "1.5T and 3T MRI suite shielding and layout walkthrough",
                objectPosition: "50% 45%",
              })),
            },
            {
              _key: "img-gal-2",
              ...(await img({
                src: "/images/activities-electronics-bench.jpg",
                alt: "Oscilloscope and calibration bench used for patient-monitor electrical safety testing",
                caption: "Electrical safety and signal calibration bench setup",
                objectPosition: "50% 50%",
              })),
            },
          ],
        },
        {
          _type: "agendaBlock",
          _key: "imaging-agenda",
          heading: "Agenda",
          subtitle: "Session times are listed in Cairo local time.",
          items: [
            {
              _type: "agendaItem",
              _key: "img-1",
              time: "11:00 AM",
              duration: "60 min",
              title: "MRI room shielding and hospital installation constraints",
              speaker: "Visiting Field Service Engineer",
              location: "SBME Seminar Hall",
              description:
                "Reviewing architectural drawings, quench pipe routing, and fringe-field safety zones.",
            },
            {
              _type: "agendaItem",
              _key: "img-2",
              time: "12:30 PM",
              duration: "60 min",
              title:
                "Live walkthrough of patient monitor calibration and safety checks",
              location: "SBME Seminar Hall",
              description:
                "Hands-on demonstration of alarm verification and electrical leakage testing.",
            },
            {
              _type: "agendaItem",
              _key: "img-3",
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
          heading: "Featured speakers",
          speakers: [
            {
              _type: "eventSpeaker",
              _key: "imaging-speaker-1",
              name: "Field Service Engineering Guest",
              title: "Senior Field Service Engineer",
              organization: "Cairo Diagnostic Imaging Center",
            },
          ],
        },
        {
          _type: "sponsorsBlock",
          _key: "imaging-sponsors",
          heading: "Sponsors & Partners",
          subtitle:
            "Academic institutions and industry partners supporting this event.",
          sponsors: defaultSponsors.slice(0, 2),
        },
      ],
    },
    {
      _id: "event-prototype-demo-day",
      _type: "event",
      title: "Mid-Season Prototype Demo Day",
      slug: slugField("prototype-demo-day"),
      status: "upcoming",
      startDate: "2027-01-28",
      format: "Exhibition",
      tagline:
        "Open faculty bench testing where technical committees put early hardware and software builds under peer review.",
      summary:
        "Technical committees set up working benches for open faculty and peer testing ahead of spring exhibitions and regional student competitions.",
      dateLabel: "Jan 28, 2027",
      timeLabel: "12:00 PM - 5:00 PM (Cairo Time)",
      venue: "Engineering Faculty Courtyard & Lab Wing",
      platformEventSlug: "prototype-demo-day",
      coverImage: await img({
        src: "/images/activities-electronics-bench.jpg",
        alt: "Biomedical engineering bench with oscilloscope displaying an ECG waveform next to a PCB and breadboard",
        objectPosition: "50% 50%",
      }),
      headerImage: await img({
        src: "/images/activities-electronics-bench.jpg",
        alt: "Biomedical engineering bench with oscilloscope and PCB",
        objectPosition: "50% 50%",
      }),
      logo: await img({
        src: "/ieee-embs-logo.png",
        alt: "IEEE EMBS Cairo University logo",
      }),
      accentColor: "#00629b",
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
              _type: "eventHighlight",
              _key: "hardware-benches",
              title: "Live hardware stress tests",
              description:
                "Robotics and Automation squads run real sensor-to-actuator trials under unfamiliar test subjects.",
            },
            {
              _type: "eventHighlight",
              _key: "ml-critique",
              title: "Model & interface reviews",
              description:
                "AI, Web, and Game Development teams present live demos and receive architecture feedback from alumni engineers.",
            },
          ],
        },
        {
          _type: "agendaBlock",
          _key: "demo-agenda",
          heading: "Agenda",
          subtitle: "Session times are listed in Cairo local time.",
          items: [
            {
              _type: "agendaItem",
              _key: "demo-1",
              time: "12:00 PM",
              duration: "90 min",
              title: "Bench setup and oscilloscope verification checks",
              location: "Lab Wing",
            },
            {
              _type: "agendaItem",
              _key: "demo-2",
              time: "1:30 PM",
              duration: "120 min",
              title: "Open walkthrough for students and faculty advisors",
              location: "Faculty Courtyard",
            },
            {
              _type: "agendaItem",
              _key: "demo-3",
              time: "3:30 PM",
              duration: "90 min",
              title: "Structured critique rounds with R&D and alumni mentors",
              location: "Lab Wing",
            },
          ],
        },
      ],
    },
    {
      _id: "event-season-26-opening",
      _type: "event",
      title: "Season 26/27 Opening Ceremony",
      slug: slugField("season-26-opening"),
      status: "past",
      startDate: "2026-10-18",
      format: "Chapter Launch",
      tagline:
        "Launching the academic year with chapter committees, live project booths, and incoming member orientation.",
      summary:
        "Kicked off the academic year with track introductions from committee heads, alumni spotlights, and live Q&A booths for prospective members.",
      dateLabel: "Oct 18, 2026",
      timeLabel: "1:00 PM - 5:00 PM (Cairo Time)",
      venue: "Cairo University Faculty of Engineering",
      coverImage: await img({
        src: "/images/about-campus-engineering.jpg",
        alt: "Cairo University engineering students discussing notebooks and breadboards outside a sandstone faculty hall",
        objectPosition: "50% 42%",
      }),
      headerImage: await img({
        src: "/images/about-campus-engineering.jpg",
        alt: "Engineering students collaborating on Cairo University steps",
        objectPosition: "50% 42%",
      }),
      logo: await img({
        src: "/ieee-embs-logo.png",
        alt: "IEEE EMBS Cairo University logo",
      }),
      accentColor: "#772583",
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
              _type: "eventHighlight",
              _key: "roadmap",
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
              _key: "op-1",
              ...(await img({
                src: "/images/about-campus-engineering.jpg",
                alt: "Students reviewing laptops and circuit notebooks outside the engineering faculty hall",
                caption: "Committee booths outside the engineering building",
                objectPosition: "50% 42%",
              })),
            },
            {
              _key: "op-2",
              ...(await img({
                src: "/images/polaroid-committees.jpg",
                alt: "Incoming members reviewing ECG diagrams and code with committee mentors",
                caption: "Technical track Q&A table with incoming freshmen",
                objectPosition: "50% 42%",
              })),
            },
            {
              _key: "op-3",
              ...(await img({
                src: "/images/activities-electronics-bench.jpg",
                alt: "Oscilloscope and microcontroller kit displayed for prospective members",
                caption: "Live electronics bench demo prepared by hardware committees",
                objectPosition: "50% 50%",
              })),
            },
            {
              _key: "op-4",
              ...(await img({
                src: "/images/embs-s-society.webp",
                alt: "IEEE EMBS Cairo University chapter members gathered together",
                caption: "Chapter group photo closing out opening day",
                objectPosition: "50% 42%",
              })),
            },
          ],
        },
        {
          _type: "agendaBlock",
          _key: "opening-agenda",
          heading: "Agenda",
          subtitle: "Session times are listed in Cairo local time.",
          items: [
            {
              _type: "agendaItem",
              _key: "open-1",
              time: "1:00 PM",
              duration: "60 min",
              title: "Welcome address and chapter roadmap",
              location: "Main Lecture Hall",
            },
            {
              _type: "agendaItem",
              _key: "open-2",
              time: "2:30 PM",
              duration: "90 min",
              title:
                "Committee booth tour across Technical, Creative, and Operations tracks",
              location: "Faculty Courtyard",
            },
            {
              _type: "agendaItem",
              _key: "open-3",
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
          heading: "Sponsors & Partners",
          subtitle:
            "Academic institutions and industry partners supporting this event.",
          sponsors: defaultSponsors.slice(0, 2),
        },
      ],
    },
    {
      _id: "event-cubes-2026",
      _type: "event",
      title: "CUBES Summit 2026 Archive",
      slug: slugField("cubes-2026"),
      status: "past",
      startDate: "2026-03-22",
      format: "Flagship Summit",
      tagline:
        "Preserved highlights, photo gallery, and program archive from our 2026 flagship biomedical engineering summit.",
      summary:
        "Brought together over 600 biomedical engineering students, hospital specialists, and medtech sponsors across two keynote tracks and a student exhibition floor.",
      dateLabel: "Mar 22, 2026",
      timeLabel: "Full-Day Archive",
      venue: "Cairo University Grand Hall",
      coverImage: await img({
        src: "/images/polaroid-events.jpg",
        alt: "Students seated across a packed Cairo University summit auditorium during CUBES",
        objectPosition: "50% 45%",
      }),
      headerImage: await img({
        src: "/images/polaroid-events.jpg",
        alt: "Packed Cairo University auditorium during CUBES 2026",
        objectPosition: "50% 45%",
      }),
      logo: await img({
        src: "/images/cubes-logo.png",
        alt: "CUBES Summit logo",
      }),
      accentColor: "#ffc627",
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
              _type: "eventHighlight",
              _key: "archive-expo",
              title: "Twenty student prototypes on display",
              description:
                "Undergraduate teams presented functional biomedical hardware and diagnostic software developed across the season.",
            },
            {
              _type: "eventHighlight",
              _key: "archive-talks",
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
          photos: gallery10,
        },
        {
          _type: "agendaBlock",
          _key: "c26-agenda",
          heading: "Agenda",
          subtitle: "Session times are listed in Cairo local time.",
          items: [
            {
              _type: "agendaItem",
              _key: "c26-1",
              time: "10:30 AM",
              duration: "120 min",
              title:
                "Clinical and industry keynotes across two parallel tracks",
              track: "Main Stage",
              location: "Grand Hall",
            },
            {
              _type: "agendaItem",
              _key: "c26-2",
              time: "1:30 PM",
              duration: "120 min",
              title: "Student hardware and software exhibition floor",
              track: "Expo Floor",
              location: "Exhibition Hall",
            },
            {
              _type: "agendaItem",
              _key: "c26-3",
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
          heading: "Sponsors & Partners",
          subtitle:
            "Academic institutions and industry partners supporting this event.",
          sponsors: defaultSponsors,
        },
      ],
    },
  ];

  // 7. Singletons (7 documents — IDs match Desk Structure singleton documentId)
  const siteSettings = {
    _id: "siteSettings",
    _type: "siteSettings",
    siteTitle: "IEEE EMBS Cairo University",
    defaultSeoDescription:
      "IEEE Engineering in Medicine and Biology Society, Cairo University Student Branch Chapter: building biomedical systems and research.",
    currentSeasonLabel: SEASON_LABEL,
    portalUrl: PORTAL_URL,
    primaryEmail: PRIMARY_EMAIL,
    brandLogo: await img({
      src: "/ieee-embs-logo.png",
      alt: "IEEE Cairo University EMBS",
    }),
    navLinks: [
      { _type: "ctaLink", _key: "nav-home", label: "Home", href: "/", external: false },
      { _type: "ctaLink", _key: "nav-about", label: "About", href: "/about", external: false },
      { _type: "ctaLink", _key: "nav-committees", label: "Committees", href: "/committees", external: false },
      { _type: "ctaLink", _key: "nav-events", label: "Events", href: "/events", external: false },
      { _type: "ctaLink", _key: "nav-activities", label: "Activities", href: "/activities", external: false },
      { _type: "ctaLink", _key: "nav-leaderboards", label: "Leaderboards", href: "/leaderboards", external: false },
      { _type: "ctaLink", _key: "nav-contact", label: "Contact", href: "/contact", external: false },
    ],
    headerCta: {
      _type: "ctaLink",
      label: "Member Portal",
      href: PORTAL_URL,
      external: true,
    },
    footerDescription:
      "IEEE Engineering in Medicine and Biology Society, Cairo University Student Branch Chapter. Faculty of Engineering, Giza, Egypt.",
    footerChapterHeading: "Chapter",
    footerChapterLinks: [
      { _type: "ctaLink", _key: "foot-about", label: "About Us", href: "/about", external: false },
      { _type: "ctaLink", _key: "foot-committees", label: "Committees", href: "/committees", external: false },
      { _type: "ctaLink", _key: "foot-events", label: "Events", href: "/events", external: false },
      { _type: "ctaLink", _key: "foot-activities", label: "Activities", href: "/activities", external: false },
      { _type: "ctaLink", _key: "foot-leaderboards", label: "Leaderboards", href: "/leaderboards", external: false },
      { _type: "ctaLink", _key: "foot-contact", label: "Contact Us", href: "/contact", external: false },
    ],
    footerExternalHeading: "IEEE & Portal",
    footerExternalLinks: [
      { _type: "ctaLink", _key: "ext-portal", label: "Member & HR Portal", href: PORTAL_URL, external: true },
      { _type: "ctaLink", _key: "ext-embs", label: "IEEE EMBS Global", href: "https://www.embs.org", external: true },
      { _type: "ctaLink", _key: "ext-ieee", label: "IEEE.org", href: "https://www.ieee.org", external: true },
      { _type: "ctaLink", _key: "ext-privacy", label: "IEEE Privacy Policy", href: "https://www.ieee.org/security-privacy.html", external: true },
      { _type: "ctaLink", _key: "ext-ndp", label: "Non-Discrimination Policy", href: "https://www.ieee.org/about/corporate/governance/p9-26.html", external: true },
    ],
    footerLegalLeft: "IEEE EMBS Cairo University Student Branch Chapter",
    footerLegalRight: "embs.ieeecusb.org · portal.embs.ieeecusb.org",
    recruitment: {
      _type: "recruitmentConfig",
      isOpen: false,
      cycleLabel: "Member Recruitment",
      ctaLabel: "Join the chapter",
      closedHeading: "Recruitment is currently closed",
      closedMessage:
        "Applications for committee heads, members, and workshops open at set windows during the academic year. Explore our committees or follow our channels to hear first when the next form opens.",
      secondaryHref: "/committees",
      secondaryLabel: "Explore committees",
    },
    socials: [
      {
        _type: "socialChannel",
        _key: "linkedin",
        platform: "LinkedIn",
        handle: "IEEE EMBS Cairo University",
        href: LINKEDIN_CHAPTER,
        showOnAbout: true,
        showOnContact: true,
      },
      {
        _type: "socialChannel",
        _key: "instagram",
        platform: "Instagram",
        handle: "@ieee_embs_cusb",
        href: "https://www.instagram.com/ieee_embs_cusb",
        showOnAbout: true,
        showOnContact: true,
      },
      {
        _type: "socialChannel",
        _key: "youtube",
        platform: "YouTube",
        handle: "@ieee_embs_cusb",
        href: "https://www.youtube.com/@ieee_embs_cusb",
        showOnAbout: true,
        showOnContact: true,
      },
      {
        _type: "socialChannel",
        _key: "linktree",
        platform: "Linktree",
        handle: "linktr.ee/ieee_embs_cusb",
        href: "https://linktr.ee/ieee_embs_cusb",
        showOnAbout: true,
        showOnContact: true,
      },
      {
        _type: "socialChannel",
        _key: "portal",
        platform: "Member Portal",
        handle: "portal.embs.ieeecusb.org",
        href: PORTAL_URL,
        showOnAbout: false,
        showOnContact: true,
      },
    ],
  };

  const homePage = {
    _id: "homePage",
    _type: "homePage",
    heroTaglineLines: [
      "Cairo University's IEEE EMBS chapter,",
      "building biomedical systems and research.",
    ],
    heroHeadlinePrefix: "You make us",
    heroHeadlineEmphasis: "who we are",
    helixNodeClickBehavior: "lightbox",
    helixMoments: [
      {
        _type: "helixMoment",
        _key: "moment-cubes",
        title: "CUBES Summit",
        tag: "Events",
        route: "/events/cubes",
        image: await img({
          src: "/images/polaroid-events.jpg",
          alt: "Students seated in a Cairo University summit auditorium",
        }),
      },
      {
        _type: "helixMoment",
        _key: "moment-robotics",
        title: "Robotics Lab",
        tag: "Activities",
        route: "/activities",
        image: await img({
          src: "/images/polaroid-activities.jpg",
          alt: "Engineering students wiring a robotics prototype together",
        }),
      },
      {
        _type: "helixMoment",
        _key: "moment-signals",
        title: "AI & Signals",
        tag: "Committees",
        route: "/committees",
        image: await img({
          src: "/images/polaroid-committees.jpg",
          alt: "Students reviewing ECG waveforms and code notebooks",
        }),
      },
      {
        _type: "helixMoment",
        _key: "moment-family",
        title: "Chapter Family",
        tag: "About",
        route: "/about",
        image: await img({
          src: "/images/embs-s-society.webp",
          alt: "IEEE EMBS Cairo University members gathered by the Nile",
        }),
      },
      {
        _type: "helixMoment",
        _key: "moment-prosthetics",
        title: "Prosthetics Lab",
        tag: "Projects",
        route: "/activities",
        image: await img({
          src: "/images/embs-e-engineering.jpg",
          alt: "Biomedical prosthetic hand prototype on a lab bench",
        }),
      },
      {
        _type: "helixMoment",
        _key: "moment-microscopy",
        title: "Bio Microscopy",
        tag: "R&D",
        route: "/committees",
        image: await img({
          src: "/images/embs-b-biology.jpg",
          alt: "Fluorescence microscope illuminated in a biomedical lab",
        }),
      },
      {
        _type: "helixMoment",
        _key: "moment-imaging",
        title: "Med Imaging",
        tag: "Clinical",
        route: "/activities",
        image: await img({
          src: "/images/embs-m-medicine.jpg",
          alt: "Clinical MRI scanner room and diagnostic display",
        }),
      },
    ],
    headerPromo: {
      _type: "promoBanner",
      enabled: false,
      scope: "home-only",
      title: "CUBES Summit 2027 registration is open",
      ctaLabel: "Register now",
      ctaHref: "/events/cubes",
      external: false,
    },
    heroCornerPromo: {
      _type: "promoBanner",
      enabled: false,
      scope: "home-only",
      title: "Member recruitment is open",
      description:
        "Join a Technical, Creative, or Operations committee for the new season.",
      ctaLabel: "Apply now",
      ctaHref: "/join",
      external: false,
      image: await img({
        src: "/images/activities-electronics-bench.jpg",
        alt: "Biomedical engineering bench with oscilloscope displaying an ECG waveform",
        objectPosition: "75% 48%",
      }),
    },
    belowHeroPromo: {
      _type: "promoBanner",
      enabled: false,
      scope: "home-only",
      title: "CUBES Summit 2027 registration is open",
      description:
        "Reserve your seat for Cairo University's flagship biomedical engineering summit featuring clinical keynotes, student hardware booths, and CV clinics.",
      ctaLabel: "Register now",
      ctaHref: "/events/cubes",
      external: false,
      image: await img({
        src: "/images/events-cubes-keynote.jpg",
        alt: "Keynote speaker presenting biomedical waveforms on stage inside Cairo University auditorium",
        objectPosition: "65% 45%",
      }),
    },
    trustedByEnabled: true,
    trustedByHeading: "Trusted by",
    trustedByPartners: [
      keyedRef("partner-sbme"),
      keyedRef("partner-cairo-university"),
      keyedRef("partner-engineering-faculty"),
      keyedRef("partner-cubes"),
      keyedRef("partner-gesca"),
      keyedRef("partner-ieee-embs"),
    ],
    whatIsEmbsEnabled: true,
    whatIsEmbsHeading: "What is EMBS",
    whatIsEmbsDefaultLetter: "S",
    whatIsEmbsPillars: [
      {
        _type: "embsPillar",
        _key: "engineering",
        letter: "E",
        rest: "ngineering",
        description:
          "Turning biomedical theory into hardware, embedded prosthetics, medical AI models, and full-stack software built by Cairo University engineers.",
        image: await img({
          src: "/images/embs-e-engineering.jpg",
          alt: "Biomedical prosthetic robotic arm on engineering workbench",
        }),
      },
      {
        _type: "embsPillar",
        _key: "medicine",
        letter: "M",
        rest: "edicine",
        description:
          "Grounding every technical project in real clinical workflows, diagnostic imaging systems, hospital equipment planning, and patient impact.",
        image: await img({
          src: "/images/embs-m-medicine.jpg",
          alt: "Clinical MRI and diagnostic imaging suite",
        }),
      },
      {
        _type: "embsPillar",
        _key: "biology",
        letter: "B",
        rest: "iology",
        description:
          "Studying neural signals, cellular mechanics, and human physiology through research reading circles and graduation-level prototypes.",
        image: await img({
          src: "/images/embs-b-biology.jpg",
          alt: "Optical fluorescence microscope in biomedical lab",
        }),
      },
      {
        _type: "embsPillar",
        _key: "society",
        letter: "S",
        rest: "ociety",
        description:
          "A student-led community connecting Cairo University talent with global IEEE networks, industry mentors, and lifelong teammates.",
        image: await img({
          src: "/images/embs-s-society.webp",
          alt: "IEEE EMBS Cairo University student chapter group photo by the Nile",
        }),
      },
    ],
    whatWeDoEnabled: true,
    whatWeDoHeading: "What we do",
    whatWeDoCards: [
      {
        _type: "wireCard",
        _key: "card-events",
        caption: "Events",
        route: "/events",
        image: await img({
          src: "/images/polaroid-events.jpg",
          alt: "Packed university engineering summit auditorium",
        }),
      },
      {
        _type: "wireCard",
        _key: "card-activities",
        caption: "Activities",
        route: "/activities",
        image: await img({
          src: "/images/polaroid-activities.jpg",
          alt: "Hands-on student robotics and electronics workshop",
        }),
      },
      {
        _type: "wireCard",
        _key: "card-committees",
        caption: "Committees",
        route: "/committees",
        image: await img({
          src: "/images/polaroid-committees.jpg",
          alt: "Biomedical engineering committee collaborating on signals and code",
        }),
      },
      {
        _type: "wireCard",
        _key: "card-family",
        caption: "Our Family",
        route: "/about",
        image: await img({
          src: "/images/embs-s-society.webp",
          alt: "IEEE EMBS Cairo University chapter members gathered by the Nile",
        }),
      },
      {
        _type: "wireCard",
        _key: "card-leaders",
        caption: "Top Leaders",
        route: "/leaderboards",
        image: await img({
          src: "/images/embs-e-engineering.jpg",
          alt: "Biomedical prosthetic arm prototype on lab bench",
        }),
      },
    ],
    blackboardEnabled: true,
    blackboardStickyNotes: [
      {
        _type: "stickyNote",
        _key: "note-dept",
        lines: ["CU", "SBME"],
        tone: "yellow",
      },
      {
        _type: "stickyNote",
        _key: "note-embs",
        lines: ["IEEE", "EMBS"],
        tone: "lilac",
      },
    ],
    blackboardBeforeImage: await img({
      src: "/images/chalkboard-equations.jpg",
      alt: "Classroom blackboard filled with handwritten math and biomedical engineering equations",
    }),
    blackboardAfterImage: await img({
      src: "/images/chalkboard-join-embs.jpg",
      alt: "Hand-chalked Join EMBS! with sketchy underlines, stars, and rocket doodles on a wiped blackboard",
    }),
    blackboardActions: [
      {
        _type: "blackboardAction",
        _key: "act-join",
        label: "Join the chapter",
        href: "/join",
        external: false,
        primary: true,
      },
      {
        _type: "blackboardAction",
        _key: "act-committees",
        label: "Explore committees",
        href: "/committees",
        external: false,
        primary: false,
      },
    ],
  };

  const aboutPage = {
    _id: "aboutPage",
    _type: "aboutPage",
    title: "About IEEE EMBS Cairo University",
    subtitle:
      "Egypt's pioneering student chapter in biomedical engineering inside Cairo University Faculty of Engineering.",
    banner: {
      _type: "pageBanner",
      enabled: true,
      title: "Built by Cairo University biomedical engineers.",
      subtitle:
        "Part of the IEEE Egypt Section in Region 8, connecting undergraduates with hands-on medical technology, research guidance, and healthcare leaders.",
      image: await img({
        src: "/images/embs-s-society.webp",
        alt: "IEEE EMBS Cairo University Student Branch Chapter members gathered together along the Nile",
        objectPosition: "50% 38%",
      }),
      scrimDirection: "bottom",
      gradientColor: "#001630",
      logo: await img({
        src: "/ieee-embs-logo.png",
        alt: "IEEE EMBS Cairo University",
      }),
      logoInvert: true,
      cta: {
        _type: "ctaLink",
        label: "Explore our committees",
        href: "/committees",
        external: false,
      },
    },
    storyPullHeading: "Where engineering classrooms meet hospital floors.",
    affiliationLabel:
      "IEEE Egypt Section · Faculty of Engineering, Cairo University",
    storyParagraphs: [
      "IEEE Engineering in Medicine and Biology Society Cairo University Student Branch Chapter is a pioneering student chapter dedicated to biomedical engineering in Egypt. Operating inside the Faculty of Engineering and the Systems and Biomedical Engineering department, the chapter bridges classroom coursework with practical healthcare technology through technical workshops, undergraduate graduation project guidance, and international IEEE conference exposure.",
      "Every season brings students across engineering years into specialized committees spanning Technical, Creative, and Operations tracks. Together, members wire physiological sensors, train diagnostic models, plan clinical equipment workflows, and host flagship campus summits so students across Egypt can explore biomedical engineering firsthand.",
    ],
    institutionalRoots: [
      keyedRef("partner-cairo-university"),
      keyedRef("partner-engineering-faculty"),
      keyedRef("partner-sbme"),
    ],
    missionHeading: "Our Mission",
    missionBody:
      "Enable biomedical and engineering students at Cairo University through practical technical workshops, undergraduate research and graduation-project mentorship, and direct connections with clinicians and medical technology teams.",
    visionHeading: "Our Vision",
    visionBody:
      "Serve as the leading student biomedical engineering hub in the IEEE Egypt Section, where student ideas mature into working healthcare prototypes, peer-reviewed research, and confident engineering leadership.",
    boardEnabled: true,
    boardHeading: `${SEASON_LABEL} board`,
    boardSubtitle:
      "Executive officers and track directors guiding our committees across Cairo University.",
    boardCta: {
      _type: "ctaLink",
      label: "Partner with our board",
      href: "/contact",
      external: false,
    },
    boardMembers: boardMembers.map((member) => keyedRef(member._id)),
    followEnabled: true,
    followHeading: "Follow us",
    followSubtitle:
      "Stay up to date with workshop recaps, speaker announcements, and flagship event highlights across our official channels.",
  };

  const committeesPage = {
    _id: "committeesPage",
    _type: "committeesPage",
    title: "Committees",
    subtitle:
      "Student-led committees run weekly workshops, lab projects, and chapter operations at Cairo University. Jump to a track below to see what each team builds and learns across the season.",
    seoDescription:
      "Explore the student-led Technical, Creative, and Operations committees at IEEE EMBS Cairo University.",
    banner: {
      _type: "pageBanner",
      enabled: false,
    },
    tracks: committeeTracks.map((track) => keyedRef(track._id)),
    bottomCta: {
      _type: "ctaBanner",
      enabled: true,
      surface: "white",
      heading: "Find your committee",
      body: "Applications open during chapter recruitment windows. Current members can manage workshop tasks and attendance on the portal.",
      primaryAction: {
        _type: "ctaLink",
        label: "Join the chapter",
        href: "/join",
        external: false,
      },
      secondaryAction: {
        _type: "ctaLink",
        label: "Open Member Portal",
        href: PORTAL_URL,
        external: true,
      },
    },
  };

  const eventsPage = {
    _id: "eventsPage",
    _type: "eventsPage",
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
    bottomCta: {
      _type: "ctaBanner",
      enabled: true,
      surface: "paper",
      heading: "Speak at or sponsor a chapter event",
      body: "Clinicians, hospital engineers, and medical technology teams can reach our Public Relations and Fund Raising team directly.",
      primaryAction: {
        _type: "ctaLink",
        label: "Contact our partners team",
        href: "/contact",
        external: false,
      },
    },
  };

  const activitiesPage = {
    _id: "activitiesPage",
    _type: "activitiesPage",
    title: "Activities",
    subtitle:
      "How IEEE EMBS Cairo University members learn, build, and collaborate across workshops, talks, hackathons, and lab projects.",
    seoDescription:
      "Committee workshops, speaker sessions, hackathons, projects, reading circles, and hospital visits at IEEE EMBS Cairo University.",
    banner: {
      _type: "pageBanner",
      enabled: false,
    },
    activities: activities.map((item) => keyedRef(item._id)),
    bottomCta: {
      _type: "ctaBanner",
      enabled: true,
      surface: "paper",
      heading: "Interested in joining our activities?",
      body: "Explore our committees to find the workshops and project tracks that match your goals.",
      primaryAction: {
        _type: "ctaLink",
        label: "Explore committees",
        href: "/committees",
        external: false,
      },
    },
  };

  const contactPage = {
    _id: "contactPage",
    _type: "contactPage",
    title: "Contact",
    subtitle:
      "Send a message to IEEE EMBS Cairo University for sponsorships, clinical speakers, academic partnerships, or chapter questions.",
    seoDescription:
      "Contact IEEE EMBS Cairo University Student Branch Chapter for partnerships, speakers, sponsorships, and official social channels.",
    banner: {
      _type: "pageBanner",
      enabled: false,
    },
    formHeading: "Send a message",
    formSubtitle:
      "Inquiries go directly to our chapter leadership and partnerships team.",
    inquiryTopics: [
      "Partnership & Sponsorship",
      "Speaker or Clinical Talk",
      "Hospital Visit or Internship",
      "General Chapter Inquiry",
    ],
    directContactHeading: "Direct contact",
    directContactBody:
      "One point of contact for event sponsorships, clinical talks, hospital visits, and chapter questions.",
    campusLocation: "Faculty of Engineering, Cairo University",
    campusDetail:
      "Systems & Biomedical Engineering Department, Giza, Egypt (IEEE Egypt Section).",
    socialsHeading: "Follow the chapter",
  };

  return {
    partners,
    boardMembers,
    committees,
    committeeTracks,
    activities,
    events,
    singletons: [
      siteSettings,
      homePage,
      aboutPage,
      committeesPage,
      eventsPage,
      activitiesPage,
      contactPage,
    ],
  };
}

async function main() {
  const projectId = process.env.SANITY_STUDIO_PROJECT_ID;
  const dataset = process.env.SANITY_STUDIO_DATASET || "production";
  const token = process.env.SANITY_API_WRITE_TOKEN;

  let client: SanityClient | null = null;

  if (!IS_DRY_RUN) {
    if (token) {
      if (!projectId || projectId === "your-project-id") {
        console.error(
          "Missing SANITY_STUDIO_PROJECT_ID. Copy studio/.env.example to studio/.env and set your real Sanity project ID."
        );
        process.exit(1);
      }

      client = createClient({
        projectId,
        dataset,
        token,
        apiVersion: "2025-02-19",
        useCdn: false,
      });
    } else {
      try {
        const { getCliClient } = await import("sanity/cli");
        client = getCliClient({ apiVersion: "2025-02-19" }) as unknown as SanityClient;
      } catch {
        console.error(
          "Missing SANITY_API_WRITE_TOKEN. Either run via `pnpm --dir studio exec sanity exec scripts/seed.ts --with-user-token` after `sanity login`, or set SANITY_API_WRITE_TOKEN in studio/.env."
        );
        process.exit(1);
      }
    }
  }

  const uploader = new AssetUploader(client);
  const groups = await buildDocuments(uploader);

  // Order matters only visually in logs; createOrReplace accepts forward refs
  // within transactions, but seeding leaf collections first is cleanest.
  const allDocs: IdentifiedSanityDocumentStub[] = [
    ...groups.partners,
    ...groups.boardMembers,
    ...groups.committees,
    ...groups.committeeTracks,
    ...groups.activities,
    ...groups.events,
    ...groups.singletons,
  ];

  if (IS_DRY_RUN) {
    console.log("Sanity seed DRY RUN succeeded (no API calls made).");
    console.log(
      `Verified ${uploader.verifiedFiles.size} unique local image files in public/.`
    );
    console.log(
      `Prepared ${allDocs.length} deterministic documents: ` +
        `${groups.partners.length} partners, ` +
        `${groups.boardMembers.length} board members, ` +
        `${groups.committees.length} committees, ` +
        `${groups.committeeTracks.length} committee tracks, ` +
        `${groups.activities.length} activities, ` +
        `${groups.events.length} events, ` +
        `${groups.singletons.length} singletons.`
    );
    return;
  }

  if (!client) return;

  console.log(
    `Seeding Sanity project "${projectId}" (dataset: "${dataset}")...`
  );

  // Commit in clean batches to stay comfortably below Sanity transaction size limits.
  const BATCH_SIZE = 20;
  for (let i = 0; i < allDocs.length; i += BATCH_SIZE) {
    const batch = allDocs.slice(i, i + BATCH_SIZE);
    const tx = client.transaction();
    for (const doc of batch) {
      tx.createOrReplace(doc);
    }
    await tx.commit();
  }

  console.log(
    `Done! Upserted ${allDocs.length} documents (` +
      `${uploader.uploadedCount} images uploaded, ${uploader.reusedCount} existing assets reused).`
  );
  console.log(
    "Tip: revoke the temporary SANITY_API_WRITE_TOKEN in sanity.io/manage once initial seeding is finished."
  );
}

main().catch((err) => {
  console.error("Seed script failed:", err);
  process.exit(1);
});
