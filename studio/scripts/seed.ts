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
      lead: "Building machine learning foundations through practice and student-led workshops.",
      description:
        "The AI Committee is for members who already know some basics of programming and are interested in working with data and machine learning. During the learning phase, your head will help you build on that foundation through sessions and practice. Afterward, you and your teammates will prepare and deliver AI workshops for students outside the chapter. You don't need advanced AI experience, but you should be willing to practice, understand what you're doing, and learn how to explain it clearly.",
      image: await img({
        src: "/images/committees/ai-and-machine-learning.jpg",
        alt: "Laptop displaying data profiling charts and analytics on a wooden desk",
        objectPosition: "50% 50%",
      }),
    },
    {
      _id: "committee-web-development",
      _type: "committee",
      name: "Web Development",
      slug: slugField("web-development"),
      lead: "Building both user-facing interfaces and the APIs and databases behind modern web applications.",
      description:
        "Combining Frontend and Backend under one committee, Web Development covers both the screens and interfaces people use in websites and applications and the server-side systems behind them, including APIs, databases, and handling data. Basic programming familiarity—such as HTML, CSS, or foundational coding—is enough to start; you don't need to have built a complete application before. During the learning phase, you'll practice building interfaces and backend services through guided sessions and practical work, then prepare and deliver frontend and backend workshops for students outside IEEE EMBS CUSB.",
      image: await img({
        src: "/images/committees/web-development.jpg",
        alt: "Laptop open to a code editor and web interface preview on a workspace desk",
        objectPosition: "50% 50%",
      }),
    },
    {
      _id: "committee-robotics-and-automation",
      _type: "committee",
      name: "Robotics and Automation",
      slug: slugField("robotics-and-automation"),
      lead: "Exploring how programming, electronics, and hardware work together in a system.",
      description:
        "The Robotics Committee explores how programming and hardware work together in a system. You should have a basic interest or starting knowledge in programming, electronics, or robotics, and be ready to learn the parts you haven't tried yet. During the learning phase, you'll build and test ideas with your team and learn to troubleshoot them. Afterward, members will turn what they have learned into robotics workshops that they prepare and deliver to other students.",
      image: await img({
        src: "/images/committees/robotics-and-automation.jpg",
        alt: "Arduino microcontroller wired to a breadboard and electronics components on a workbench",
        objectPosition: "50% 50%",
      }),
    },
    {
      _id: "committee-medical-equipment-and-planning",
      _type: "committee",
      name: "Medical Equipment and Planning",
      slug: slugField("medical-equipment-and-planning"),
      lead: "Exploring healthcare devices, their clinical uses, and the engineering principles behind them.",
      description:
        "The Medical Equipment Committee explores healthcare devices, their uses, and the engineering principles behind how they work. You should have a basic interest and some starting knowledge of biomedical engineering concepts; experience working with medical devices is not required. During the learning phase, you'll develop your understanding through sessions, discussion, and practical activities where possible. Afterward, members will prepare and deliver workshops to share that knowledge with students outside IEEE EMBS CUSB.",
      image: await img({
        src: "/images/committees/medical-equipment-and-planning.jpg",
        alt: "Clinical stethoscope placed beside a laptop on a workspace desk",
        objectPosition: "50% 50%",
      }),
    },
    {
      _id: "committee-r-and-d",
      _type: "committee",
      name: "R&D",
      slug: slugField("r-and-d"),
      lead: "Investigating biomedical engineering questions using reliable sources and clear reasoning.",
      description:
        "The R&D Committee starts with biomedical engineering questions and investigates them using reliable sources and clear reasoning. Basic familiarity with reading about scientific or engineering topics is a good starting point; you don't need previous research experience or a publication. During the learning phase, you'll practice finding sources, discussing findings, and developing ideas with your team. Members will then prepare and deliver workshops that help other students understand and apply what the committee has learned.",
      image: await img({
        src: "/images/committees/r-and-d.jpg",
        alt: "Close-up of a precision laboratory pipette poised over a multi-well plate",
        objectPosition: "50% 50%",
      }),
    },
    {
      _id: "committee-game-development",
      _type: "committee",
      name: "Game Development",
      slug: slugField("game-development"),
      lead: "Learning gameplay, interaction, development, and testing to build playable experiences.",
      description:
        "Game Dev is a new committee for members interested in creating games. Basic programming knowledge will help you get started, but you don't need to have made a game before. During the learning phase, you'll learn about gameplay, interaction, development, and testing while building on what you already know. Afterward, members will prepare and deliver introductory Game Dev workshops for students outside the chapter.",
      image: await img({
        src: "/images/committees/game-development.jpg",
        alt: "Hands holding a game controller in front of an interactive 3D game monitor",
        objectPosition: "50% 50%",
      }),
    },
    {
      _id: "committee-marketing-and-content-creation",
      _type: "committee",
      name: "Marketing and Content Creation",
      slug: slugField("marketing-and-content-creation"),
      lead: "Planning campaigns and crafting clear messages that connect our activities with students.",
      description:
        "This committee plans how IEEE EMBS CUSB reaches students and communicates its activities. As a member, you'll help identify the audience for a campaign, suggest ideas, write content, and plan what should be published and when. You'll think about how to make information clear and interesting, then look at the response to see what could improve. You'll work closely with Graphic Design and Media so each campaign has a consistent message across its posts, reels, and other content.",
      image: await img({
        src: "/images/committees/marketing-and-content-creation.jpg",
        alt: "Team members mapping out a campaign plan and audience journey on a whiteboard",
        objectPosition: "50% 42%",
      }),
    },
    {
      _id: "committee-graphic-design",
      _type: "committee",
      name: "Graphic Design",
      slug: slugField("graphic-design"),
      lead: "Creating clear visuals that fit IEEE EMBS CUSB's identity across campaigns and events.",
      description:
        "The Graphic Design Committee creates the visuals used in the chapter's campaigns, announcements, and events. You'll learn how to work from a brief, arrange information clearly, and make designs that fit IEEE EMBS CUSB's visual identity. You'll receive feedback on your work and have the chance to try different types of materials as your skills develop. You'll also coordinate with Marketing & Content Creation and Media so your designs support the message and suit where they will be published.",
      image: await img({
        src: "/images/committees/graphic-design.jpg",
        alt: "Overhead view of a designer working with a pen tablet, color swatches, and layout sketches",
        objectPosition: "50% 50%",
      }),
    },
    {
      _id: "committee-multimedia",
      _type: "committee",
      name: "Multimedia",
      slug: slugField("multimedia"),
      lead: "Telling the story of the chapter through event photography, filming, and video editing.",
      description:
        "The Media Committee tells the story of the chapter through photography and video. You may help plan what to capture before an event, take photos or film on the day or other videos, and organize the material for later use. You'll work with the other creative committees to make sure the coverage supports their campaigns and shows the people behind our activities. Professional equipment is not required; we care about your interest in learning and improving your work.",
      image: await img({
        src: "/images/committees/multimedia.jpg",
        alt: "Close-up of a video editing timeline sequencing live event stage footage",
        objectPosition: "50% 50%",
      }),
    },
    {
      _id: "committee-human-resources",
      _type: "committee",
      name: "Human Resources",
      slug: slugField("human-resources"),
      lead: "Supporting members throughout the season with fair evaluation, feedback, and follow-up.",
      description:
        "HR helps make sure members are followed up with and supported throughout the season. As a member, you'll help keep attendance and task records organized, gather feedback, and check in when someone is having difficulty participating. You'll work with committee heads to understand how their teams are doing and help make the chapter's evaluation process clear and fair. This role needs someone who can pay attention to details while also listening to people without jumping to conclusions.",
      image: await img({
        src: "/images/committees/human-resources.jpg",
        alt: "Team members holding a collaborative check-in meeting around a table",
        objectPosition: "50% 45%",
      }),
    },
    {
      _id: "committee-public-relations-and-fund-raising",
      _type: "committee",
      name: "Public Relations and Fund Raising",
      slug: slugField("public-relations-and-fund-raising"),
      lead: "Building relationships with companies, speakers, sponsors, and partners outside the chapter.",
      description:
        "PR & Fundraising builds relationships between IEEE EMBS CUSB and people or organizations outside the chapter. You'll help research companies, speakers, sponsors, and other potential partners; prepare messages or proposals; and follow up on conversations. The team supports events by finding resources and also works on opportunities for members, such as internships and field visits. You don't need existing contacts to join, but you should be ready to communicate professionally and keep track of commitments.",
      image: await img({
        src: "/images/committees/public-relations-and-fund-raising.jpg",
        alt: "Partners reviewing proposals and collaboration documents across a meeting table",
        objectPosition: "50% 50%",
      }),
    },
    {
      _id: "committee-organizing-and-logistics",
      _type: "committee",
      name: "Organizing and Logistics",
      slug: slugField("organizing-and-logistics"),
      lead: "Handling the preparation, venue setup, and on-site coordination that make events run smoothly.",
      description:
        "Logistics & OC handles the practical work that allows chapter events to happen. As a member, you'll help prepare the venue, materials, registration process, schedule, and on-site team assignments. During events, you'll work with others to guide attendees, keep activities moving, and respond when something changes. You'll learn how much preparation goes into an event before its doors open, and how important clear communication and dependable teamwork are on the day.",
      image: await img({
        src: "/images/committees/organizing-and-logistics.jpg",
        alt: "Packed conference auditorium with speakers on stage and attendees seated across the hall",
        objectPosition: "50% 48%",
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
      _id: "activity-workshops",
      _type: "activity",
      title: "Workshops",
      summary:
        "Guided learning tracks and student-led workshops across AI, web development, robotics, medical equipment, R&D, game development, design, and media. Members build strong foundations during the internal learning phase, then prepare and deliver hands-on workshops to students outside the chapter.",
      highlights: [
        "Structured learning phases guided by committee heads with practical exercises and feedback",
        "Student-delivered public workshops opening biomedical and technical skills to the wider campus",
      ],
      image: await img({
        src: "/images/activities-electronics-bench.jpg",
        alt: "Biomedical engineering workbench with oscilloscope showing an ECG waveform beside a PCB and breadboard",
        objectPosition: "50% 50%",
      }),
    },
    {
      _id: "activity-competitions",
      _type: "activity",
      title: "Competitions",
      summary:
        "Representing Cairo University in national and regional student innovation challenges. At Youth Scope (Feb 13, 2026 at The Greek Campus), our chapter team won 1st place and a 15,000 EGP prize with TAAZOR | Learn by Teaching—a peer-to-peer skill-exchange learning platform.",
      highlights: [
        "1st place (15,000 EGP) at Youth Scope with TAAZOR | Learn by Teaching",
        "Interdisciplinary teams turning student ideas into pitched, judge-tested solutions",
      ],
      image: await img({
        src: "/images/polaroid-events.jpg",
        alt: "Cairo University students presenting and competing in front of judges and peers",
        objectPosition: "50% 45%",
      }),
    },
    {
      _id: "activity-hackathons",
      _type: "activity",
      title: "Hackathons",
      summary:
        "High-energy build sprints and innovation challenges where interdisciplinary teams turn real healthcare and industrial briefs into working prototypes under mentorship and tight deadlines—including organizing SMARTX with ITIDA and EME Labs.",
      highlights: [
        "Rapid hardware and software prototyping backed by technical and business mentors",
        "Live pitch showcases and working demos judged by industry engineers",
      ],
      image: await img({
        src: "/images/polaroid-activities.jpg",
        alt: "Cairo University engineering students wiring a prototype together during a timed hackathon sprint",
        objectPosition: "50% 48%",
      }),
    },
    {
      _id: "activity-projects",
      _type: "activity",
      title: "Projects",
      summary:
        "Hands-on engineering builds developed across our technical committees, turning classroom theory into tangible biomedical prototypes, software applications, hardware rigs, and interactive simulations.",
      highlights: [
        "Small collaborative squads building, testing, and troubleshooting real systems from scratch",
        "Showcased at campus exhibitions, technical reviews, and chapter flagship events",
      ],
      image: await img({
        src: "/images/embs-e-engineering.jpg",
        alt: "Robotic prosthetic hand mounted upright on an engineering laboratory test bench",
        objectPosition: "50% 24%",
      }),
    },
    {
      _id: "activity-hospital-visits",
      _type: "activity",
      title: "Hospital Visits",
      summary:
        "Organized field visits to leading clinical institutions such as Children's Cancer Hospital 57357, giving biomedical engineering students firsthand exposure to hospital environments, medical imaging systems, and clinical engineering workflows.",
      highlights: [
        "On-site clinical walkthroughs at partner institutions including Children's Cancer Hospital 57357",
        "Direct conversations with practicing hospital biomedical engineers on device safety and maintenance",
      ],
      image: await img({
        src: "/images/embs-m-medicine.jpg",
        alt: "Hospital medical imaging suite and clinical patient monitoring console",
        objectPosition: "50% 45%",
      }),
    },
    {
      _id: "activity-internal-member-meetings",
      _type: "activity",
      title: "Internal Member Meetings",
      summary:
        "Chapter-wide gatherings that kick off, align, and celebrate every season—from our Opening Ceremony welcoming new members with icebreakers and the season roadmap, to the General Meeting recognizing standout committee members with certificates.",
      highlights: [
        "Opening Ceremony (Cozy Hive Workspace) uniting new recruits and committees around the season vision",
        "General Meeting (El Ray Club, Zamalek) celebrating mid-season progress and honoring top-performing members",
      ],
      image: await img({
        src: "/images/embs-s-society.webp",
        alt: "IEEE EMBS Cairo University members gathered together during a chapter meeting",
        objectPosition: "50% 42%",
      }),
    },
  ];

  // Shared event gallery photos for CUBES 2026
  const cubes2026Gallery = [
    {
      _key: "c26-auditorium",
      ...(await img({
        src: "/images/polaroid-events.jpg",
        alt: "Students seated across a packed Cairo University auditorium during CUBES 2026",
        caption: "Main stage sessions inside Cairo University Faculty of Engineering",
        objectPosition: "50% 45%",
      })),
    },
    {
      _key: "c26-stage",
      ...(await img({
        src: "/images/events-cubes-keynote.jpg",
        alt: "Speaker presenting biomedical engineering insights on stage during CUBES",
        caption: "Industry keynotes and biomedical engineering panels",
        objectPosition: "65% 45%",
      })),
    },
    {
      _key: "c26-prosthetics",
      ...(await img({
        src: "/images/embs-e-engineering.jpg",
        alt: "Undergraduate prosthetic hand prototype displayed on a lab bench",
        caption: "Biomedical engineering prototypes and partner booths",
        objectPosition: "50% 24%",
      })),
    },
    {
      _key: "c26-robotics",
      ...(await img({
        src: "/images/polaroid-activities.jpg",
        alt: "Student team testing a wired robotics platform on a workbench",
        caption: "Hands-on technical booths and student demonstrations",
        objectPosition: "50% 48%",
      })),
    },
    {
      _key: "c26-family",
      ...(await img({
        src: "/images/embs-s-society.webp",
        alt: "IEEE EMBS Cairo University organizers and members gathered together",
        caption: "IEEE EMBS CUSB organizing team closing out the summit",
        objectPosition: "50% 42%",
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
      title: "CUBES 2027",
      slug: slugField("cubes-2027"),
      status: "upcoming",
      startDate: "2027-09-19",
      format: "Flagship Summit",
      tagline:
        "The next edition of the Cairo University Biomedical Engineering Summit, uniting students, SBME faculty, clinicians, and medtech leaders.",
      summary:
        "Our annual flagship summit co-hosted with the Systems & Biomedical Engineering (SBME) Department, featuring industry keynotes, panel discussions, hands-on workshops, 1-on-1 CV reviews, and partner booths.",
      dateLabel: "Fall 2027",
      timeLabel: "Full-Day Summit (Cairo Time)",
      venue: "Faculty of Engineering, Cairo University, Giza",
      locationUrl:
        "https://maps.google.com/?q=Faculty+of+Engineering+Cairo+University",
      registrationUrl: "https://events.embs.ieeecusb.org/cubes-2027",
      platformEventSlug: "cubes-2027",
      coverImage: await img({
        src: "/images/events-cubes-keynote.jpg",
        alt: "Keynote speaker presenting biomedical waveforms on stage inside a university auditorium",
        objectPosition: "68% 45%",
      }),
      headerImage: await img({
        src: "/images/events-cubes-keynote.jpg",
        alt: "Keynote speaker presenting biomedical waveforms on stage inside a Cairo University auditorium",
        objectPosition: "68% 45%",
      }),
      logo: await img({
        src: "/images/cubes-logo.png",
        alt: "CUBES Summit logo",
      }),
      accentColor: "#ffc627",
      showEmbsLogoInHeader: true,
      headerLogos: [
        {
          _type: "eventHeaderLogo",
          _key: "cubes27-hdr-cubes",
          name: "CUBES",
          href: "#top",
          logo: await img({
            src: "/images/cubes-logo.png",
            alt: "CUBES",
          }),
        },
        {
          _type: "eventHeaderPartnerLogo",
          _key: "cubes27-hdr-sbme",
          partner: ref("partner-sbme"),
        },
      ],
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
              _type: "eventHighlight",
              _key: "keynotes-panels",
              title: "Industry keynotes & panels",
              description:
                "Candid conversations with medical imaging executives, R&D leads, startup founders, and SBME faculty.",
            },
            {
              _type: "eventHighlight",
              _key: "workshops-clinics",
              title: "Hands-on workshops & CV clinics",
              description:
                "Practical technical sessions paired with 1-on-1 CV and portfolio reviews led by industry engineers.",
            },
            {
              _type: "eventHighlight",
              _key: "partner-booths",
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
          sponsors: defaultSponsors.slice(0, 2),
        },
        {
          _type: "faqBlock",
          _key: "cubes27-faq",
          heading: "Frequently asked questions",
          items: [
            {
              _type: "faqItem",
              _key: "faq-27-who",
              question: "Who can attend CUBES 2027?",
              answer:
                "CUBES welcomes Cairo University students as well as biomedical, electrical, computer engineering, and healthcare students and graduates across Egypt.",
            },
            {
              _type: "faqItem",
              _key: "faq-27-updates",
              question: "When will the speaker lineup and registration open?",
              answer:
                "Speaker announcements, workshop tracks, and registration dates will be published here and across our official social channels ahead of the summit.",
            },
          ],
        },
      ],
    },
    {
      _id: "event-smartx",
      _type: "event",
      title: "SMARTX",
      slug: slugField("smartx"),
      status: "past",
      startDate: "2026-09-29",
      format: "Innovation Challenge",
      tagline:
        "A hands-on industry and healthcare innovation challenge hosted with ITIDA and EME Labs around one simple goal: build what matters.",
      summary:
        "Brought 20 selected teams across Industrial Solutions and Healthcare Solutions through technical and business mentorship to live Showcase Day pitches for 60,000 EGP in prizes.",
      dateLabel: "Sep 29, 2026",
      timeLabel: "Showcase Day (Cairo Time)",
      venue: "EME Innovation Labs, Creativa Giza",
      coverImage: await img({
        src: "/images/activities-electronics-bench.jpg",
        alt: "Biomedical and electronics prototyping bench with oscilloscope and circuit board",
        objectPosition: "50% 50%",
      }),
      headerImage: await img({
        src: "/images/activities-electronics-bench.jpg",
        alt: "Electronics engineering workbench with oscilloscope and hardware prototype",
        objectPosition: "50% 50%",
      }),
      logo: await img({
        src: "/ieee-embs-logo.png",
        alt: "IEEE EMBS Cairo University logo",
      }),
      accentColor: "#009ca6",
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
              _type: "eventHighlight",
              _key: "smartx-tracks",
              title: "Two applied tracks",
              description:
                "Teams tackled practical engineering briefs across Industrial Solutions and Healthcare Solutions.",
            },
            {
              _type: "eventHighlight",
              _key: "smartx-teams",
              title: "20 mentored teams",
              description:
                "Selected student teams, graduation projects, and early-stage builders received both technical and business guidance.",
            },
            {
              _type: "eventHighlight",
              _key: "smartx-prizes",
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
              _type: "agendaItem",
              _key: "sx-1",
              time: "Phase 1",
              title: "Team selection across Industrial & Healthcare tracks",
              location: "20 Selected Teams",
              description:
                "Applications screened for engineering feasibility and real-world impact across both challenge tracks.",
            },
            {
              _type: "agendaItem",
              _key: "sx-2",
              time: "Phase 2",
              title: "Technical & business mentorship sprints",
              location: "EME Innovation Labs",
              description:
                "Teams refined hardware/software architectures, validated clinical or industrial use cases, and prepared live demos.",
            },
            {
              _type: "agendaItem",
              _key: "sx-3",
              time: "Sep 29",
              title: "Showcase Day pitches, live demos & awards",
              location: "Creativa Giza",
              description:
                "Finalists pitched and demonstrated working prototypes to industry judges, awarding 60,000 EGP across 6 winning teams.",
            },
          ],
        },
      ],
    },
    {
      _id: "event-cubes-2026",
      _type: "event",
      title: "CUBES 2026",
      slug: slugField("cubes-2026"),
      status: "past",
      startDate: "2026-09-19",
      format: "Flagship Summit",
      tagline:
        "Cairo University Biomedical Engineering Summit—a full day of keynotes, panels, LLMs/Agents workshop, 1-on-1 CV reviews, and industry booths.",
      summary:
        "Co-organized by the SBME Department and IEEE EMBS CUSB, featuring 4 main-stage panels, career and startup talks, an LLMs/Agents workshop, 1-on-1 CV review clinics, and medtech partner booths.",
      dateLabel: "Sep 19, 2026",
      timeLabel: "9:00 AM - 4:40 PM (Cairo Time)",
      venue: "Faculty of Engineering, Cairo University, Giza",
      locationUrl:
        "https://maps.google.com/?q=Faculty+of+Engineering+Cairo+University",
      coverImage: await img({
        src: "/images/polaroid-events.jpg",
        alt: "Students seated across a packed Cairo University auditorium during CUBES 2026",
        objectPosition: "50% 45%",
      }),
      headerImage: await img({
        src: "/images/polaroid-events.jpg",
        alt: "Packed Cairo University auditorium during CUBES 2026 biomedical engineering summit",
        objectPosition: "50% 45%",
      }),
      logo: await img({
        src: "/images/cubes-logo.png",
        alt: "CUBES Summit logo",
      }),
      accentColor: "#ffc627",
      showEmbsLogoInHeader: true,
      headerLogos: [
        {
          _type: "eventHeaderLogo",
          _key: "cubes26-hdr-cubes",
          name: "CUBES",
          href: "#top",
          logo: await img({
            src: "/images/cubes-logo.png",
            alt: "CUBES",
          }),
        },
        {
          _type: "eventHeaderPartnerLogo",
          _key: "cubes26-hdr-sbme",
          partner: ref("partner-sbme"),
        },
      ],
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
              _type: "eventHighlight",
              _key: "c26-panels",
              title: "Four main-stage industry panels",
              description:
                "Deep dives on R&D labs, trustworthy medical AI, diagnostic imaging systems, and scaling biomedical innovation.",
            },
            {
              _type: "eventHighlight",
              _key: "c26-workshop",
              title: "LLMs/Agents workshop & CV clinics",
              description:
                "A two-hour practical AI agents workshop led by Eng. Mohamed Ibrahim alongside 1-on-1 CV review clinics.",
            },
            {
              _type: "eventHighlight",
              _key: "c26-sponsors",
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
          photos: cubes2026Gallery,
        },
        {
          _type: "agendaBlock",
          _key: "c26-agenda",
          heading: "Full program",
          subtitle: "Official CUBES 2026 schedule (Cairo local time).",
          items: [
            {
              _type: "agendaItem",
              _key: "c26-reg",
              time: "09:00 AM",
              duration: "60 min",
              title: "CUBES Registration",
              track: "Main Stage",
              location: "Faculty of Engineering Foyer",
            },
            {
              _type: "agendaItem",
              _key: "c26-open",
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
              _type: "agendaItem",
              _key: "c26-colors",
              time: "10:25 AM",
              duration: "25 min",
              title:
                "True Colors of Personalities and Their Impact on Biomedical Engineers' Career",
              track: "Main Stage",
              speaker: "Dr. Sherif Rashed",
              location: "Main Hall",
            },
            {
              _type: "agendaItem",
              _key: "c26-startup",
              time: "10:55 AM",
              duration: "25 min",
              title: "When and How to Build a Startup",
              track: "Main Stage",
              speaker: "Eng. Ramzy Mohamed",
              location: "Main Hall",
            },
            {
              _type: "agendaItem",
              _key: "c26-rd",
              time: "11:40 AM",
              duration: "45 min",
              title: "Panel — Inside the R&D Lab",
              track: "Main Stage",
              speaker:
                "Dr. Ahmed M. Ehab Mahmoud, Dr. Aliaa Rehan, Dr. Gina El-Feky & Dr. Thanaa Mohannad",
              location: "Main Hall",
            },
            {
              _type: "agendaItem",
              _key: "c26-stress",
              time: "12:30 PM",
              duration: "30 min",
              title: "We've Got This: Confidence & Stress",
              track: "Main Stage",
              speaker: "Ms. Salma Akl",
              location: "Main Hall",
            },
            {
              _type: "agendaItem",
              _key: "c26-balance",
              time: "01:00 PM",
              duration: "30 min",
              title: "Your Journey: Finding Your Balance",
              track: "Main Stage",
              speaker: "Dr. Samah El-Shafei Tantawy",
              location: "Main Hall",
            },
            {
              _type: "agendaItem",
              _key: "c26-llm",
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
              _type: "agendaItem",
              _key: "c26-ai",
              time: "02:10 PM",
              duration: "45 min",
              title: "Panel — How to Ensure AI Doesn't Go Wrong",
              track: "Main Stage",
              speaker:
                "Dr. Inas A. Yassine, Dr. Muhammad Rushdi, Dr. Mustafa Elattar & Dr. Sherif Rashed",
              location: "Main Hall",
            },
            {
              _type: "agendaItem",
              _key: "c26-imaging",
              time: "02:55 PM",
              duration: "45 min",
              title: "Panel — Reading Between the Pixels: Medical Imaging",
              track: "Main Stage",
              speaker:
                "Dr. AbdEl Monem El-Sharkawy, Eng. Amr El Ghorab, Dr. Mohamed Haroun & Dr. Tamer Basha",
              location: "Main Hall",
            },
            {
              _type: "agendaItem",
              _key: "c26-impact",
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
              _type: "agendaItem",
              _key: "c26-close",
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
              _type: "eventSpeaker",
              _key: "sp-ahmed-ehab",
              name: "Dr. Ahmed M. Ehab Mahmoud",
              title: "Professor & Chair, SBME Department",
              organization: "Cairo University",
            },
            {
              _type: "eventSpeaker",
              _key: "sp-eman-ayman",
              name: "Dr. Eman Ayman",
              title: "Assistant Professor & IEEE EMBS CUSB Advisor",
              organization: "SBME, Cairo University",
            },
            {
              _type: "eventSpeaker",
              _key: "sp-sherif-rashed",
              name: "Dr. Sherif Rashed",
              title: "C-Suite MedTech Leader",
              organization: "Medical Imaging & Image-Guided Therapy",
            },
            {
              _type: "eventSpeaker",
              _key: "sp-mohamed-haroun",
              name: "Dr. Mohamed Haroun",
              title: "General Manager, Africa",
              organization: "GE HealthCare",
            },
            {
              _type: "eventSpeaker",
              _key: "sp-amr-elghorab",
              name: "Eng. Amr El Ghorab",
              title: "Head of Service",
              organization: "Siemens Healthineers",
            },
            {
              _type: "eventSpeaker",
              _key: "sp-ramzy-mohamed",
              name: "Eng. Ramzy Mohamed",
              title: "Co-Founder & VP of Operations",
              organization: "i'SUPPLY",
            },
            {
              _type: "eventSpeaker",
              _key: "sp-mustafa-elattar",
              name: "Dr. Mustafa Elattar",
              title: "Faculty & CTO",
              organization: "Nile University / RAMYRO Inc.",
            },
            {
              _type: "eventSpeaker",
              _key: "sp-gina-elfeky",
              name: "Dr. Gina El-Feky",
              title: "Former President",
              organization:
                "Academy of Scientific Research & Technology (ASRT)",
            },
            {
              _type: "eventSpeaker",
              _key: "sp-thanaa-mohannad",
              name: "Dr. Thanaa Mohannad",
              title: "Co-Founder & CEO",
              organization: "DigiTAAM",
            },
            {
              _type: "eventSpeaker",
              _key: "sp-ahmed-kotb",
              name: "Eng. Ahmed Kotb",
              title: "IGT EMEA Leader",
              organization: "Philips",
            },
            {
              _type: "eventSpeaker",
              _key: "sp-ahmed-torki",
              name: "Dr. Ahmed Torki",
              title: "Vice Chairman & Co-Founder",
              organization: "EBMES",
            },
            {
              _type: "eventSpeaker",
              _key: "sp-mohamed-ibrahim",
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
          sponsors: defaultSponsors,
        },
      ],
    },
    {
      _id: "event-bioconnect",
      _type: "event",
      title: "BioConnect 2026",
      slug: slugField("bioconnect"),
      status: "past",
      startDate: "2026-04-24",
      format: "Inter-Chapter Meetup",
      tagline:
        "A cross-chapter meetup uniting IEEE EMBS officers and biomedical engineering student groups across Egypt.",
      summary:
        "Hosted by IEEE EMBS CUSB to bring together officers from IEEE EMBS chapters and biomedical engineering & bioinformatics student groups to share activities, swap lessons learned, and plan joint collaborations.",
      dateLabel: "Apr 24, 2026",
      timeLabel: "Officer Meetup (Cairo Time)",
      venue: "Cozy Hive Workspace, Cairo",
      coverImage: await img({
        src: "/images/about-campus-engineering.jpg",
        alt: "Biomedical engineering student leaders sharing chapter notes and plans",
        objectPosition: "50% 42%",
      }),
      headerImage: await img({
        src: "/images/about-campus-engineering.jpg",
        alt: "Biomedical engineering student officers collaborating and sharing notes",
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
              _type: "eventHighlight",
              _key: "bc-exchange",
              title: "Chapter experience exchange",
              description:
                "Officers compared workshop structures, recruitment strategies, and event formats across universities.",
            },
            {
              _type: "eventHighlight",
              _key: "bc-collab",
              title: "Cross-chapter collaboration",
              description:
                "Opened direct lines between biomedical engineering and bioinformatics student groups for shared speakers and joint initiatives.",
            },
          ],
        },
      ],
    },
    {
      _id: "event-ramadan-iftar",
      _type: "event",
      title: "Ramadan Iftar",
      slug: slugField("ramadan-iftar"),
      status: "past",
      startDate: "2026-03-10",
      format: "Community Gathering",
      tagline:
        "Iftar tastes better with your department—bringing SBME students, professors, and teaching assistants around one table.",
      summary:
        "Gathered students, professors, and teaching assistants from the Systems and Biomedical Engineering Department for Ramadan Iftar at the Faculty of Engineering, complete with group games and live Arabic calligraphy keepsakes.",
      dateLabel: "Mar 10, 2026",
      timeLabel: "Maghrib Gathering (Cairo Time)",
      venue: "Faculty of Engineering, Cairo University, Giza",
      locationUrl:
        "https://maps.google.com/?q=Faculty+of+Engineering+Cairo+University",
      coverImage: await img({
        src: "/images/embs-s-society.webp",
        alt: "IEEE EMBS Cairo University students and department members gathered together",
        objectPosition: "50% 42%",
      }),
      headerImage: await img({
        src: "/images/embs-s-society.webp",
        alt: "IEEE EMBS Cairo University students and chapter family gathered together",
        objectPosition: "50% 42%",
      }),
      logo: await img({
        src: "/ieee-embs-logo.png",
        alt: "IEEE EMBS Cairo University logo",
      }),
      accentColor: "#00629b",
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
              _type: "eventHighlight",
              _key: "iftar-dept",
              title: "Department-wide table",
              description:
                "Students across years broke fast side by side with SBME professors and teaching assistants.",
            },
            {
              _type: "eventHighlight",
              _key: "iftar-activities",
              title: "Games & Arabic calligraphy",
              description:
                "Group games and a live Arabic calligrapher writing personalized name keepsakes, supported by V7 and Friday Ice Cream.",
            },
          ],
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
        route: "/events/cubes-2026",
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
      ctaHref: "/events/cubes-2027",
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
      ctaHref: "/events/cubes-2027",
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
          alt: "Articulated bionic prosthetic hand under cobalt and teal studio light",
          objectPosition: "50% 32%",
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
          alt: "Surgeon working beneath an LED operating room lamp in purple and teal scrubs",
          objectPosition: "50% 38%",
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
          alt: "Biomedical researcher pipetting purple and blue biological samples into microcentrifuge tubes",
          objectPosition: "50% 52%",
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
      "Flagship summits, innovation challenges, inter-chapter meetups, and community gatherings hosted by IEEE EMBS Cairo University.",
    seoTitle: "Events",
    seoDescription:
      "Explore CUBES 2026, CUBES 2027, SMARTX, BioConnect 2026, and Ramadan Iftar hosted by IEEE EMBS Cairo University.",
    listHeading: "Chapter events",
    listSubtitle:
      "Open any event for the full program, speaker lineup, gallery, and recap details.",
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
      "How IEEE EMBS Cairo University members learn, compete, build, and grow together across workshops, competitions, hackathons, projects, hospital visits, and chapter meetings.",
    seoDescription:
      "Workshops, competitions like Youth Scope, hackathons, projects, hospital visits including 57357, and internal member meetings at IEEE EMBS Cairo University.",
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

  const onlyArg = process.argv.find((arg) => arg.startsWith("--only="));
  const onlySet = onlyArg
    ? new Set(
        onlyArg
          .slice("--only=".length)
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)
      )
    : null;

  const includeGroup = (name: string) => !onlySet || onlySet.has(name);

  // Order matters only visually in logs; createOrReplace accepts forward refs
  // within transactions, but seeding leaf collections first is cleanest.
  const allDocs: IdentifiedSanityDocumentStub[] = [
    ...(includeGroup("partners") ? groups.partners : []),
    ...(includeGroup("boardMembers") ? groups.boardMembers : []),
    ...(includeGroup("committees") ? groups.committees : []),
    ...(includeGroup("committeeTracks") ? groups.committeeTracks : []),
    ...(includeGroup("activities") ? groups.activities : []),
    ...(includeGroup("events") ? groups.events : []),
    ...groups.singletons.filter(
      (doc) => includeGroup("singletons") || includeGroup(doc._id)
    ),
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
