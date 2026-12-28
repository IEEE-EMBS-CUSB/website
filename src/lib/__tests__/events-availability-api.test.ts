import { afterEach, describe, expect, it, vi } from "vitest";
import {
  fetchPortalEventAvailability,
  MOCK_PORTAL_EVENT_AVAILABILITY,
  parseEventRegistrationUrl,
  resolveEventRegistration,
} from "@/lib/events-availability-api";
import { EVENTS_PORTAL_URL, PORTAL_URL } from "@/lib/site";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("parseEventRegistrationUrl & resolveEventRegistration", () => {
  it.each([
    "https://events.embs.ieeecusb.org/cubes-2027",
    "https://events.embs.ieeecusb.org/cubes-2027/register",
    "https://events.embs.ieeecusb.org/e/cubes-2027",
    "https://events.embs.ieeecusb.org/e/cubes-2027/register",
    "https://events.embs.ieeecusb.org/api/public/events/cubes-2027/availability",
    "https://portal.embs.ieeecusb.org/e/cubes-2027",
    "https://portal.embs.ieeecusb.org/e/cubes-2027/register",
    "https://portal.embs.ieeecusb.org/events/cubes-2027",
    "https://portal.embs.ieeecusb.org/api/public/events/cubes-2027/availability",
  ])("extracts portal event slug from %s", (url) => {
    expect(parseEventRegistrationUrl(url)).toEqual({
      isPortalEvent: true,
      slug: "cubes-2027",
      directUrl: url,
    });
  });

  it("treats external http(s) URLs as direct registration links", () => {
    expect(parseEventRegistrationUrl("https://forms.gle/abc123")).toEqual({
      isPortalEvent: false,
      slug: null,
      directUrl: "https://forms.gle/abc123",
    });
  });

  it("rejects empty and non-http(s) URLs", () => {
    expect(parseEventRegistrationUrl("")).toBeNull();
    expect(parseEventRegistrationUrl("   ")).toBeNull();
    expect(parseEventRegistrationUrl(null)).toBeNull();
    expect(parseEventRegistrationUrl("javascript:alert(1)")).toBeNull();
  });

  it("falls back to legacy platformEventSlug when registrationUrl is absent", () => {
    expect(
      resolveEventRegistration({
        registrationUrl: null,
        platformEventSlug: "cubes-2027",
      })
    ).toEqual({
      isPortalEvent: true,
      slug: "cubes-2027",
      directUrl: `${EVENTS_PORTAL_URL}/cubes-2027/register`,
    });
  });
});

describe("events-availability-api", () => {
  it("returns mock portal availability matching EMBS-PLATFORM's schema when portal returns 404 for a mock slug", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ error: "Event not found." }), {
        status: 404,
      })
    );

    const result = await fetchPortalEventAvailability("cubes-2027");
    expect(result).not.toBeNull();
    expect(result?.slug).toBe("cubes-2027");
    expect(result?.registerUrl).toBe(
      `${EVENTS_PORTAL_URL}/cubes-2027/register`
    );
    expect(result?.remainingRegistrations).toBe(
      MOCK_PORTAL_EVENT_AVAILABILITY["cubes-2027"].remainingRegistrations
    );
  });

  it("returns live portal availability directly when the platform endpoint responds 200", async () => {
    const livePayload = {
      slug: "cubes-live",
      title: "CUBES Live",
      description: null,
      startsAt: "2027-03-14T08:00:00.000Z",
      endsAt: null,
      registrationDeadline: null,
      isRegistrationOpen: true,
      registrationClosedReason: null,
      isBookingOpen: true,
      hasSessions: false,
      requiresNationalId: true,
      requiresUniversity: true,
      requiresFaculty: true,
      requiresMajor: true,
      maxRegistrations: 300,
      registeredCount: 120,
      remainingRegistrations: 180,
      registerUrl: `${EVENTS_PORTAL_URL}/cubes-live/register`,
      sessions: [],
    };

    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify(livePayload), { status: 200 })
    );

    const result = await fetchPortalEventAvailability("cubes-live");
    expect(fetchMock).toHaveBeenCalledWith(
      `${PORTAL_URL}/api/public/events/cubes-live/availability`,
      expect.objectContaining({ next: { revalidate: 15 } })
    );
    expect(result?.remainingRegistrations).toBe(180);
  });

  it("returns null for an unknown slug with no mock entry", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ error: "Event not found." }), {
        status: 404,
      })
    );

    const result = await fetchPortalEventAvailability("totally-unknown");
    expect(result).toBeNull();
  });
});
