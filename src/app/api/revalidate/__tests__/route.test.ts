import type { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const revalidateTagMock = vi.fn();
const revalidatePathMock = vi.fn();
const parseBodyMock = vi.fn();

vi.mock("next/cache", () => ({
  revalidateTag: (...args: unknown[]) => revalidateTagMock(...args),
  revalidatePath: (...args: unknown[]) => revalidatePathMock(...args),
}));

vi.mock("next-sanity/webhook", () => ({
  parseBody: (...args: unknown[]) => parseBodyMock(...args),
}));

import { POST } from "../route";

function fakeRequest(): NextRequest {
  return new Request("https://embs.ieeecusb.org/api/revalidate", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ _type: "event", slug: "cubes" }),
  }) as unknown as NextRequest;
}

describe("POST /api/revalidate", () => {
  const originalSecret = process.env.SANITY_REVALIDATE_SECRET;

  beforeEach(() => {
    revalidateTagMock.mockReset();
    revalidatePathMock.mockReset();
    parseBodyMock.mockReset();
  });

  afterEach(() => {
    if (originalSecret === undefined) {
      delete process.env.SANITY_REVALIDATE_SECRET;
    } else {
      process.env.SANITY_REVALIDATE_SECRET = originalSecret;
    }
  });

  it("returns 503 when SANITY_REVALIDATE_SECRET is not set", async () => {
    delete process.env.SANITY_REVALIDATE_SECRET;
    const res = await POST(fakeRequest());
    expect(res.status).toBe(503);
    expect(revalidateTagMock).not.toHaveBeenCalled();
  });

  it("returns 401 when webhook signature is invalid", async () => {
    process.env.SANITY_REVALIDATE_SECRET = "test-secret";
    parseBodyMock.mockResolvedValue({
      isValidSignature: false,
      body: { _type: "event", slug: "cubes" },
    });

    const res = await POST(fakeRequest());
    expect(res.status).toBe(401);
    expect(revalidateTagMock).not.toHaveBeenCalled();
  });

  it("returns 400 when _type is missing from payload", async () => {
    process.env.SANITY_REVALIDATE_SECRET = "test-secret";
    parseBodyMock.mockResolvedValue({
      isValidSignature: true,
      body: {},
    });

    const res = await POST(fakeRequest());
    expect(res.status).toBe(400);
    expect(revalidateTagMock).not.toHaveBeenCalled();
  });

  it("revalidates matching Next.js cache tags when signature is valid", async () => {
    process.env.SANITY_REVALIDATE_SECRET = "test-secret";
    parseBodyMock.mockResolvedValue({
      isValidSignature: true,
      body: { _type: "event", slug: "cubes" },
    });

    const res = await POST(fakeRequest());
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.revalidated).toBe(true);
    expect(json.tags).toEqual(["sanity:eventsPage", "sanity:event:cubes"]);
    expect(revalidateTagMock).toHaveBeenCalledWith("sanity:eventsPage", {
      expire: 0,
    });
    expect(revalidateTagMock).toHaveBeenCalledWith("sanity:event:cubes", {
      expire: 0,
    });
  });
});
