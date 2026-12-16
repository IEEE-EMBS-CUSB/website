import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const disableMock = vi.fn();
const defineEnableDraftModeMock = vi.fn();

vi.mock("next/headers", () => ({
  draftMode: async () => ({
    isEnabled: false,
    enable: vi.fn(),
    disable: disableMock,
  }),
}));

vi.mock("next-sanity/draft-mode", () => ({
  defineEnableDraftMode: (...args: unknown[]) =>
    defineEnableDraftModeMock(...args),
}));

import { GET as disableDraftMode } from "../disable/route";
import { GET as enableDraftMode } from "../enable/route";

describe("Draft Mode API routes", () => {
  const originalToken = process.env.SANITY_API_READ_TOKEN;

  beforeEach(() => {
    disableMock.mockReset();
  });

  afterEach(() => {
    if (originalToken === undefined) {
      delete process.env.SANITY_API_READ_TOKEN;
    } else {
      process.env.SANITY_API_READ_TOKEN = originalToken;
    }
  });

  it("returns 503 from /api/draft-mode/enable when SANITY_API_READ_TOKEN is missing", async () => {
    delete process.env.SANITY_API_READ_TOKEN;
    const response = await enableDraftMode(
      new Request("https://ieee-embs-cusb.vercel.app/api/draft-mode/enable")
    );
    expect(response.status).toBe(503);
  });

  it("disables draft mode and redirects safely on /api/draft-mode/disable", async () => {
    const validRes = await disableDraftMode(
      new Request(
        "https://ieee-embs-cusb.vercel.app/api/draft-mode/disable?redirect=/about"
      )
    );
    expect(disableMock).toHaveBeenCalledTimes(1);
    expect(validRes.status).toBe(307);
    expect(validRes.headers.get("location")).toBe(
      "https://ieee-embs-cusb.vercel.app/about"
    );

    // Reject open-redirect attempts
    const unsafeRes = await disableDraftMode(
      new Request(
        "https://ieee-embs-cusb.vercel.app/api/draft-mode/disable?redirect=//evil.example"
      )
    );
    expect(unsafeRes.headers.get("location")).toBe(
      "https://ieee-embs-cusb.vercel.app/"
    );
  });
});
