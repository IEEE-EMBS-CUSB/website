const HEX_6_PATTERN = /^#([0-9a-fA-F]{6})$/;

export const DEFAULT_BANNER_GRADIENT_HEX = "#001630";

export function parseBannerRgb(hex?: string | null): {
  hex: string;
  r: number;
  g: number;
  b: number;
} {
  const match = hex?.trim().match(HEX_6_PATTERN);
  const safeHex = match ? `#${match[1].toLowerCase()}` : DEFAULT_BANNER_GRADIENT_HEX;
  const r = parseInt(safeHex.slice(1, 3), 16);
  const g = parseInt(safeHex.slice(3, 5), 16);
  const b = parseInt(safeHex.slice(5, 7), 16);
  return { hex: safeHex, r, g, b };
}

export function buildPageBannerScrim(
  direction: "bottom" | "left" | undefined,
  gradientColor?: string | null
): { backgroundColor: string; backgroundImage: string } {
  const { hex, r, g, b } = parseBannerRgb(gradientColor);

  if (direction === "left") {
    return {
      backgroundColor: hex,
      backgroundImage: `linear-gradient(105deg, rgba(${r},${g},${b},0.94) 0%, rgba(${r},${g},${b},0.82) 44%, rgba(${r},${g},${b},0.24) 82%, rgba(${r},${g},${b},0.12) 100%)`,
    };
  }

  return {
    backgroundColor: hex,
    backgroundImage: `linear-gradient(180deg, rgba(${r},${g},${b},0.28) 0%, rgba(${r},${g},${b},0.46) 44%, rgba(${r},${g},${b},0.92) 82%, rgba(${r},${g},${b},0.98) 100%)`,
  };
}

export function buildEventHeroScrims(gradientColor?: string | null): {
  backgroundColor: string;
  vertical: string;
  horizontal: string;
} {
  const { hex, r, g, b } = parseBannerRgb(gradientColor);

  return {
    backgroundColor: hex,
    vertical: `linear-gradient(180deg, rgba(${r},${g},${b},0.62) 0%, rgba(${r},${g},${b},0.26) 38%, rgba(${r},${g},${b},0.88) 100%)`,
    horizontal: `linear-gradient(104deg, rgba(${r},${g},${b},0.88) 0%, rgba(${r},${g},${b},0.52) 48%, transparent 84%)`,
  };
}
