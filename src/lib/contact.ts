import { getSiteSettings, getSiteSettingsSync } from "@/lib/cms/site-settings";
import type { ContactPageData, SocialChannel } from "@/lib/cms/types";
import { sanityFetch } from "@/lib/sanity/client";
import { mapContactPage, type RawContactPage } from "@/lib/sanity/mappers";
import { CONTACT_PAGE_QUERY, SANITY_TAGS } from "@/lib/sanity/queries";

export type { ContactPageData, SocialChannel };

const site = getSiteSettingsSync();

const CONTACT_DATA: ContactPageData = {
  title: "Contact",
  subtitle:
    "Send a message to IEEE EMBS Cairo University for sponsorships, clinical speakers, academic partnerships, or chapter questions.",
  seoDescription:
    "Contact IEEE EMBS Cairo University Student Branch Chapter for partnerships, speakers, sponsorships, and official social channels.",
  banner: null,
  formHeading: "Send a message",
  formSubtitle:
    "Inquiries go directly to our chapter leadership and partnerships team.",
  directContactHeading: "Direct contact",
  directContactBody:
    "One point of contact for event sponsorships, clinical talks, hospital visits, and chapter questions.",
  socialsHeading: "Follow the chapter",
  primaryEmail: site.primaryEmail,
  campusLocation: "Faculty of Engineering, Cairo University",
  campusDetail:
    "Systems & Biomedical Engineering Department, Giza, Egypt (IEEE Egypt Section).",
  inquiryTopics: [
    "Partnership & Sponsorship",
    "Speaker or Clinical Talk",
    "Hospital Visit or Internship",
    "General Chapter Inquiry",
  ],
  socials: site.socials.filter((social) => social.showOnContact ?? true),
};

export async function getContactPageData(): Promise<ContactPageData> {
  const [raw, settings] = await Promise.all([
    sanityFetch<RawContactPage>({
      query: CONTACT_PAGE_QUERY,
      tags: [SANITY_TAGS.contactPage],
    }),
    getSiteSettings(),
  ]);
  return mapContactPage(raw, CONTACT_DATA, settings);
}
