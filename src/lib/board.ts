export interface BoardRevealState {
  revealClip: string;
  equationsClip: string;
  armDeg: number;
  armRadius: number;
  liftScale: number;
  armOpacity: number;
  ctaOpacity: number;
  ctaReady: boolean;
  fillPct: number;
}

export function boardReveal(
  p: number,
  width: number,
  height: number,
  reducedMotion: boolean
): BoardRevealState {
  const clamped = reducedMotion ? 1 : Math.max(0, Math.min(1, p));
  const bw = Math.max(1, width);
  const bh = Math.max(1, height);

  const px = bw * 0.5;
  const py = bh * 2.3;
  const bottomCornerAngle = Math.atan2(bw * 0.54, py - bh);
  const maxAngle = bottomCornerAngle + 0.14;
  const angle = maxAngle - clamped * (2 * maxAngle);
  const armDeg = (angle * 180) / Math.PI;

  let revealClip: string;
  let equationsClip: string;

  if (clamped <= 0.005) {
    revealClip = "inset(0 0 0 100%)";
    equationsClip = "none";
  } else if (clamped >= 0.995) {
    revealClip = "none";
    equationsClip = "inset(0 100% 0 0)";
  } else {
    const rayLen = Math.hypot(bw, py) * 2.6;
    const rxPx = px + Math.sin(angle) * rayLen;
    const ryPx = py - Math.cos(angle) * rayLen;
    const rxPct = ((rxPx / bw) * 100).toFixed(2);
    const ryPct = ((ryPx / bh) * 100).toFixed(2);

    revealClip = `polygon(50% 230%, ${rxPct}% ${ryPct}%, 320% -220%, 320% 230%)`;
    equationsClip = `polygon(50% 230%, -220% 230%, -220% -220%, ${rxPct}% ${ryPct}%)`;
  }

  const enterEase = Math.max(0, Math.min(1, clamped / 0.12));
  const exitEase = Math.max(0, Math.min(1, (1 - clamped) / 0.12));
  const smoothEdge = Math.min(enterEase, exitEase);
  const armOpacity = smoothEdge * smoothEdge * (3 - 2 * smoothEdge);
  const liftFactor = 1 - armOpacity;

  const armRadius = py - bh * 0.54 + liftFactor * 28;
  const liftScale = 1 + liftFactor * 0.1;

  const ctaOpacity = Math.max(0, Math.min(1, (clamped - 0.72) / 0.22));
  const ctaReady = ctaOpacity > 0.6;
  const fillPct = Math.round(clamped * 100);

  return {
    revealClip,
    equationsClip,
    armDeg,
    armRadius,
    liftScale,
    armOpacity,
    ctaOpacity,
    ctaReady,
    fillPct,
  };
}
