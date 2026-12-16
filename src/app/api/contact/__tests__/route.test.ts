import { NextRequest } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/contact/route";

afterEach(() => {
  vi.restoreAllMocks();
  delete process.env.EMBS_PLATFORM_CONTACT_URL;
  delete process.env.EMBS_PLATFORM_CONTACT_SECRET;
});

describe("POST /api/contact", () => {
  it("validates required fields and returns 400 for invalid input", async () => {
    const request = new NextRequest("http://localhost:3000/api/contact", {
      method: "POST",
      body: JSON.stringify({
        name: "A",
        email: "not-an-email",
        topic: "General",
        message: "short",
      }),
    });

    const response = await POST(request);
    expect(response.status).toBe(400);
  });

  it("accepts valid inquiries in mock mode when EMBS-PLATFORM endpoint env var is unset", async () => {
    const request = new NextRequest("http://localhost:3000/api/contact", {
      method: "POST",
      body: JSON.stringify({
        name: "Omar Tarek",
        email: "omar@example.com",
        organization: "Cairo MedTech",
        topic: "Partnership & Sponsorship",
        message: "Interested in partnering with IEEE EMBS CUSB for chapter events.",
      }),
    });

    const response = await POST(request);
    expect(response.status).toBe(200);
    const json = await response.json();
    expect(json).toEqual({ ok: true, destination: "mock" });
  });

  it("forwards inquiries to the private EMBS-PLATFORM contact endpoint when configured", async () => {
    process.env.EMBS_PLATFORM_CONTACT_URL =
      "https://portal.embs.ieeecusb.org/api/public/contact";
    process.env.EMBS_PLATFORM_CONTACT_SECRET = "platform-secret";

    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(new Response(JSON.stringify({ ok: true }), { status: 200 }));

    const request = new NextRequest("http://localhost:3000/api/contact", {
      method: "POST",
      body: JSON.stringify({
        name: "Omar Tarek",
        email: "omar@example.com",
        topic: "Speaker or Clinical Talk",
        message: "Happy to give a clinical MRI workflow seminar this semester.",
      }),
    });

    const response = await POST(request);
    expect(response.status).toBe(200);
    const json = await response.json();
    expect(json).toEqual({ ok: true, destination: "platform" });
    expect(fetchMock).toHaveBeenCalledWith(
      "https://portal.embs.ieeecusb.org/api/public/contact",
      expect.objectContaining({
        method: "POST",
        headers: expect.objectContaining({
          Authorization: "Bearer platform-secret",
        }),
      })
    );
  });

  it("passes through 429 rate-limit messages from EMBS-PLATFORM and rejects overlong organizations", async () => {
    const longOrgReq = new NextRequest("http://localhost:3000/api/contact", {
      method: "POST",
      body: JSON.stringify({
        name: "Omar Tarek",
        email: "omar@example.com",
        organization: "x".repeat(161),
        topic: "General",
        message: "Testing organization max length validation cleanly.",
      }),
    });
    expect((await POST(longOrgReq)).status).toBe(400);

    process.env.EMBS_PLATFORM_CONTACT_URL =
      "https://portal.embs.ieeecusb.org/api/public/contact";
    process.env.EMBS_PLATFORM_CONTACT_SECRET = "platform-secret";

    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(
        JSON.stringify({
          error: "Too many contact inquiry requests. Please wait 5 minutes and try again.",
        }),
        { status: 429 }
      )
    );

    const request = new NextRequest("http://localhost:3000/api/contact", {
      method: "POST",
      headers: { "x-forwarded-for": "203.0.113.10" },
      body: JSON.stringify({
        name: "Omar Tarek",
        email: "omar@example.com",
        topic: "General",
        message: "Testing 429 rate limit forwarding from EMBS-PLATFORM.",
      }),
    });

    const response = await POST(request);
    expect(response.status).toBe(429);
    const json = await response.json();
    expect(json.error).toContain("Too many contact inquiry requests");
  });
});
