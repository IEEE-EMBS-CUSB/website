export interface ScrollRunwayBox {
  top: number;
  height: number;
}

export function runwayProgress(
  rectTop: number,
  offsetHeight: number,
  viewportHeight: number
): number {
  const total = offsetHeight - viewportHeight;
  if (total <= 0) return 0;
  return Math.max(0, Math.min(1, -rectTop / total));
}

export function helixScrollOffset(
  scrollY: number,
  runways: readonly ScrollRunwayBox[],
  viewportHeight: number,
  headerHeight = 78
): number {
  let paused = 0;

  for (const runway of runways) {
    if (runway.height <= 0) continue;
    const lockDist = Math.max(
      0,
      runway.height - (viewportHeight - headerHeight)
    );
    const startY = runway.top - headerHeight;
    if (scrollY > startY) {
      paused += Math.min(lockDist, scrollY - startY);
    }
  }

  return Math.max(0, scrollY - paused);
}
