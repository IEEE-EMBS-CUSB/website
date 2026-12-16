import { MOMENTS, type ChapterMoment } from "@/lib/moments";

export type HelixCycleRow =
  | { type: "cross" }
  | { type: "pair"; blueSide: "left" | "right"; halfSpan: number };

export const CYCLE: readonly HelixCycleRow[] = [
  { type: "cross" },
  { type: "pair", blueSide: "left", halfSpan: 92 },
  { type: "pair", blueSide: "left", halfSpan: 178 },
  { type: "pair", blueSide: "left", halfSpan: 92 },
  { type: "cross" },
  { type: "pair", blueSide: "right", halfSpan: 92 },
  { type: "pair", blueSide: "right", halfSpan: 178 },
  { type: "pair", blueSide: "right", halfSpan: 92 },
];

const DOT_R = 25.5;
const GAP = 42;
const STEP_Y = 76;
const ROWS = 40;
const TOTAL_SPAN_Y = ROWS * STEP_Y;

export const HELIX = {
  VIEW_W: 460,
  VIEW_H: 1160,
  CX: 230,
  STEP_Y,
  ROWS,
  DOT_R,
  BAR_STROKE: 23,
  GAP,
  MAX_HALF_SPAN: 178,
  GAP_OFFSET: DOT_R + GAP * 0.55,
  TILT_DEG: -2.6,
  TAU: Math.PI * 2,
  TOTAL_SPAN_Y,
  HALF_SPAN_Y: TOTAL_SPAN_Y * 0.5,
  COLOR_BLUE: "#00629b",
  COLOR_PURPLE: "#772583",
  COLOR_SEP: "#f3f6fb",
} as const;

export interface StageMetrics {
  width: number;
  height: number;
  scale: number;
  axisCX: number;
  axisCY: number;
  axisRad: number;
  cosAxis: number;
  sinAxis: number;
  expandD: number;
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  maxNudge: number;
  nodeD: number;
  dpr: number;
}

export interface NodePosition {
  x: number;
  y: number;
  isFront: boolean;
  behindCrossing: boolean;
}

export interface RowGeometry {
  yRel: number;
  blueRelX: number;
  purpleRelX: number;
  barEndRelX: number;
  fullSpan: number;
  barOpacity: number;
  purpleInFront: boolean;
  overlapSep: number;
  blue: NodePosition;
  purple: NodePosition;
}

export interface HelixNodeSpec {
  idx: number;
  rowIdx: number;
  strand: "blue" | "purple";
  color: string;
  kbFocusable: boolean;
  momentIndex: number;
  moment: ChapterMoment;
}

export function buildHelixTile(
  colorBlue: string = HELIX.COLOR_BLUE,
  colorPurple: string = HELIX.COLOR_PURPLE
): string {
  const tileH = CYCLE.length * HELIX.STEP_Y;
  let markup = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${HELIX.VIEW_W} ${tileH}" width="${HELIX.VIEW_W}" height="${tileH}">`;

  for (let i = 0; i < CYCLE.length; i++) {
    const spec = CYCLE[(i + 6) % CYCLE.length];
    const y = HELIX.STEP_Y * 0.5 + i * HELIX.STEP_Y;

    if (spec.type === "cross") {
      markup += `<circle cx="${HELIX.CX}" cy="${y}" r="${HELIX.DOT_R}" fill="${colorPurple}"/>`;
    } else {
      const leftX = HELIX.CX - spec.halfSpan;
      const rightX = HELIX.CX + spec.halfSpan;
      if (spec.blueSide === "left") {
        const barEndX = rightX - HELIX.GAP_OFFSET;
        markup += `<g transform="rotate(${HELIX.TILT_DEG} ${HELIX.CX} ${y})"><line x1="${leftX}" y1="${y}" x2="${barEndX}" y2="${y}" stroke="${colorBlue}" stroke-width="${HELIX.BAR_STROKE}" stroke-linecap="round"/><circle cx="${leftX}" cy="${y}" r="${HELIX.DOT_R}" fill="${colorBlue}"/><circle cx="${rightX}" cy="${y}" r="${HELIX.DOT_R}" fill="${colorPurple}"/></g>`;
      } else {
        const barEndX = leftX + HELIX.GAP_OFFSET;
        markup += `<g transform="rotate(${HELIX.TILT_DEG} ${HELIX.CX} ${y})"><line x1="${rightX}" y1="${y}" x2="${barEndX}" y2="${y}" stroke="${colorBlue}" stroke-width="${HELIX.BAR_STROKE}" stroke-linecap="round"/><circle cx="${rightX}" cy="${y}" r="${HELIX.DOT_R}" fill="${colorBlue}"/><circle cx="${leftX}" cy="${y}" r="${HELIX.DOT_R}" fill="${colorPurple}"/></g>`;
      }
    }
  }

  markup += "</svg>";
  return markup;
}

