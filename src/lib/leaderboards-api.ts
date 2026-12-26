import { PORTAL_URL } from "@/lib/site";
import type {
  Committee,
  CommitteeLeaderEntry,
  CommitteeLeaderSpotlight,
  LeaderboardAudience,
  LeaderboardEntry,
  LeaderboardHistorySummary,
  MonthlyLeaderboard,
  MonthKey,
  PublishedMonthOption,
} from "@/types";

const MONTH_KEY_PATTERN = /^\d{4}-(0[1-9]|1[0-2])$/;

interface PublicCommitteeDto {
  slug: string;
  name: string;
  shortName: string;
  track: "technical" | "non_technical";
  trackSlug: string;
  trackName: string;
  trackSortOrder: number;
  description: string;
}

interface PublicPublishedMonthDto {
  month: MonthKey;
  monthLabel: string;
  publishedAt: string;
}

interface PublicCommitteeLeaderDto {
  memberName: string;
  monthlyScore: number;
}

interface PublicCommitteeLeaderSpotlightDto {
  committee: PublicCommitteeDto;
  month: MonthKey;
  monthLabel: string;
  leader: PublicCommitteeLeaderDto | null;
  leaders?: PublicCommitteeLeaderDto[];
}

interface PublicLeaderboardEntryDto {
  rank: number;
  previousRank: number | null;
  memberName: string;
  committeeSlug: string;
  committeeName: string;
  monthlyScore: number;
}

interface PublicLeaderboardsResponseDto {
  seasonLabel: string;
  month: MonthKey | null;
  monthLabel: string | null;
  publishedAt: string | null;
  publishedMonths: PublicPublishedMonthDto[];
  leaders: PublicCommitteeLeaderSpotlightDto[];
  committees: PublicCommitteeDto[];
}

interface PublicCommitteeStandingsResponseDto {
  seasonLabel: string;
  month: MonthKey;
  monthLabel: string;
  publishedAt: string;
  publishedMonths: PublicPublishedMonthDto[];
  committee: PublicCommitteeDto;
  entries: PublicLeaderboardEntryDto[];
}

interface PublicHistoryResponseDto {
  seasonLabel: string;
  months: LeaderboardHistorySummary[];
}

export interface PublicLeaderboardsData {
  seasonLabel: string;
  month: MonthKey | null;
  monthLabel: string | null;
  publishedAt: string | null;
  publishedMonths: PublishedMonthOption[];
  leaders: CommitteeLeaderSpotlight[];
  committees: Committee[];
}

export interface PublicCommitteeLeaderboardData {
  seasonLabel: string;
  publishedMonths: PublishedMonthOption[];
  leaderboard: MonthlyLeaderboard;
}

export interface PublicLeaderboardHistoryData {
  seasonLabel: string;
  months: LeaderboardHistorySummary[];
}

export function isValidMonthKey(value: string): value is MonthKey {
  return MONTH_KEY_PATTERN.test(value);
}

export function parseLeaderboardAudience(
  value?: string | string[] | null
): LeaderboardAudience {
  const raw = Array.isArray(value) ? value[0] : value;
  return raw === "attendees" ? "attendees" : "members";
}

export function buildLeaderboardHref(
  path: string,
  options?: { month?: string | null; audience?: LeaderboardAudience }
): string {
  const params = new URLSearchParams();
  if (options?.audience === "attendees") {
    params.set("audience", "attendees");
  }
  const month = options?.month?.trim();
  if (month) {
    params.set("month", month);
  }
  const query = params.toString();
  return query ? `${path}?${query}` : path;
}

function getPortalApiBaseUrl(): string {
  const configured =
    process.env.PORTAL_API_URL ?? process.env.NEXT_PUBLIC_PORTAL_API_URL;
  return (configured?.trim() || PORTAL_URL).replace(/\/+$/, "");
}

function mapCommittee(dto: PublicCommitteeDto): Committee {
  return {
    id: dto.slug,
    slug: dto.slug,
    name: dto.name,
    shortName: dto.shortName,
    track: dto.track,
    trackSlug: dto.trackSlug || null,
    trackName: dto.trackName || null,
    trackSortOrder: dto.trackSortOrder,
    description: dto.description,
  };
}

function mapLeader(dto: PublicCommitteeLeaderDto): CommitteeLeaderEntry {
  return {
    memberName: dto.memberName,
    role: "",
    monthlyScore: dto.monthlyScore,
  };
}

