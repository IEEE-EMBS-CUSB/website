import { describe, expect, it } from "vitest";
import { boardReveal } from "@/lib/board";

const size = { width: 1000, height: 560 };

describe("boardReveal", () => {
  it("starts fully covered by the equations with no CTA", () => {
    const r = boardReveal(0, size.width, size.height, false);
    expect(r.revealClip).toBe("inset(0 0 0 100%)");
    expect(r.equationsClip).toBe("none");
    expect(r.ctaOpacity).toBe(0);
    expect(r.ctaReady).toBe(false);
    expect(r.armOpacity).toBe(0);
  });
  it("ends fully wiped with the CTA ready", () => {
    const r = boardReveal(1, size.width, size.height, false);
    expect(r.revealClip).toBe("none");
    expect(r.equationsClip).toBe("inset(0 100% 0 0)");
    expect(r.ctaOpacity).toBe(1);
    expect(r.ctaReady).toBe(true);
  });
  it("sweeps the eraser with polygons mid-way", () => {
    const r = boardReveal(0.5, size.width, size.height, false);
    expect(r.revealClip).toMatch(/^polygon\(/);
    expect(r.equationsClip).toMatch(/^polygon\(/);
    expect(r.armOpacity).toBeGreaterThan(0.99);
    expect(r.fillPct).toBe(50);
  });
  it("jumps straight to the finished state with reduced motion", () => {
    const r = boardReveal(0, size.width, size.height, true);
    expect(r.revealClip).toBe("none");
    expect(r.ctaReady).toBe(true);
  });
});
