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
    cachedClient = createClient({
      projectId,
      dataset: SANITY_DATASET,
      apiVersion: SANITY_API_VERSION,
      useCdn: true,
      perspective: "published",
    });
  }

  return cachedClient;
}

export interface SanityFetchOptions {
  query: string;
  params?: QueryParams;
  tags: readonly string[];
  revalidate?: number | false;
}

/**
 * Fetches published Sanity data through the Sanity CDN (`useCdn: true`) with
 * Next.js tag-based ISR caching. Returns `null` when Sanity is unconfigured,
 * running inside unit tests, or unreachable so callers cleanly fall back to
 * local defaults.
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

  try {
    return await client.fetch<T>(query, params, {
      next: {
        revalidate,
        tags: [...tags],
      },
    });
  } catch (error) {
    console.warn(
      `[sanityFetch] Falling back to local defaults after fetch error:`,
      error instanceof Error ? error.message : error
    );
    return null;
  }
}
