export const PORTAL_URL = "https://portal.embs.ieeecusb.org";

export const NAV_LINKS = [
  { href: "/about", label: "About" },
  { href: "/committees", label: "Committees" },
  { href: "/events", label: "Events" },
  { href: "/activities", label: "Activities" },
  { href: "/leaderboards", label: "Leaderboards" },
] as const;

export const FOOTER_CHAPTER_LINKS = [
  { href: "/about", label: "About Us" },
  { href: "/committees", label: "Committees" },
  { href: "/events", label: "Events & CUBES" },
  { href: "/activities", label: "Activities" },
  { href: "/leaderboards", label: "Leaderboards" },
] as const;

export const FOOTER_IEEE_LINKS = [
  { href: PORTAL_URL, label: "Member & HR Portal" },
  { href: "https://www.embs.org", label: "IEEE EMBS Global" },
  { href: "https://www.ieee.org", label: "IEEE.org" },
  {
    href: "https://www.ieee.org/security-privacy.html",
    label: "IEEE Privacy Policy",
  },
  {
    href: "https://www.ieee.org/about/corporate/governance/p9-26.html",
    label: "Non-Discrimination Policy",
  },
] as const;

export const JOIN_ACTIONS = [
  { href: "/join", label: "Apply for Season 26/27", primary: true },
  { href: "/committees", label: "Explore 12 Committees", primary: false },
] as const;

export interface StubRouteMeta {
  title: string;
  eyebrow: string;
  description: string;
}

export const STUB_ROUTES: Record<string, StubRouteMeta> = {
  "/about": {
    title: "About IEEE EMBS CUSB",
    eyebrow: "Chapter",
    description:
      "Learn about the IEEE Engineering in Medicine and Biology Society Cairo University Student Branch Chapter, our story, and the team behind Season 26/27.",
  },
  "/committees": {
    title: "Committees",
    eyebrow: "Technical & Operational",
    description:
      "Explore all 12 technical and operational committees spanning biomedical AI, embedded prosthetics, signal processing, clinical engineering, and chapter operations.",
  },
  "/events": {
    title: "Events & CUBES",
    eyebrow: "Chapter Events",
    description:
      "Flagship biomedical engineering summits, clinical seminars, and technical talks hosted at Cairo University Faculty of Engineering.",
  },
  "/events/cubes": {
    title: "CUBES Summit",
    eyebrow: "Flagship Event · S26",
    description:
      "Cairo University Biomedical Engineering Summit bringing together students, clinicians, researchers, and medical technology leaders.",
  },
  "/activities": {
    title: "Activities",
    eyebrow: "Hands-On Labs",
    description:
      "Workshops, reading circles, lab sprints, and graduation-level biomedical prototypes built across the season.",
  },
  "/activities/robotics-workshop": {
    title: "Robotics Lab",
    eyebrow: "Workshop · S25",
    description:
      "Hands-on biomedical robotics, embedded sensing, and prosthetic actuation workshop led by chapter engineers.",
  },
  "/leaderboards": {
    title: "Leaderboards",
    eyebrow: "Member Recognition",
    description:
      "Published monthly chapter and committee rankings. Live member scores and history are hosted on the IEEE EMBS CUSB Member Portal.",
  },
  "/join": {
    title: "Apply for Season 26/27",
    eyebrow: "Recruitment",
    description:
      "Join Cairo University's IEEE EMBS chapter to build biomedical systems, contribute to research, and work alongside 12 specialized committees.",
  },
};
