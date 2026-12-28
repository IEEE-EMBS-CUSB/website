import { EVENTS_PORTAL_URL, PORTAL_URL } from "@/lib/site";

export interface ParsedEventRegistration {
  isPortalEvent: boolean;
  slug: string | null;
  directUrl: string | null;
}

const KNOWN_PORTAL_EVENT_HOSTS = new Set([
  "events.embs.ieeecusb.org",
  "portal.embs.ieeecusb.org",
]);

export interface PortalEventSessionSlot {
  start: string;
  label: string;
  capacity: number;
  booked: number;
  remaining: number;
}

export interface PortalEventSession {
  id: string;
  name: string;
  category: string;
  date: string | null;
  durationMinutes: number;
  description: string | null;
  slotDurationMinutes: number;
  parallelCapacity: number;
  bookingLimit: number;
  bookedCount: number;
  remainingSlots: number;
  isFull: boolean;
  bookingUrl: string;
  slots: PortalEventSessionSlot[];
}

/**
 * Mirrors EMBS-PLATFORM `GET /api/public/events/[slug]/availability`.
 */
export interface PortalEventAvailability {
  slug: string;
  title: string;
  description: string | null;
  startsAt: string | null;
  endsAt: string | null;
  registrationDeadline: string | null;
  isRegistrationOpen: boolean;
  registrationClosedReason?: string | null;
  isBookingOpen: boolean;
  hasSessions: boolean;
  requiresNationalId: boolean;
  requiresUniversity: boolean;
  requiresFaculty: boolean;
  requiresMajor: boolean;
  maxRegistrations: number | null;
  registeredCount: number;
  remainingRegistrations: number | null;
  registerUrl: string;
  sessions: PortalEventSession[];
}

function getPortalApiBaseUrl(): string {
  const configured =
    process.env.PORTAL_API_URL ?? process.env.NEXT_PUBLIC_PORTAL_API_URL;
  return (configured?.trim() || PORTAL_URL).replace(/\/+$/, "");
}

function getKnownPortalHosts(): Set<string> {
  const hosts = new Set(KNOWN_PORTAL_EVENT_HOSTS);
  try {
    hosts.add(new URL(getPortalApiBaseUrl()).hostname.toLowerCase());
  } catch {
    // Ignore invalid env URL override when matching hosts
  }
  return hosts;
}

function safeDecodeSegment(segment: string): string {
  try {
    return decodeURIComponent(segment).trim();
  } catch {
    return segment.trim();
  }
}

export function parseEventRegistrationUrl(
  rawUrl: string | null | undefined
): ParsedEventRegistration | null {
  const trimmed = rawUrl?.trim();
  if (!trimmed) return null;

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    return null;
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return null;
  }

  const hostname = parsed.hostname.toLowerCase();
  const knownHosts = getKnownPortalHosts();

  if (!knownHosts.has(hostname)) {
    return {
      isPortalEvent: false,
      slug: null,
      directUrl: trimmed,
    };
  }

  const segments = parsed.pathname
    .split("/")
    .map(safeDecodeSegment)
    .filter(Boolean);

  let slug: string | null = null;
  if (
    segments.length >= 4 &&
    segments[0] === "api" &&
    segments[1] === "public" &&
    segments[2] === "events"
  ) {
    slug = segments[3] || null;
  } else if (
    segments.length >= 2 &&
    (segments[0] === "e" || segments[0] === "events")
  ) {
    slug = segments[1] || null;
  } else if (
    hostname === "events.embs.ieeecusb.org" &&
    segments.length >= 1 &&
    segments[0] !== "api"
  ) {
    slug = segments[0] || null;
  }

  return {
    isPortalEvent: true,
    slug,
    directUrl: trimmed,
  };
}

export function resolveEventRegistration(input: {
  registrationUrl?: string | null;
  platformEventSlug?: string | null;
}): ParsedEventRegistration | null {
  if (input.registrationUrl?.trim()) {
    return parseEventRegistrationUrl(input.registrationUrl);
  }

  const legacySlug = input.platformEventSlug?.trim();
  if (legacySlug) {
    return {
      isPortalEvent: true,
      slug: legacySlug,
      directUrl: `${EVENTS_PORTAL_URL}/${encodeURIComponent(legacySlug)}/register`,
    };
  }

  return null;
}

/**
 * Local mock responses mirroring EMBS-PLATFORM's public events availability API.
 * Used as fallback when a Sanity event points to a mock platform slug not yet
 * published on the live portal.
 */
export const MOCK_PORTAL_EVENT_AVAILABILITY: Record<
  string,
  PortalEventAvailability
