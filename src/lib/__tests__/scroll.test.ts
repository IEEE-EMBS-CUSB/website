import { describe, expect, it } from "vitest";
import { helixScrollOffset, runwayProgress } from "@/lib/scroll";

describe("runwayProgress", () => {
  it("is 0 before, 1 after, and linear while pinned", () => {
    expect(runwayProgress(300, 3000, 900)).toBe(0);
    expect(runwayProgress(-1050, 3000, 900)).toBeCloseTo(0.5);
    expect(runwayProgress(-5000, 3000, 900)).toBe(1);
  });
  it("is 0 when the runway is shorter than the viewport", () => {
    expect(runwayProgress(-10, 500, 900)).toBe(0);
  });
});

describe("helixScrollOffset", () => {
  const runway = { top: 1000, height: 2700 }; // top relative to the document at scrollY 0
  const vh = 900;

  it("scrolls 1:1 before any runway", () => {
    expect(helixScrollOffset(200, [runway], vh, 78)).toBe(200);
  });
  it("freezes while a runway is pinned", () => {
    const lock = runway.height - (vh - 78);
    const mid = helixScrollOffset(runway.top - 78 + 500, [runway], vh, 78);
    expect(mid).toBeCloseTo(runway.top - 78);
    const after = helixScrollOffset(runway.top - 78 + lock + 400, [runway], vh, 78);
    expect(after).toBeCloseTo(runway.top - 78 + 400);
  });
  it("never goes negative", () => {
    expect(helixScrollOffset(-50, [], vh, 78)).toBe(0);
  });
});
