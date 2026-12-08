export interface WireCardInput {
  count: number;
  vw: number;
  cardW: number;
  stageH: number;
  swingVelocity: number;
  p: number;
  idx: number;
  isMobile: boolean;
}

export interface WireCardLayout {
  x: number;
  y: number;
  scale: number;
  rotate: number;
  opacity: number;
}

export function wireCardLayout({
  count,
  vw,
  cardW,
  stageH,
  swingVelocity,
  p,
  idx,
  isMobile,
}: WireCardInput): WireCardLayout {
  const baseTilt = idx % 2 === 0 ? -3.2 : 3.0;
  const spacing = isMobile ? cardW + 34 : Math.max(cardW + 86, vw * 0.37);
  const totalSpan = (count - 1) * spacing;
  const startCenterX = isMobile ? vw * 0.5 : vw * 0.24;
  const endCenterX = isMobile ? vw * 0.5 - totalSpan : vw * 0.76 - totalSpan;
  const firstCardCenterX = startCenterX + (endCenterX - startCenterX) * p;

  const centerX = firstCardCenterX + idx * spacing;
  const t = centerX / vw;
  const clampedT = Math.max(0, Math.min(1, t));
  const sagScale = stageH / 610;
  const y = (26 + 192 * clampedT * (1 - clampedT)) * sagScale;
  const x = centerX - cardW * 0.5;
  const tangentDeg = (0.5 - clampedT) * (isMobile ? 7 : 9);
  const rotate = baseTilt + tangentDeg + swingVelocity * 0.18;
  const distFromCenter = Math.abs(t - 0.5);
  const scale = Math.max(0.92, 1.01 - distFromCenter * 0.1);
  const opacity = t < -0.42 || t > 1.42 ? 0 : 1;

  return { x, y, scale, rotate, opacity };
}
