import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import EventsPage from "@/app/events/page";
import EventDetailPage from "@/app/events/[slug]/page";
import { EventsListView } from "@/components/events/events-list-view";
import * as eventsModule from "@/lib/events";
import { getEventsPageData } from "@/lib/events";
import { MOCK_PORTAL_EVENT_AVAILABILITY } from "@/lib/events-availability-api";

vi.mock("@/lib/events-availability-api", async (importOriginal) => {
  const actual =
    await importOriginal<typeof import("@/lib/events-availability-api")>();
  return {
    ...actual,
    fetchPortalEventAvailability: async (slug: string | null) =>
      slug ? (actual.MOCK_PORTAL_EVENT_AVAILABILITY[slug] ?? null) : null,
  };
});

void MOCK_PORTAL_EVENT_AVAILABILITY;

afterEach(cleanup);

describe("Events page", () => {
  it("shows a normal header without banner when no ongoing event exists and lists all 5 chapter events", async () => {
    render(await EventsPage());

    expect(
      screen.getByRole("heading", { level: 1, name: "Events" })
    ).toBeInTheDocument();
    expect(document.querySelector('[data-slot="page-banner"]')).toBeNull();

    const eventLinks = screen.getAllByRole("link", { name: /View event/i });
    expect(eventLinks).toHaveLength(5);
    expect(eventLinks.map((link) => link.getAttribute("href"))).toEqual([
      "/events/cubes-2027",
      "/events/smartx",
      "/events/cubes-2026",
      "/events/bioconnect",
      "/events/ramadan-iftar",
    ]);
  });

  it("reserves the top banner for an ongoing event when one is active", async () => {
    const data = await getEventsPageData();
    const ongoing = data.events[0]!;

    render(
      <EventsListView
        events={data.events}
        ongoingBanner={{
          title: ongoing.title,
          subtitle: ongoing.tagline,
          imageSrc: ongoing.coverImage.src,
          imageAlt: ongoing.coverImage.alt,
          ctaHref: `/events/${ongoing.slug}`,
          ctaLabel: "View ongoing event",
          scrimDirection: "left",
        }}
      />
    );

    expect(
      screen.getByRole("heading", { level: 1, name: /CUBES 2027/i })
    ).toBeInTheDocument();
    expect(document.querySelector('[data-slot="page-banner"]')).not.toBeNull();
  });

  it("filters events in the list view by status", async () => {
    const user = userEvent.setup();
    render(await EventsPage());

    const pastTab = screen.getByRole("tab", { name: /Past/i });
    await user.click(pastTab);
    expect(pastTab).toHaveAttribute("aria-selected", "true");
    expect(screen.getByText("CUBES 2026")).toBeInTheDocument();
    expect(screen.getByText("SMARTX")).toBeInTheDocument();
    expect(screen.getByText("BioConnect 2026")).toBeInTheDocument();
    expect(screen.getByText("Ramadan Iftar")).toBeInTheDocument();
    expect(screen.queryByText("CUBES 2027")).not.toBeInTheDocument();
  });

  it("renders uncropped poster frames for 4:5 Instagram cover images and wide frames for landscape images", async () => {
    const data = await getEventsPageData();
    const posterEvent = {
      ...data.events[0]!,
      id: "poster-evt",
      slug: "poster-evt",
      title: "Poster Event",
      coverImage: {
        ...data.events[0]!.coverImage,
        width: 819,
        height: 1024,
      },
    };
    const wideEvent = {
      ...data.events[1]!,
      id: "wide-evt",
      slug: "wide-evt",
      title: "Wide Event",
      coverImage: {
        ...data.events[1]!.coverImage,
        width: 1920,
        height: 1080,
      },
    };

    render(<EventsListView events={[posterEvent, wideEvent]} ongoingBanner={null} />);

    const mediaCards = Array.from(
      document.querySelectorAll('[data-slot="event-card-media"]')
    );
    expect(mediaCards.map((el) => el.getAttribute("data-layout"))).toEqual([
      "poster",
      "wide",
    ]);
    expect(mediaCards[0]).not.toHaveClass("bg-ieee-navy");
    expect(mediaCards[0]?.querySelectorAll("img")).toHaveLength(1);
  });
});

