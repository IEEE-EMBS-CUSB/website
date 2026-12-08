import { describe, expect, it } from "vitest";
import {
  CYCLE,
  HELIX,
  buildHelixTile,
  computeRow,
  computeStageMetrics,
  momentForNode,
} from "@/lib/helix";
import { MOMENTS } from "@/lib/moments";

describe("helix tile", () => {
  it("is one seamless 8-row svg tile using only brand colours", () => {
    const tile = buildHelixTile();
    expect(tile).toContain(`viewBox="0 0 460 ${CYCLE.length * HELIX.STEP_Y}"`);
    // 2 crossings (1 dot) + 6 pairs (2 dots) = 14 circles
    expect(tile.match(/<circle/g)).toHaveLength(14);
    expect(tile).toContain("#772583");
    expect(tile).toContain("#00629b");
  });
});

describe("stage metrics", () => {
  it("scales and tilts differently on mobile and desktop", () => {
    const desktop = computeStageMetrics(1440, 900, false, 1);
    const mobile = computeStageMetrics(390, 800, true, 3);
    expect(desktop.expandD).toBe(208);
    expect(mobile.expandD).toBe(154);
    expect(mobile.dpr).toBe(2.5);
    expect(desktop.axisRad).toBeLessThan(0);
    expect(mobile.scale).toBeLessThan(desktop.scale);
    expect(desktop.nodeD).toBeCloseTo(HELIX.DOT_R * 2 * desktop.scale);
  });
});

describe("row geometry", () => {
  const m = computeStageMetrics(1440, 900, false, 1);

  it("mirrors the two strands around the axis", () => {
    const g = computeRow(3, 0.4, 0, m);
    const mid = { x: (g.blue.x + g.purple.x) / 2, y: (g.blue.y + g.purple.y) / 2 };
    // midpoint of the pair lies on the helix axis for this row
    expect(Math.hypot(g.blue.x - mid.x, g.blue.y - mid.y)).toBeCloseTo(
      Math.hypot(g.purple.x - mid.x, g.purple.y - mid.y)
    );
    expect(g.blueRelX).toBeCloseTo(-g.purpleRelX);
  });

  it("collapses to a crossing when the strands overlap", () => {
    // theta = 0 -> sin = 0 -> zero span
    const g = computeRow(-6 + 0, 0, 0, m); // baseTheta = 0 for row -6
    expect(g.fullSpan).toBeCloseTo(0);
    expect(g.barOpacity).toBe(0);
    expect(g.blue.behindCrossing || g.purple.behindCrossing).toBe(true);
  });

  it("wraps vertical offset instead of drifting off", () => {
    const a = computeRow(5, 1, 0, m);
    const b = computeRow(5, 1, HELIX.ROWS * HELIX.STEP_Y, m);
    expect(b.yRel).toBeCloseTo(a.yRel);
  });
});

describe("momentForNode", () => {
  it("makes seven blue mid-ribbon nodes keyboard-focusable, one per moment", () => {
    const kb = Array.from({ length: HELIX.ROWS * 2 }, (_, k) => momentForNode(k)).filter(
      (n) => n.kbFocusable
    );
    expect(kb).toHaveLength(MOMENTS.length);
    expect(kb.map((n) => n.moment)).toEqual(MOMENTS);
    expect(kb.every((n) => n.strand === "blue")).toBe(true);
  });
});
