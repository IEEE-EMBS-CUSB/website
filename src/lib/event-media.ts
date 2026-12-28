import type { EventHeroLayout } from "@/lib/cms/types";

export const POSTER_ASPECT_THRESHOLD = 1.15;

export function isPosterDimensions(
  width?: number | null,
  height?: number | null
): boolean {
  if (
    typeof width !== "number" ||
    typeof height !== "number" ||
    !Number.isFinite(width) ||
    !Number.isFinite(height) ||
    width <= 0 ||
    height <= 0
  ) {
    return false;
  }
  return width / height <= POSTER_ASPECT_THRESHOLD;
}

export function resolveEventHeroLayout(input: {
  layout?: EventHeroLayout | null;
  width?: number | null;
  height?: number | null;
}): "poster" | "full-bleed" {
  if (input.layout === "poster") return "poster";
  if (input.layout === "full-bleed") return "full-bleed";
  return isPosterDimensions(input.width, input.height)
    ? "poster"
    : "full-bleed";
}
