import type { PageBannerConfig } from "@/components/layout/page-hero";
import { PORTAL_URL } from "@/lib/site";

export interface SocialChannel {
  id: string;
  platform: "LinkedIn" | "Instagram" | "YouTube" | "Linktree" | "Member Portal";
  handle: string;
  href: string;
}

export interface ContactPageData {
  title: string;
  subtitle: string;
  banner: PageBannerConfig | null;
  primaryEmail: string;
  campusLocation: string;
  campusDetail: string;
  inquiryTopics: readonly string[];
  socials: readonly SocialChannel[];
}

const CONTACT_DATA: ContactPageData = {
  title: "Contact",
  subtitle:
    "Send a message to IEEE EMBS Cairo University for sponsorships, clinical speakers, academic partnerships, or chapter questions.",
  banner: null,
  primaryEmail: "contact@embs.ieeecusb.org",
  campusLocation: "Faculty of Engineering, Cairo University",
  campusDetail:
    "Systems & Biomedical Engineering Department, Giza, Egypt (IEEE Egypt Section).",
  inquiryTopics: [
    "Partnership & Sponsorship",
    "Speaker or Clinical Talk",
    "Hospital Visit or Internship",
    "General Chapter Inquiry",
  ],
  socials: [
    {
      id: "linkedin",
      platform: "LinkedIn",
      handle: "IEEE EMBS Cairo University",
      href: "https://www.linkedin.com/company/ieee-engineering-in-medicine-and-biology-society-cairo-university-chapter",
    },
    {
      id: "instagram",
      platform: "Instagram",
      handle: "@ieee_embs_cusb",
      href: "https://www.instagram.com/ieee_embs_cusb",
    },
    {
      id: "youtube",
      platform: "YouTube",
      handle: "@ieee_embs_cusb",
      href: "https://www.youtube.com/@ieee_embs_cusb",
    },
    {
      id: "linktree",
      platform: "Linktree",
      handle: "linktr.ee/ieee_embs_cusb",
      href: "https://linktr.ee/ieee_embs_cusb",
    },
    {
      id: "portal",
      platform: "Member Portal",
      handle: "portal.embs.ieeecusb.org",
      href: PORTAL_URL,
    },
  ],
};

export async function getContactPageData(): Promise<ContactPageData> {
  return CONTACT_DATA;
}
