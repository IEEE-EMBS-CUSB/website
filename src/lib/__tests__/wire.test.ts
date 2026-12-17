import { describe, expect, it } from "vitest";
import { resolveMobileSnapIndex, wireCardLayout } from "@/lib/wire";

const base = { count: 5, vw: 1440, cardW: 440, stageH: 610, swingVelocity: 0 };

describe("wireCardLayout", () => {
  it("slides the line of cards left as progress grows (desktop)", () => {
    const a = wireCardLayout({ ...base, p: 0, idx: 0, isMobile: false });
    const b = wireCardLayout({ ...base, p: 1, idx: 0, isMobile: false });
    expect(b.x).toBeLessThan(a.x);
    expect(a.x + base.cardW / 2).toBeCloseTo(1440 * 0.24);
  });
  it("centres every card on mobile at its snapped progress stop", () => {
    for (let idx = 0; idx < 5; idx++) {
      const a = wireCardLayout({
        ...base,
        vw: 390,
        cardW: 290,
        p: idx / 4,
        idx,
        isMobile: true,
      });
      expect(a.x + 145).toBeCloseTo(195);
    }
  });
  it("alternates the resting tilt and hangs lowest mid-wire", () => {
    const even = wireCardLayout({ ...base, p: 0, idx: 0, isMobile: false });
    const odd = wireCardLayout({ ...base, p: 0, idx: 1, isMobile: false });
    expect(Math.sign(even.rotate)).not.toBe(Math.sign(odd.rotate));
    const centred = wireCardLayout({ ...base, vw: 1000, p: 0, idx: 0, isMobile: false });
    expect(centred.y).toBeGreaterThanOrEqual(26);
  });
  it("hides cards far outside the viewport", () => {
    const far = wireCardLayout({ ...base, p: 1, idx: 0, isMobile: false });
    expect(far.opacity).toBe(0);
    const near = wireCardLayout({ ...base, p: 0, idx: 0, isMobile: false });
    expect(near.opacity).toBe(1);
  });
});

describe("resolveMobileSnapIndex", () => {
  it("advances to the next card on a short fast left flick or drag past 18%", () => {
    expect(
      resolveMobileSnapIndex({
        startIndex: 0,
        dragPx: -40,
        velocityPxPerMs: -0.45,
        spacingPx: 324,
        count: 5,
      })
    ).toBe(1);

    expect(
      resolveMobileSnapIndex({
        startIndex: 1,
        dragPx: -70,
        velocityPxPerMs: 0,
        spacingPx: 324,
        count: 5,
      })
    ).toBe(2);
  });

  it("steps back on a right swipe and holds the current card on tiny jitter", () => {
    expect(
      resolveMobileSnapIndex({
        startIndex: 2,
        dragPx: 75,
        velocityPxPerMs: 0.1,
        spacingPx: 324,
        count: 5,
      })
    ).toBe(1);

    expect(
      resolveMobileSnapIndex({
        startIndex: 2,
        dragPx: -12,
        velocityPxPerMs: -0.02,
        spacingPx: 324,
        count: 5,
      })
    ).toBe(2);
  });

  it("clamps cleanly at both ends", () => {
    expect(
      resolveMobileSnapIndex({
        startIndex: 0,
        dragPx: 140,
        velocityPxPerMs: 0.6,
        spacingPx: 324,
        count: 5,
      })
    ).toBe(0);

    expect(
      resolveMobileSnapIndex({
        startIndex: 4,
        dragPx: -140,
        velocityPxPerMs: -0.6,
        spacingPx: 324,
        count: 5,
      })
    ).toBe(4);
  });
});
