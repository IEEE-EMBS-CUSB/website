import { describe, expect, it } from "vitest";
import {
  buildEventSectionNavigation,
  getReadableTextOnHex,
  isEventDetailPath,
} from "@/lib/event-nav";
import type { EventSectionBlock } from "@/lib/cms/types";

describe("isEventDetailPath", () => {
  it("matches single-segment event detail routes with or without trailing slash", () => {
    expect(isEventDetailPath("/events/cubes-2027")).toBe(true);
    expect(isEventDetailPath("/events/cubes-2027/")).toBe(true);
  });

  it("rejects index, nested, unrelated, and empty paths", () => {
    expect(isEventDetailPath("/")).toBe(false);
    expect(isEventDetailPath("/events")).toBe(false);
    expect(isEventDetailPath("/events/")).toBe(false);
    expect(isEventDetailPath("/about")).toBe(false);
    expect(isEventDetailPath("/events/a/b")).toBe(false);
    expect(isEventDetailPath(null)).toBe(false);
    expect(isEventDetailPath(undefined)).toBe(false);
  });
});

describe("getReadableTextOnHex", () => {
  it("returns navy for light/bright colors and white for dark colors", () => {
    expect(getReadableTextOnHex("#ffc627")).toBe("#002855");
    expect(getReadableTextOnHex("#009ca6")).toBe("#002855");
    expect(getReadableTextOnHex("#772583")).toBe("#ffffff");
    expect(getReadableTextOnHex("#00629b")).toBe("#ffffff");
  });

  it("falls back safely on invalid hex input", () => {
    const result = getReadableTextOnHex("not-a-hex");
    expect(["#002855", "#ffffff"]).toContain(result);
  });
});

describe("buildEventSectionNavigation", () => {
  const sampleSections: EventSectionBlock[] = [
    {
      _type: "overviewBlock",
      _key: "ov-1",
      paragraphs: ["Intro paragraph."],
    },
    {
      _type: "overviewBlock",
      _key: "ov-2",
      paragraphs: ["Second overview."],
      navLabel: "Details",
    },
    {
      _type: "galleryBlock",
      _key: "gal-empty",
      photos: [],
    },
    {
      _type: "galleryBlock",
      _key: "gal-1",
      photos: [
        { id: "p-1", src: "/images/polaroid-events.jpg", alt: "Hall" },
      ],
      showInNav: false,
    },
    {
      _type: "agendaBlock",
      _key: "ag-1",
      items: [{ id: "a-1", time: "10:00 AM", title: "Opening" }],
    },
    {
      _type: "sessionsBlock",
      _key: "ses-1",
    },
    {
      _type: "speakersBlock",
      _key: "sp-1",
      speakers: [
        {
          id: "s-1",
          name: "Dr. A",
          title: "Professor",
          organization: "Cairo University",
        },
      ],
    },
    {
      _type: "sponsorsBlock",
      _key: "spo-1",
      sponsors: [
        {
          id: "spn-1",
          name: "SBME",
          tier: "Academic Partner",
          logoSrc: "/images/sbme-logo-2.png",
          width: 140,
          height: 82,
        },
      ],
    },
    {
      _type: "faqBlock",
      _key: "faq-1",
      items: [{ id: "f-1", question: "Q?", answer: "A." }],
    },
    {
      _type: "ctaBlock",
      _key: "cta-hidden",
      banner: {
        enabled: true,
        heading: "CTA Default Hidden",
        body: "Body",
        primaryAction: { label: "Go", href: "/contact" },
      },
    },
    {
      _type: "ctaBlock",
      _key: "cta-shown",
      showInNav: true,
      navLabel: "Partner",
      banner: {
        enabled: true,
        heading: "CTA Shown",
        body: "Body",
        primaryAction: { label: "Go", href: "/contact" },
      },
    },
    {
      _type: "ctaBlock",
      _key: "cta-disabled",
      showInNav: true,
      banner: {
        enabled: false,
        heading: "Disabled CTA",
        body: "Body",
        primaryAction: { label: "Go", href: "/contact" },
      },
    },
  ];

  it("assigns unique anchor IDs, omits unrendered blocks, respects showInNav and navLabel", () => {
    const result = buildEventSectionNavigation({
      sections: sampleSections,
      firstOverviewKey: "ov-1",
      showDetailsRail: true,
      hasRenderableSessions: false,
    });

    expect(result.anchorIdsByKey).toEqual({
      "ov-1": "overview",
      "ov-2": "overview-2",
      "gal-1": "gallery",
      "ag-1": "agenda",
      "sp-1": "speakers",
      "spo-1": "sponsors",
      "faq-1": "faq",
      "cta-hidden": "action",
      "cta-shown": "action-2",
    });

    expect(result.anchorIdsByKey["gal-empty"]).toBeUndefined();
    expect(result.anchorIdsByKey["ses-1"]).toBeUndefined();
    expect(result.anchorIdsByKey["cta-disabled"]).toBeUndefined();

    expect(result.navItems).toEqual([
      { id: "overview", label: "Overview" },
      { id: "overview-2", label: "Details" },
      { id: "agenda", label: "Agenda" },
      { id: "speakers", label: "Speakers" },
      { id: "sponsors", label: "Sponsors" },
      { id: "faq", label: "FAQ" },
      { id: "action-2", label: "Partner" },
    ]);
  });

  it("includes sessions when hasRenderableSessions is true", () => {
    const result = buildEventSectionNavigation({
      sections: [{ _type: "sessionsBlock", _key: "ses-1" }],
      showDetailsRail: false,
      hasRenderableSessions: true,
    });

    expect(result.anchorIdsByKey).toEqual({ "ses-1": "sessions" });
    expect(result.navItems).toEqual([{ id: "sessions", label: "Sessions" }]);
  });
});
