import { draftMode } from "next/headers";
import { createClient, type QueryParams, type SanityClient } from "next-sanity";
import {
  getSanityProjectId,
  isSanityConfigured,
  SANITY_API_VERSION,
  SANITY_DATASET,
} from "./env";

let cachedClient: SanityClient | null = null;
let cachedProjectId: string | null = null;

export function getSanityClient(): SanityClient | null {
  const projectId = getSanityProjectId();
  if (!projectId) return null;

  if (!cachedClient || cachedProjectId !== projectId) {
    cachedProjectId = projectId;
    // Use the origin API (`useCdn: false`) because Next.js ISR + tag revalidation
    // already caches responses at the edge; this prevents re-caching stale CDN
    // responses immediately after a Sanity publish webhook fires.
    cachedClient = createClient({
      projectId,
      dataset: SANITY_DATASET,
      apiVersion: SANITY_API_VERSION,
      useCdn: false,
      perspective: "published",
    });
  }

  return cachedClient;
}

export async function isDraftModeEnabled(): Promise<boolean> {
  try {
    const mode = await draftMode();
    return mode.isEnabled;
  } catch {
    // Called outside a Next.js request context (e.g. build-time static generation or unit tests)
    return false;
  }
}

export interface SanityFetchOptions {
  query: string;
  params?: QueryParams;
  tags: readonly string[];
  revalidate?: number | false;
}

/**
 * Fetches Sanity data with Next.js tag-based ISR caching for published traffic,
 * or live uncached draft documents when Next.js Draft Mode is active (Sanity
 * Presentation Tool). Returns `null` when Sanity is unconfigured, running in
 * unit tests, or unreachable so callers fall back cleanly to local defaults.
 */
export async function sanityFetch<T>({
  query,
  params = {},
  tags,
  revalidate = 3600,
}: SanityFetchOptions): Promise<T | null> {
  if (!isSanityConfigured()) {
    return null;
  }

  const client = getSanityClient();
  if (!client) {
    return null;
  }

  const isDraft = await isDraftModeEnabled();
  const readToken = process.env.SANITY_API_READ_TOKEN?.trim();

  if (isDraft && readToken) {
    try {
      return await client.fetch<T>(query, params, {
        token: readToken,
        perspective: "drafts",
        useCdn: false,
        stega: false,
        cache: "no-store",
      });
    } catch (error) {
      console.warn(
        `[sanityFetch] Draft fetch failed, falling back to published/defaults:`,
        error instanceof Error ? error.message : error
      );
      return null;
    }
  }

  const isDev = process.env.NODE_ENV === "development";

  try {
    return await client.fetch<T>(
      query,
      params,
      isDev
        ? { cache: "no-store" }
        : {
            next: {
              revalidate,
              tags: [...tags],
            },
          }
    );
  } catch (error) {
    console.warn(
      `[sanityFetch] Falling back to local defaults after fetch error:`,
      error instanceof Error ? error.message : error
    );
    return null;
  }
}
