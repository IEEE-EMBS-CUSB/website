import { NextRequest, NextResponse } from "next/server";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export interface ContactInquiryPayload {
  name: string;
  email: string;
  organization?: string;
  topic: string;
  message: string;
  website?: string; // Honeypot field
}

interface ValidatedInquiry {
  name: string;
  email: string;
  organization: string;
  topic: string;
  message: string;
}

function validatePayload(
  body: unknown
): { ok: true; data: ValidatedInquiry } | { ok: false; error: string } {
  if (!body || typeof body !== "object") {
    return { ok: false, error: "Invalid request payload." };
  }

  const record = body as Record<string, unknown>;
  const name = typeof record.name === "string" ? record.name.trim() : "";
  const email = typeof record.email === "string" ? record.email.trim() : "";
  const organization =
    typeof record.organization === "string" ? record.organization.trim() : "";
  const topic = typeof record.topic === "string" ? record.topic.trim() : "";
  const message =
    typeof record.message === "string" ? record.message.trim() : "";

  if (name.length < 2 || name.length > 120) {
    return { ok: false, error: "Please enter your full name." };
  }
  if (!EMAIL_PATTERN.test(email) || email.length > 200) {
    return { ok: false, error: "Please enter a valid email address." };
  }
  if (organization.length > 160) {
    return {
      ok: false,
      error: "Organization name must be at most 160 characters.",
    };
  }
  if (!topic || topic.length > 120) {
    return { ok: false, error: "Please select an inquiry topic." };
  }
  if (message.length < 10 || message.length > 3000) {
    return {
      ok: false,
      error: "Please include a message of at least 10 characters.",
    };
  }

  return {
    ok: true,
    data: { name, email, organization, topic, message },
  };
}

class UpstreamContactError extends Error {
  constructor(
    public readonly status: number,
    public readonly clientMessage?: string
  ) {
    super(`EMBS-PLATFORM contact forwarding failed (${status})`);
  }
}

/**
 * Forwards validated inquiries to the private contact endpoint on EMBS-PLATFORM
 * when configured (never storing visitor PII in Sanity's public Free dataset).
 * Falls back to local preview mode when `EMBS_PLATFORM_CONTACT_URL` is unset.
 */
async function forwardToPlatform(
  inquiry: ValidatedInquiry,
  forwardedFor?: string | null
): Promise<{ stored: "platform" | "mock" }> {
  const endpoint = process.env.EMBS_PLATFORM_CONTACT_URL?.trim();
  const secret = process.env.EMBS_PLATFORM_CONTACT_SECRET?.trim();

  if (!endpoint) {
    return { stored: "mock" };
  }

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (secret) {
    headers.Authorization = `Bearer ${secret}`;
  }
  if (forwardedFor) {
    headers["X-Forwarded-For"] = forwardedFor;
  }

  const response = await fetch(endpoint, {
    method: "POST",
    headers,
    body: JSON.stringify({
      ...inquiry,
      organization: inquiry.organization || undefined,
      submittedAt: new Date().toISOString(),
    }),
  });

  if (!response.ok) {
    let clientMessage: string | undefined;
    if (response.status === 429) {
      try {
        const errorBody = (await response.json()) as { error?: unknown };
        if (typeof errorBody.error === "string") {
          clientMessage = errorBody.error;
        }
      } catch {
        // ignore JSON parse errors
      }
    }
    throw new UpstreamContactError(response.status, clientMessage);
  }

  return { stored: "platform" };
}

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON body." },
      { status: 400 }
    );
  }

  // Silently accept honeypot-triggered bot submissions without forwarding them
  if (
    body &&
    typeof body === "object" &&
    typeof (body as Record<string, unknown>).website === "string" &&
    ((body as Record<string, unknown>).website as string).trim().length > 0
  ) {
    return NextResponse.json({ ok: true }, { status: 200 });
  }

  const validated = validatePayload(body);
  if (!validated.ok) {
    return NextResponse.json({ error: validated.error }, { status: 400 });
  }

  const forwardedFor =
    request.headers.get("x-forwarded-for") ?? request.headers.get("x-real-ip");

  try {
    const result = await forwardToPlatform(validated.data, forwardedFor);
    return NextResponse.json(
      { ok: true, destination: result.stored },
      { status: 200 }
    );
  } catch (err) {
    if (err instanceof UpstreamContactError && err.status === 429) {
      return NextResponse.json(
        {
          error:
            err.clientMessage ??
            "Too many contact requests. Please wait a few minutes and try again.",
        },
        { status: 429 }
      );
    }
    return NextResponse.json(
      {
        error:
          "We could not submit your message right now. Please email us directly.",
      },
      { status: 502 }
    );
  }
}