> = {
  "cubes-2027": {
    slug: "cubes-2027",
    title: "CUBES Summit 2027",
    description:
      "Cairo University Biomedical Engineering Summit bringing students, clinicians, and medtech engineers onto one stage.",
    startsAt: "2027-03-14T08:00:00.000Z",
    endsAt: "2027-03-14T16:30:00.000Z",
    registrationDeadline: "2027-03-10T21:59:00.000Z",
    isRegistrationOpen: true,
    registrationClosedReason: null,
    isBookingOpen: true,
    hasSessions: true,
    requiresNationalId: true,
    requiresUniversity: true,
    requiresFaculty: true,
    requiresMajor: true,
    maxRegistrations: 400,
    registeredCount: 246,
    remainingRegistrations: 154,
    registerUrl: `${EVENTS_PORTAL_URL}/cubes-2027/register`,
    sessions: [
      {
        id: "sess-cv-clinic",
        name: "Biomedical CV & Portfolio Clinic",
        category: "Career",
        date: "2027-03-14T10:30:00.000Z",
        durationMinutes: 90,
        description:
          "One-on-one CV reviews with clinical engineering and medtech R&D leads.",
        slotDurationMinutes: 15,
        parallelCapacity: 3,
        bookingLimit: 18,
        bookedCount: 11,
        remainingSlots: 7,
        isFull: false,
        bookingUrl: `${EVENTS_PORTAL_URL}/cubes-2027/sessions/sess-cv-clinic`,
        slots: [
          {
            start: "2027-03-14T10:30:00.000Z",
            label: "12:30 PM",
            capacity: 3,
            booked: 2,
            remaining: 1,
          },
          {
            start: "2027-03-14T11:00:00.000Z",
            label: "1:00 PM",
            capacity: 3,
            booked: 1,
            remaining: 2,
          },
        ],
      },
      {
        id: "sess-emg-booth",
        name: "Prosthetic EMG Hardware Walkthrough",
        category: "Lab Demo",
        date: "2027-03-14T12:00:00.000Z",
        durationMinutes: 60,
        description:
          "Hands-on bench session inspecting analog front-ends, gesture classifiers, and servo actuation.",
        slotDurationMinutes: 20,
        parallelCapacity: 4,
        bookingLimit: 12,
        bookedCount: 8,
        remainingSlots: 4,
        isFull: false,
        bookingUrl: `${EVENTS_PORTAL_URL}/cubes-2027/sessions/sess-emg-booth`,
        slots: [
          {
            start: "2027-03-14T12:00:00.000Z",
            label: "2:00 PM",
            capacity: 4,
            booked: 2,
            remaining: 2,
          },
        ],
      },
    ],
  },
  "clinical-imaging-seminar": {
    slug: "clinical-imaging-seminar",
    title: "Clinical Imaging & Hospital Safety Seminar",
    description:
      "Hospital field engineers walk through MRI room shielding, calibration schedules, and fault diagnostics.",
    startsAt: "2027-02-20T09:00:00.000Z",
    endsAt: "2027-02-20T13:00:00.000Z",
    registrationDeadline: "2027-02-18T21:59:00.000Z",
    isRegistrationOpen: true,
    registrationClosedReason: null,
    isBookingOpen: false,
    hasSessions: false,
    requiresNationalId: false,
    requiresUniversity: true,
    requiresFaculty: true,
    requiresMajor: true,
    maxRegistrations: 120,
    registeredCount: 78,
    remainingRegistrations: 42,
    registerUrl: `${EVENTS_PORTAL_URL}/clinical-imaging-seminar/register`,
    sessions: [],
  },
  "prototype-demo-day": {
    slug: "prototype-demo-day",
    title: "Mid-Season Prototype Demo Day",
    description:
      "Open bench testing and faculty critique for Season 26/27 committee builds.",
    startsAt: "2027-01-28T10:00:00.000Z",
    endsAt: "2027-01-28T15:00:00.000Z",
    registrationDeadline: "2027-01-26T21:59:00.000Z",
    isRegistrationOpen: true,
    registrationClosedReason: null,
    isBookingOpen: false,
    hasSessions: false,
    requiresNationalId: false,
    requiresUniversity: true,
    requiresFaculty: true,
    requiresMajor: false,
    maxRegistrations: 150,
    registeredCount: 64,
    remainingRegistrations: 86,
    registerUrl: `${EVENTS_PORTAL_URL}/prototype-demo-day/register`,
    sessions: [],
  },
};

export async function fetchPortalEventAvailability(
  platformEventSlug: string | null | undefined
): Promise<PortalEventAvailability | null> {
  if (!platformEventSlug) return null;

  const baseUrl = getPortalApiBaseUrl();
  const url = `${baseUrl}/api/public/events/${encodeURIComponent(platformEventSlug)}/availability`;

  try {
    const response = await fetch(url, {
      headers: { Accept: "application/json" },
      next: { revalidate: 15 },
    });

    if (response.ok) {
      return (await response.json()) as PortalEventAvailability;
    }
  } catch {
    // Fall back to mock availability when offline or portal unreachable
  }

  return MOCK_PORTAL_EVENT_AVAILABILITY[platformEventSlug] ?? null;
}
