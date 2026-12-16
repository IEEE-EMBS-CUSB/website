import type { SiteSettings } from "@/lib/cms/types";
import { sanityFetch } from "@/lib/sanity/client";
import { mapSiteSettings, type RawSiteSettings } from "@/lib/sanity/mappers";
import { SANITY_TAGS, SITE_SETTINGS_QUERY } from "@/lib/sanity/queries";
import {
  CHAPTER_PARTNER_LOGOS,
  DEFAULT_SITE_SETTINGS,
  getSiteSettingsSync,
  PORTAL_URL,
} from "./site-settings-defaults";

export { CHAPTER_PARTNER_LOGOS, getSiteSettingsSync, PORTAL_URL };

export async function getSiteSettings(): Promise<SiteSettings> {
  const raw = await sanityFetch<RawSiteSettings>({
    query: SITE_SETTINGS_QUERY,
    tags: [SANITY_TAGS.siteSettings],
  });
  return mapSiteSettings(raw, DEFAULT_SITE_SETTINGS);
}
