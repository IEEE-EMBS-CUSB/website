import { describe, expect, it, vi } from "vitest";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";

vi.mock("next/font/google", () => {
  const font = () => ({ variable: "mock-font" });
  return {
    Caveat: font,
    IBM_Plex_Mono: font,
    Open_Sans: font,
    Plus_Jakarta_Sans: font,
  };
});

vi.mock("@/components/layout/draft-mode-controls", () => ({
  DraftModeControls: () => null,
}));

describe("SEO metadata routes", () => {
  it("exposes the Google Search Console verification token in root metadata", async () => {
    const { generateMetadata } = await import("@/app/layout");
    const metadata = await generateMetadata();
    expect(metadata.verification).toMatchObject({
      google: "bT-ZJy1K63-hXrzsqFW3cv3T1N1FKxs2EHR2cmTZ90Y",
    });
  });

  it("generates robots.txt disallowing /api/ and pointing to sitemap.xml", () => {
    const result = robots();
    expect(result.sitemap).toBe("https://embs.ieeecusb.org/sitemap.xml");
    expect(result.rules).toMatchObject({
      userAgent: "*",
      allow: "/",
      disallow: "/api/",
    });
  });

  it("generates sitemap.xml with all core routes and event slugs", async () => {
    const entries = await sitemap();
    const urls = entries.map((entry) => entry.url);

    expect(urls).toContain("https://embs.ieeecusb.org");
    expect(urls).toContain("https://embs.ieeecusb.org/about");
    expect(urls).toContain("https://embs.ieeecusb.org/committees");
    expect(urls).toContain("https://embs.ieeecusb.org/events");
    expect(urls).toContain("https://embs.ieeecusb.org/activities");
    expect(urls).toContain("https://embs.ieeecusb.org/contact");
    expect(urls).toContain("https://embs.ieeecusb.org/join");
    expect(urls).toContain("https://embs.ieeecusb.org/events/cubes-2026");
    expect(urls).toContain("https://embs.ieeecusb.org/events/cubes-2027");
    expect(urls).toContain("https://embs.ieeecusb.org/events/smartx");
    expect(urls).toContain("https://embs.ieeecusb.org/events/bioconnect");
    expect(urls).toContain("https://embs.ieeecusb.org/events/ramadan-iftar");
  });
});
