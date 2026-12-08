import { describe, expect, it } from "vitest";
import { wireCardLayout } from "@/lib/wire";

const base = { count: 5, vw: 1440, cardW: 440, stageH: 610, swingVelocity: 0 };

describe("wireCardLayout", () => {
  it("slides the line of cards left as progress grows (desktop)", () => {
    const a = wireCardLayout({ ...base, p: 0, idx: 0, isMobile: false });
    const b = wireCardLayout({ ...base, p: 1, idx: 0, isMobile: false });
    expect(b.x).toBeLessThan(a.x);
    expect(a.x + base.cardW / 2).toBeCloseTo(1440 * 0.24);
  });
  it("centres the first card on mobile at p=0", () => {
    const a = wireCardLayout({ ...base, vw: 390, cardW: 290, p: 0, idx: 0, isMobile: true });
    expect(a.x + 145).toBeCloseTo(195);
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
