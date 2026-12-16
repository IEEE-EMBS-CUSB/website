import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import EventsPage from "@/app/events/page";
import EventDetailPage from "@/app/events/[slug]/page";
import { EventsListView } from "@/components/events/events-list-view";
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
  it("reserves the top banner for an ongoing event and renders event list links to /events/[slug]", async () => {
    render(await EventsPage());

    expect(
      screen.getByRole("heading", { level: 1, name: /CUBES Summit 2027/i })
    ).toBeInTheDocument();

    const eventLinks = screen.getAllByRole("link", { name: /View event/i });
    expect(eventLinks.length).toBeGreaterThanOrEqual(4);
    expect(eventLinks[0]).toHaveAttribute("href", "/events/cubes");
  });

  it("shows a normal header without banner when no ongoing event exists", async () => {
    const data = await getEventsPageData();
    const nonOngoing = data.events.map((event) => ({
      ...event,
      status: event.status === "ongoing" ? ("upcoming" as const) : event.status,
    }));

    render(<EventsListView events={nonOngoing} ongoingBanner={null} />);

    expect(
      screen.getByRole("heading", { level: 1, name: "Events" })
    ).toBeInTheDocument();
    expect(document.querySelector('[data-slot="page-banner"]')).toBeNull();
  });

  it("filters events in the list view by status", async () => {
    const user = userEvent.setup();
    render(await EventsPage());

    const pastTab = screen.getByRole("tab", { name: /Past/i });
    await user.click(pastTab);
    expect(pastTab).toHaveAttribute("aria-selected", "true");
    expect(
      screen.getByText(/Season 26\/27 Opening Ceremony/i)
    ).toBeInTheDocument();
  });
});

describe("Event detail template (/events/[slug])", () => {
  it("renders Back to events in the hero, a single Register CTA, borderless logo in the details column, and overview above the edge-to-edge gallery", async () => {
    const user = userEvent.setup();
    render(
      await EventDetailPage({ params: Promise.resolve({ slug: "cubes" }) })
    );

    expect(
      screen.getByRole("heading", { level: 1, name: /CUBES Summit 2027/i })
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
    const logoImg = screen.getByAltText(/CUBES Summit 2027 logo/i);
    expect(detailsRail).toContainElement(logoImg);

    // Single crisp Register CTA (no duplicate button wall)
    const registerLinks = screen.getAllByRole("link", { name: /^Register$/i });
    expect(registerLinks).toHaveLength(1);
    expect(registerLinks[0]).toHaveAttribute(
      "href",
      expect.stringContaining("/e/cubes-2027/register")
    );
    expect(registerLinks[0]).toHaveAttribute("target", "_blank");

    // Overview appears above the contained event gallery
    const overviewHeading = screen.getByRole("heading", {
      level: 2,
      name: /About this event/i,
    });
    const galleryEl = document.querySelector('[data-slot="event-gallery"]');
    expect(galleryEl).toBeInTheDocument();
    expect(
      galleryEl?.querySelector('[data-slot="event-gallery-grid"]')
    ).toBeInTheDocument();
    expect(
      Boolean(
        overviewHeading.compareDocumentPosition(galleryEl as Node) &
          Node.DOCUMENT_POSITION_FOLLOWING
      )
    ).toBe(true);

    // Rich structured agenda with track tabs
    expect(
      screen.getByRole("heading", { level: 2, name: /Agenda/i })
    ).toBeInTheDocument();
    const labTrackTab = screen.getByRole("tab", { name: /Lab Floor/i });
    await user.click(labTrackTab);
    expect(labTrackTab).toHaveAttribute("aria-selected", "true");

    // Sponsors section
    expect(
      screen.getByRole("heading", { level: 2, name: /Sponsors & Partners/i })
    ).toBeInTheDocument();
  });

  it("places Event recap above the full-width edge-to-edge photo gallery when registration is toggled off", async () => {
    const user = userEvent.setup();
    render(
      await EventDetailPage({
        params: Promise.resolve({ slug: "cubes-2026" }),
      })
    );

    expect(
      screen.getByRole("heading", { level: 1, name: /CUBES Summit 2026 Archive/i })
    ).toBeInTheDocument();

    // Registration toggled off in Sanity
    expect(
      screen.queryByRole("link", { name: /^Register$/i })
    ).not.toBeInTheDocument();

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
    expect(
      document.querySelector('[data-slot="event-gallery"]')
    ).toBeInTheDocument();

    const photoButtons = screen.getAllByRole("button", {
      name: /Open photo:/i,
    });
    expect(photoButtons.length).toBeGreaterThanOrEqual(4);

    await user.click(photoButtons[0]);
    expect(screen.getByRole("dialog")).toBeInTheDocument();

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    // Sponsors & preserved agenda still present
    expect(
      screen.getByRole("heading", { level: 2, name: /Sponsors & Partners/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 2, name: /Agenda/i })
    ).toBeInTheDocument();
  });

  it("omits sections toggled off in Sanity", async () => {
    render(
      await EventDetailPage({
        params: Promise.resolve({ slug: "prototype-demo-day" }),
      })
    );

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
});