export function computeStageMetrics(
  rawWidth: number,
  rawHeight: number,
  isMobile: boolean,
  devicePixelRatio = 1
): StageMetrics {
  const width = Math.max(1, rawWidth);
  const height = Math.max(1, rawHeight);

  const axisRad = isMobile
    ? -Math.atan2(width * 1.48, height * 0.5)
    : -Math.atan2(width * 0.96, height);
  const scale = isMobile
    ? Math.max(0.42, Math.min(width / 450, height / 820) * 0.62)
    : Math.max(0.68, Math.min(width / 1400, height / 880) * 0.92);
  const axisCX = width * 0.5;
  const axisCY = isMobile ? height * 0.49 : height * 0.48;

  const pad = 16;
  const heroMinY = isMobile ? 74 : 92;
  const expandD = isMobile ? 154 : 208;
  const minX = pad + expandD * 0.5;
  const maxX = Math.max(minX, width - pad - expandD * 0.5);
  const minY = heroMinY + expandD * 0.5;
  const maxY = Math.max(minY, height - pad - expandD * 0.5);
  const nodeD = HELIX.DOT_R * 2 * scale;
  const dpr = Math.min(devicePixelRatio || 1, 2.5);

  return {
    width,
    height,
    scale,
    axisCX,
    axisCY,
    axisRad,
    cosAxis: Math.cos(axisRad),
    sinAxis: Math.sin(axisRad),
    expandD,
    minX,
    maxX,
    minY,
    maxY,
    maxNudge: expandD * 0.42,
    nodeD,
    dpr,
  };
}

export function computeRow(
  rowIdx: number,
  angle: number,
  vOffset: number,
  m: StageMetrics
): RowGeometry {
  const baseY = -HELIX.HALF_SPAN_Y + rowIdx * HELIX.STEP_Y;
  const baseTheta = ((rowIdx + 6) * Math.PI) / 4;
  const rawY = baseY - vOffset;
  const localY =
    -HELIX.HALF_SPAN_Y +
    ((((rawY + HELIX.HALF_SPAN_Y) % HELIX.TOTAL_SPAN_Y) + HELIX.TOTAL_SPAN_Y) %
      HELIX.TOTAL_SPAN_Y);
  const yRel = localY * m.scale;

  const theta = baseTheta + angle;
  const s = Math.sin(theta);
  const c = Math.cos(theta);
  const signedSpan = HELIX.MAX_HALF_SPAN * s;
  const absSpan = Math.abs(signedSpan);
  const fullSpan = absSpan * 2;
  const barLen = Math.max(0, fullSpan - HELIX.GAP_OFFSET);
  const dir = signedSpan >= 0 ? 1 : -1;
  const barOpacity = barLen <= 0.5 ? 0 : Math.min(1, barLen / 22);
  const purpleInFront = c >= 0;

  const blueRelX = -signedSpan * m.scale;
  const purpleRelX = signedSpan * m.scale;
  const barEndRelX = blueRelX + dir * barLen * m.scale;

  const behindCrossing = fullSpan < 24;
  const blue: NodePosition = {
    x: m.axisCX + blueRelX * m.cosAxis - yRel * m.sinAxis,
    y: m.axisCY + blueRelX * m.sinAxis + yRel * m.cosAxis,
    isFront: !purpleInFront,
    behindCrossing: behindCrossing && purpleInFront,
  };
  const purple: NodePosition = {
    x: m.axisCX + purpleRelX * m.cosAxis - yRel * m.sinAxis,
    y: m.axisCY + purpleRelX * m.sinAxis + yRel * m.cosAxis,
    isFront: purpleInFront,
    behindCrossing: behindCrossing && !purpleInFront,
  };

  const enterOverlap = Math.max(0, Math.min(1, (55 - fullSpan) / 17));
  const centerFade = Math.max(0, Math.min(1, fullSpan / 6));
  const overlapSep = enterOverlap * centerFade;

  return {
    yRel,
    blueRelX,
    purpleRelX,
    barEndRelX,
    fullSpan,
    barOpacity,
    purpleInFront,
    overlapSep,
    blue,
    purple,
  };
}

const KB_ROWS_START = Math.floor(HELIX.ROWS * 0.5) - 3;

export function momentForNode(
  idx: number,
  moments: readonly ChapterMoment[] = MOMENTS
): HelixNodeSpec {
  const source = moments.length > 0 ? moments : MOMENTS;
  const rowIdx = Math.floor(idx / 2);
  const strand: "blue" | "purple" = idx % 2 === 0 ? "blue" : "purple";
  const kbFocusable =
    strand === "blue" &&
    rowIdx >= KB_ROWS_START &&
    rowIdx < KB_ROWS_START + source.length;
  const momentIndex = kbFocusable
    ? rowIdx - KB_ROWS_START
    : (idx * 3 + rowIdx) % source.length;
  const moment = source[momentIndex];
  const color = strand === "blue" ? HELIX.COLOR_BLUE : HELIX.COLOR_PURPLE;

  return { idx, rowIdx, strand, color, kbFocusable, momentIndex, moment };
}
