export const SANITY_API_VERSION =
  process.env.NEXT_PUBLIC_SANITY_API_VERSION || "2025-02-19";

export const SANITY_DATASET =
  process.env.NEXT_PUBLIC_SANITY_DATASET || "production";

export function getSanityProjectId(): string | null {
  const id = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID?.trim();
  if (!id || id === "your-project-id") {
    return null;
  }
  return id;
}

/**
 * Returns true when live Sanity queries should run.
 * Disabled in unit tests (`VITEST` / `NODE_ENV=test`) so test suites remain
 * deterministic and offline without hitting the Sanity CDN.
 */
export function isSanityConfigured(): boolean {
  if (process.env.VITEST === "true" || process.env.NODE_ENV === "test") {
    return false;
  }
  return getSanityProjectId() !== null;
}
