import { afterEach, describe, expect, it } from "vitest";
import nextConfig from "../../../next.config";
import { getGaMeasurementId } from "@/lib/analytics";

describe("Google Analytics 4 integration", () => {
  const originalGaId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;

  afterEach(() => {
    if (originalGaId === undefined) {
      delete process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;
    } else {
      process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID = originalGaId;
    }
  });

  it("returns null when NEXT_PUBLIC_GA_MEASUREMENT_ID is unset or invalid", () => {
    delete process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;
    expect(getGaMeasurementId()).toBeNull();

    process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID = "   ";
    expect(getGaMeasurementId()).toBeNull();

    process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID = "UA-12345-1";
    expect(getGaMeasurementId()).toBeNull();
  });

  it("returns the trimmed measurement ID when configured with a valid GA4 ID", () => {
    process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID = "  G-TEST1234AB  ";
    expect(getGaMeasurementId()).toBe("G-TEST1234AB");
  });

  it("suppresses GA4 while Sanity draft mode is active", () => {
    process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID = "G-TEST1234AB";
    expect(getGaMeasurementId({ isDraftMode: true })).toBeNull();
  });

  it("allows Google Analytics hosts in the Content-Security-Policy header", async () => {
    const headerGroups = await nextConfig.headers?.();
    const csp = headerGroups
      ?.flatMap((group) => group.headers)
      .find((header) => header.key === "Content-Security-Policy")?.value;

    expect(csp).toBeDefined();
    expect(csp).toMatch(/script-src[^;]*https:\/\/\*\.googletagmanager\.com/);
    expect(csp).toMatch(/connect-src[^;]*https:\/\/\*\.google-analytics\.com/);
    expect(csp).toMatch(/connect-src[^;]*https:\/\/\*\.analytics\.google\.com/);
    expect(csp).toMatch(/img-src[^;]*https:\/\/\*\.google-analytics\.com/);
  });
});
