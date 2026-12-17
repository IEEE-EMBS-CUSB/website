import {
  createImageUrlBuilder,
  isImageWithAsset,
  type SanityImageLike,
} from "@sanity/image-url";
import type { MediaAsset } from "@/lib/cms/types";
import { getSanityProjectId, SANITY_DATASET } from "./env";

export interface SanityImageAssetMeta {
  _id?: string | null;
  url?: string | null;
  metadata?: {
    dimensions?: {
      width?: number | null;
      height?: number | null;
    } | null;
  } | null;
}

export interface SanityImageField extends SanityImageLike {
  asset?: SanityImageAssetMeta | { _ref: string } | null;
  alt?: string | null;
  caption?: string | null;
}

export function hotspotToObjectPosition(
  hotspot?: SanityImageField["hotspot"]
): string | undefined {
  if (
    !hotspot ||
    typeof hotspot.x !== "number" ||
    typeof hotspot.y !== "number"
  ) {
    return undefined;
  }
  const x = Math.round(Math.min(1, Math.max(0, hotspot.x)) * 100);
  const y = Math.round(Math.min(1, Math.max(0, hotspot.y)) * 100);
  return `${x}% ${y}%`;
}

export function urlForImage(
  image: SanityImageField | null | undefined,
  options?: {
    width?: number;
    height?: number;
    quality?: number;
    fit?: "max" | "crop";
  }
): string | null {
  if (!image || !isImageWithAsset(image)) {
    return null;
  }

  const projectId = getSanityProjectId();
  if (!projectId) {
    const directUrl =
      "url" in image.asset && typeof image.asset.url === "string"
        ? image.asset.url
        : null;
    return directUrl;
  }

  try {
    let builder = createImageUrlBuilder({
      projectId,
      dataset: SANITY_DATASET,
    })
      .image(image)
      .auto("format")
      .fit(options?.fit ?? "max");

    if (options?.width) {
      builder = builder.width(options.width);
    }
    if (options?.height) {
      builder = builder.height(options.height);
    }
    if (options?.quality) {
      builder = builder.quality(options.quality);
    }

    return builder.url();
  } catch {
    return null;
  }
}

export function getImageDimensions(
  image: SanityImageField | null | undefined
): { width?: number; height?: number } {
  if (!image?.asset || !("metadata" in image.asset)) {
    return {};
  }
  const dims = image.asset.metadata?.dimensions;
  return {
    width: typeof dims?.width === "number" ? dims.width : undefined,
    height: typeof dims?.height === "number" ? dims.height : undefined,
  };
}

export function resolveMediaAsset(
  image: SanityImageField | null | undefined,
  options?: {
    width?: number;
    quality?: number;
    fallback?: MediaAsset;
    fallbackAlt?: string;
  }
): MediaAsset | null {
  const src = urlForImage(image, {
    width: options?.width,
    quality: options?.quality,
  });

  if (!src) {
    return options?.fallback ?? null;
  }

  const dims = getImageDimensions(image);
  const objectPosition =
    hotspotToObjectPosition(image?.hotspot) ?? options?.fallback?.objectPosition;

  return {
    src,
    alt: image?.alt?.trim() || options?.fallback?.alt || options?.fallbackAlt || "",
    width: dims.width ?? options?.fallback?.width,
    height: dims.height ?? options?.fallback?.height,
    objectPosition,
  };
}
