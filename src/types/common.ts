export type MonthKey = `${number}-${string}`;

export type CommitteeTrack = "technical" | "non_technical";

export interface Committee {
  id: string;
  slug: string;
  name: string;
  shortName: string;
  track: CommitteeTrack;
  trackId?: string | null;
  trackSlug?: string | null;
  trackName?: string | null;
  trackSortOrder?: number | null;
  description: string;
}