function mapSpotlight(
  dto: PublicCommitteeLeaderSpotlightDto
): CommitteeLeaderSpotlight {
  const rawLeaders =
    dto.leaders && dto.leaders.length > 0
      ? dto.leaders
      : dto.leader
        ? [dto.leader]
        : [];
  const leaders = rawLeaders.map(mapLeader);

  return {
    committee: mapCommittee(dto.committee),
    month: dto.month,
    monthLabel: dto.monthLabel,
    leader: leaders[0] ?? null,
    leaders,
  };
}

function mapEntry(
  dto: PublicLeaderboardEntryDto,
  index: number
): LeaderboardEntry {
  return {
    rank: dto.rank,
    previousRank: dto.previousRank,
    memberId: `${dto.committeeSlug}-${dto.rank}-${index}-${dto.memberName}`,
    memberName: dto.memberName,
    committeeSlug: dto.committeeSlug,
    committeeName: dto.committeeName,
    role: "",
    monthlyScore: dto.monthlyScore,
  };
}

async function fetchJson<T>(
  url: string,
  allowNotFound = false
): Promise<T | null> {
  const response = await fetch(url, {
    headers: { Accept: "application/json" },
    next: { revalidate: 60 },
  });

  if (allowNotFound && response.status === 404) {
    return null;
  }

  if (!response.ok) {
    throw new Error(
      `Portal leaderboards request failed (${response.status}) for ${url}`
    );
  }

  return (await response.json()) as T;
}

export async function fetchPublicLeaderboards(
  month?: string,
  audience: LeaderboardAudience = "members"
): Promise<PublicLeaderboardsData> {
  const baseUrl = getPortalApiBaseUrl();
  const hasMonthParam = Boolean(month && month.trim().length > 0);
  const validMonth = hasMonthParam && month && isValidMonthKey(month);

  const url = buildLeaderboardHref(`${baseUrl}/api/public/leaderboards`, {
    audience,
    month: validMonth ? month : undefined,
  });
  const data = await fetchJson<PublicLeaderboardsResponseDto>(url);

  if (!data) {
    throw new Error("Portal leaderboards endpoint returned an empty response.");
  }

  if (hasMonthParam && !validMonth) {
    return {
      seasonLabel: data.seasonLabel,
      month: month as MonthKey,
      monthLabel: null,
      publishedAt: null,
      publishedMonths: data.publishedMonths,
      leaders: [],
      committees: data.committees.map(mapCommittee),
    };
  }

  return {
    seasonLabel: data.seasonLabel,
    month: data.month,
    monthLabel: data.monthLabel,
    publishedAt: data.publishedAt,
    publishedMonths: data.publishedMonths,
    leaders: data.leaders.map(mapSpotlight),
    committees: data.committees.map(mapCommittee),
  };
}

export async function fetchPublicCommitteeLeaderboard(
  slug: string,
  month?: string,
  audience: LeaderboardAudience = "members"
): Promise<PublicCommitteeLeaderboardData | null> {
  const hasMonthParam = Boolean(month && month.trim().length > 0);
  if (hasMonthParam && (!month || !isValidMonthKey(month))) {
    return null;
  }

  const baseUrl = getPortalApiBaseUrl();
  const url = buildLeaderboardHref(
    `${baseUrl}/api/public/leaderboards/committees/${encodeURIComponent(slug)}`,
    { audience, month }
  );
  const data = await fetchJson<PublicCommitteeStandingsResponseDto>(url, true);

  if (!data) {
    return null;
  }

  return {
    seasonLabel: data.seasonLabel,
    publishedMonths: data.publishedMonths,
    leaderboard: {
      month: data.month,
      monthLabel: data.monthLabel,
      status: "published",
      publishedAt: data.publishedAt,
      scope: "committee",
      committee: mapCommittee(data.committee),
      entries: data.entries.map(mapEntry),
    },
  };
}

export async function fetchPublicLeaderboardHistory(
  audience: LeaderboardAudience = "members"
): Promise<PublicLeaderboardHistoryData> {
  const baseUrl = getPortalApiBaseUrl();
  const url = buildLeaderboardHref(
    `${baseUrl}/api/public/leaderboards/history`,
    { audience }
  );
  const data = await fetchJson<PublicHistoryResponseDto>(url);

  if (!data) {
    throw new Error("Portal leaderboard history endpoint returned an empty response.");
  }

  return {
    seasonLabel: data.seasonLabel,
    months: data.months,
  };
}
