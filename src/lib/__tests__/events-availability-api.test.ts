import { afterEach, describe, expect, it, vi } from "vitest";
import {
  fetchPortalEventAvailability,
  MOCK_PORTAL_EVENT_AVAILABILITY,
} from "@/lib/events-availability-api";
import { PORTAL_URL } from "@/lib/site";

afterEach(() => {
  vi.restoreAllMocks();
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
    expect(result?.registerUrl).toBe(`${PORTAL_URL}/e/cubes-2027/register`);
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
      registerUrl: `${PORTAL_URL}/e/cubes-live/register`,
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
