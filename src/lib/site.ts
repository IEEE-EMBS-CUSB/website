export const PORTAL_URL = "https://portal.embs.ieeecusb.org";

export const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/committees", label: "Committees" },
  { href: "/events", label: "Events" },
  { href: "/activities", label: "Activities" },
  { href: "/leaderboards", label: "Leaderboards" },
  { href: "/contact", label: "Contact" },
] as const;

export const FOOTER_CHAPTER_LINKS = [
  { href: "/about", label: "About Us" },
  { href: "/committees", label: "Committees" },
  { href: "/events", label: "Events & CUBES" },
  { href: "/activities", label: "Activities" },
  { href: "/leaderboards", label: "Leaderboards" },
  { href: "/contact", label: "Contact Us" },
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
  "/activities/robotics-workshop": {
    title: "Robotics Lab",
    eyebrow: "Workshop · S25",
    description:
      "Hands-on biomedical robotics, embedded sensing, and prosthetic actuation workshop led by chapter engineers.",
  },
  "/join": {
    title: "Apply for Season 26/27",
    eyebrow: "Recruitment",
    description:
      "Join Cairo University's IEEE EMBS chapter to build biomedical systems, contribute to research, and work alongside 12 specialized committees.",
  },
};