describe("Event detail template (/events/[slug])", () => {
  it("renders Back to events in the hero, a single Register CTA, and borderless logo in the details column on upcoming CUBES 2027", async () => {
    render(
      await EventDetailPage({ params: Promise.resolve({ slug: "cubes-2027" }) })
    );

    expect(
      screen.getByRole("heading", { level: 1, name: /CUBES 2027/i })
    ).toBeInTheDocument();

    // Full-width banner holds Back to events and has NO white logo box inside it
    const banner = document.querySelector('[data-slot="event-banner"]');
    expect(banner).toBeInTheDocument();
    expect(banner?.querySelector("img[alt*='logo']")).toBeNull();
    const backLink = screen.getByRole("link", { name: /Back to events/i });
    expect(banner).toContainElement(backLink);

    // Event logo sits cleanly in the white event details column
    const detailsRail = document.querySelector(
      '[data-slot="event-details-rail"]'
    );
    expect(detailsRail).toBeInTheDocument();
    const logoImg = screen.getByAltText(/CUBES 2027 logo/i);
    expect(detailsRail).toContainElement(logoImg);

    // Event header renders IEEE EMBS logo + co-host logos + dynamic section anchor links
    const eventHeader = document.querySelector('[data-slot="event-header"]');
    expect(eventHeader).toBeInTheDocument();
    expect(
      eventHeader?.querySelector('img[alt*="EMBS"]')
    ).toBeInTheDocument();
    expect(eventHeader?.querySelector('img[alt="CUBES"]')).toBeInTheDocument();
    expect(
      eventHeader?.querySelector('img[alt*="Biomedical"]')
    ).toBeInTheDocument();

    for (const [label, hash] of [
      ["Overview", "#overview"],
      ["Sessions", "#sessions"],
      ["Sponsors", "#sponsors"],
      ["FAQ", "#faq"],
    ] as const) {
      const link = eventHeader?.querySelector(`a[href="${hash}"]`);
      expect(link, label).toBeInTheDocument();
      expect(document.getElementById(hash.slice(1))).toBeInTheDocument();
    }

    // One Register CTA inside the hero banner and one inside the event header
    const bannerRegisterLinks = Array.from(
      banner?.querySelectorAll("a") ?? []
    ).filter((a) => /^Register$/i.test(a.textContent?.trim() ?? ""));
    expect(bannerRegisterLinks).toHaveLength(1);
    expect(bannerRegisterLinks[0]).toHaveAttribute(
      "href",
      "https://events.embs.ieeecusb.org/cubes-2027/register"
    );
    expect(bannerRegisterLinks[0]).toHaveAttribute("target", "_blank");

    const headerRegisterLinks = Array.from(
      eventHeader?.querySelectorAll("a") ?? []
    ).filter((a) => /^Register$/i.test(a.textContent?.trim() ?? ""));
    expect(headerRegisterLinks).toHaveLength(1);
    expect(headerRegisterLinks[0]).toHaveAttribute(
      "href",
      "https://events.embs.ieeecusb.org/cubes-2027/register"
    );
    expect(headerRegisterLinks[0]).toHaveAttribute("target", "_blank");

    expect(
      screen.getByRole("heading", { level: 2, name: /About this event/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 2, name: /Academic Partners/i })
    ).toBeInTheDocument();
  });

  it("places Event recap above the photo gallery and renders full CUBES 2026 program with track tabs and speakers", async () => {
    const user = userEvent.setup();
    render(
      await EventDetailPage({
        params: Promise.resolve({ slug: "cubes-2026" }),
      })
    );

    expect(
      screen.getByRole("heading", { level: 1, name: /^CUBES 2026$/i })
    ).toBeInTheDocument();

    // Registration toggled off in Sanity
    expect(
      screen.queryByRole("link", { name: /^Register$/i })
    ).not.toBeInTheDocument();

    // Event header lists rendered sections with matching anchor IDs and balances with All events
    const eventHeader = document.querySelector('[data-slot="event-header"]');
    expect(eventHeader).toBeInTheDocument();
    expect(eventHeader?.querySelector('a[href="/events"]')).toBeInTheDocument();
    for (const hash of [
      "#overview",
      "#gallery",
      "#agenda",
      "#speakers",
      "#sponsors",
    ]) {
      expect(eventHeader?.querySelector(`a[href="${hash}"]`)).toBeInTheDocument();
      expect(document.getElementById(hash.slice(1))).toBeInTheDocument();
    }

    // Event recap sits above Event gallery in document order
    const recapHeading = screen.getByRole("heading", {
      level: 2,
      name: /Event recap/i,
    });
    const galleryHeading = screen.getByRole("heading", {
      level: 2,
      name: /Event gallery/i,
    });
    expect(
      Boolean(
        recapHeading.compareDocumentPosition(galleryHeading) &
          Node.DOCUMENT_POSITION_FOLLOWING
      )
    ).toBe(true);

    // Contained event gallery renders and opens a lightbox on click
    const galleryEl = document.querySelector('[data-slot="event-gallery"]');
    expect(galleryEl).toBeInTheDocument();
    expect(
      galleryEl?.querySelector('[data-slot="event-gallery-grid"]')
    ).toBeInTheDocument();

    const photoButtons = screen.getAllByRole("button", {
      name: /Open photo:/i,
    });
    expect(photoButtons.length).toBeGreaterThanOrEqual(4);

    await user.click(photoButtons[0]);
    expect(screen.getByRole("dialog")).toBeInTheDocument();

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    // Rich structured program with track tabs
    expect(
      screen.getByRole("heading", { level: 2, name: /Full program/i })
    ).toBeInTheDocument();
    const workshopsTab = screen.getByRole("tab", { name: /Workshops/i });
    await user.click(workshopsTab);
    expect(workshopsTab).toHaveAttribute("aria-selected", "true");

    // Featured speakers and sponsors
    expect(
      screen.getByRole("heading", { level: 2, name: /Featured speakers/i })
    ).toBeInTheDocument();
    expect(screen.getByText(/Dr\. Ahmed M\. Ehab Mahmoud/i)).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 2, name: /Partners & Sponsors/i })
    ).toBeInTheDocument();
  });

  it("omits sections toggled off in Sanity", async () => {
    render(
      await EventDetailPage({
        params: Promise.resolve({ slug: "ramadan-iftar" }),
      })
    );

    expect(
      screen.getByRole("heading", { level: 1, name: /Ramadan Iftar/i })
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { level: 2, name: /Event gallery/i })
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { level: 2, name: /Featured speakers/i })
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { level: 2, name: /Sponsors & Partners/i })
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("heading", {
        level: 2,
        name: /Frequently asked questions/i,
      })
    ).not.toBeInTheDocument();
  });

  it("404s for an event slug not published in Sanity even if it might exist on the platform", async () => {
    await expect(
      EventDetailPage({
        params: Promise.resolve({ slug: "unlisted-platform-only-event" }),
      })
    ).rejects.toThrow("NEXT_NOT_FOUND");
  });

  it("renders direct Register links and Open status for an external registrationUrl", async () => {
    const baseEvent = await eventsModule.getEventBySlug("smartx");
    const spy = vi
      .spyOn(eventsModule, "getEventBySlug")
      .mockResolvedValueOnce({
        ...baseEvent!,
        showRegistration: true,
        registrationUrl: "https://forms.gle/smartx-demo",
        platformEventSlug: null,
      });

    try {
      render(
        await EventDetailPage({
          params: Promise.resolve({ slug: "smartx" }),
        })
      );

      const banner = document.querySelector('[data-slot="event-banner"]');
      const eventHeader = document.querySelector('[data-slot="event-header"]');
      const detailsRail = document.querySelector(
        '[data-slot="event-details-rail"]'
      );

      const bannerRegisterLinks = Array.from(
        banner?.querySelectorAll("a") ?? []
      ).filter((a) => /^Register$/i.test(a.textContent?.trim() ?? ""));
      expect(bannerRegisterLinks).toHaveLength(1);
      expect(bannerRegisterLinks[0]).toHaveAttribute(
        "href",
        "https://forms.gle/smartx-demo"
      );

      const headerRegisterLinks = Array.from(
        eventHeader?.querySelectorAll("a") ?? []
      ).filter((a) => /^Register$/i.test(a.textContent?.trim() ?? ""));
      expect(headerRegisterLinks).toHaveLength(1);
      expect(headerRegisterLinks[0]).toHaveAttribute(
        "href",
        "https://forms.gle/smartx-demo"
      );

      expect(detailsRail).toHaveTextContent(/Open/);
    } finally {
      spy.mockRestore();
    }
  });

  it("renders a split uncropped poster hero when header image has 4:5 Instagram dimensions", async () => {
    const baseEvent = await eventsModule.getEventBySlug("smartx");
    const spy = vi
      .spyOn(eventsModule, "getEventBySlug")
      .mockResolvedValueOnce({
        ...baseEvent!,
        branding: {
          ...baseEvent!.branding,
          headerImageWidth: 819,
          headerImageHeight: 1024,
          heroLayout: "auto",
        },
      });

    try {
      render(
        await EventDetailPage({
          params: Promise.resolve({ slug: "smartx" }),
        })
      );

      const banner = document.querySelector('[data-slot="event-banner"]');
      expect(banner).toHaveAttribute("data-layout", "poster");
      expect(
        document.querySelector('[data-slot="event-hero-poster"]')
      ).toBeInTheDocument();
    } finally {
      spy.mockRestore();
    }
  });
});
