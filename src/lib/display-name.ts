const COMPOUND_SURNAME_PREFIXES = new Set([
  "el",
  "al",
  "abd",
  "abdel",
  "abdul",
  "abu",
  "ben",
  "bin",
  "ibn",
]);

/**
 * Formats a person's full name for compact UI display while preserving their full
 * legal name in `title` tooltips.
 */
export function formatDisplayName(fullName: string | null | undefined): string {
  const normalized = (fullName ?? "").trim().replace(/\s+/g, " ");
  if (!normalized) return "";

  const parts = normalized.split(" ");
  if (parts.length <= 3) return normalized;

  const secondToLast = parts[parts.length - 2].toLowerCase();
  if (COMPOUND_SURNAME_PREFIXES.has(secondToLast)) {
    if (parts.length === 4) {
      return normalized;
    }
    return `${parts[0]} ${parts[1]} ${parts[parts.length - 2]} ${parts[parts.length - 1]}`;
  }

  return `${parts[0]} ${parts[1]} ${parts[parts.length - 1]}`;
}

/**
 * Returns the full legal name for an HTML `title` tooltip only when
 * `formatDisplayName` shortened it.
 */
export function getFullNameTitle(
  fullName: string | null | undefined
): string | undefined {
  const normalized = (fullName ?? "").trim().replace(/\s+/g, " ");
  if (!normalized) return undefined;
  return formatDisplayName(normalized) !== normalized ? normalized : undefined;
}
