import { NextRequest } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";
import { POST } from "@/app/api/contact/route";

afterEach(() => {
  vi.restoreAllMocks();
  delete process.env.SANITY_PROJECT_ID;
  delete process.env.SANITY_DATASET;
  delete process.env.SANITY_API_WRITE_TOKEN;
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

  it("accepts valid inquiries in mock mode when Sanity write env vars are unset", async () => {
    const request = new NextRequest("http://localhost:3000/api/contact", {
      method: "POST",
      body: JSON.stringify({
        name: "Omar Tarek",
        email: "omar@example.com",
        organization: "Cairo MedTech",
        topic: "Partnership & Sponsorship",
        message: "Interested in partnering with IEEE EMBS CUSB for CUBES.",
      }),
    });

    const response = await POST(request);
    expect(response.status).toBe(200);
    const json = await response.json();
    expect(json).toEqual({ ok: true, destination: "mock" });
  });

  it("persists a contactInquiry mutation to Sanity when write env vars are configured", async () => {
    process.env.SANITY_PROJECT_ID = "proj123";
    process.env.SANITY_DATASET = "production";
    process.env.SANITY_API_WRITE_TOKEN = "secret-token";

    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(new Response(JSON.stringify({}), { status: 200 }));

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
    expect(fetchMock).toHaveBeenCalledWith(
      "https://proj123.api.sanity.io/v2025-02-19/data/mutate/production",
      expect.objectContaining({ method: "POST" })
    );
  });
});
