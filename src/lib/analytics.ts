const GA4_MEASUREMENT_ID_PATTERN = /^G-[A-Z0-9]+$/i;

export function getGaMeasurementId(options?: {
  isDraftMode?: boolean;
}): string | null {
  if (options?.isDraftMode) {
    return null;
  }

  const configured = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID?.trim();
  if (!configured || !GA4_MEASUREMENT_ID_PATTERN.test(configured)) {
    return null;
  }

  return configured;
}
