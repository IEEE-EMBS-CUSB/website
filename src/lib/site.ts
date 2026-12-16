import {
  PORTAL_URL,
  getSiteSettings,
  getSiteSettingsSync,
} from "@/lib/cms/site-settings";

const defaultSettings = getSiteSettingsSync();

export { PORTAL_URL, getSiteSettings, getSiteSettingsSync };

export const NAV_LINKS = defaultSettings.navLinks;
export const FOOTER_CHAPTER_LINKS = defaultSettings.footerChapterLinks;
export const FOOTER_IEEE_LINKS = defaultSettings.footerExternalLinks;

export const JOIN_ACTIONS = [
  { href: "/join", label: defaultSettings.recruitment.ctaLabel, primary: true },
  { href: "/committees", label: "Explore committees", primary: false },
] as const;
