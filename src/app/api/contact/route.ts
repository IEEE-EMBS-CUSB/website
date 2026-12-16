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

/**
 * Persists a `contactInquiry` document to Sanity when write credentials are
 * configured; otherwise accepts the submission in local preview mode.
 * Pair with a Sanity Webhook or Resend/SMTP to dispatch email notifications.
 */
async function storeInSanity(
  inquiry: ValidatedInquiry
): Promise<{ stored: "sanity" | "mock" }> {
  const projectId = process.env.SANITY_PROJECT_ID;
  const dataset = process.env.SANITY_DATASET;
  const writeToken = process.env.SANITY_API_WRITE_TOKEN;

  if (!projectId || !dataset || !writeToken) {
    return { stored: "mock" };
  }

  const endpoint = `https://${encodeURIComponent(projectId)}.api.sanity.io/v2025-02-19/data/mutate/${encodeURIComponent(dataset)}`;
  const response = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${writeToken}`,
    },
    body: JSON.stringify({
      mutations: [
        {
          create: {
            _type: "contactInquiry",
            name: inquiry.name,
            email: inquiry.email,
            organization: inquiry.organization || undefined,
            topic: inquiry.topic,
            message: inquiry.message,
            submittedAt: new Date().toISOString(),
            status: "new",
          },
        },
      ],
    }),
  });

  if (!response.ok) {
    throw new Error(`Sanity contactInquiry mutation failed (${response.status})`);
  }

  return { stored: "sanity" };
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

  // Silently accept honeypot-triggered bot submissions without storing them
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

  try {
    const result = await storeInSanity(validated.data);
    return NextResponse.json(
      { ok: true, destination: result.stored },
      { status: 200 }
    );
  } catch {
    return NextResponse.json(
      {
        error:
          "We could not submit your message right now. Please email us directly.",
      },
      { status: 502 }
    );
  }
}
