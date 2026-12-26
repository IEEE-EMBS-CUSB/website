import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, Trophy } from "lucide-react";
import { LeaderboardAudienceSwitcher } from "@/components/data-display/leaderboard-audience-switcher";
import { LeaderboardNav } from "@/components/data-display/leaderboard-nav";
import { RankingTable } from "@/components/data-display/ranking-table";
import { EmptyState } from "@/components/states/empty-state";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { resolveCommitteeTrackMeta } from "@/lib/committee-catalog";
import { formatDisplayDate } from "@/lib/format";
import {
  buildLeaderboardHref,
  fetchPublicCommitteeLeaderboard,
  fetchPublicLeaderboards,
  parseLeaderboardAudience,
} from "@/lib/leaderboards-api";
import { cn } from "@/lib/utils";
import type { MonthKey } from "@/types";

interface CommitteeLeaderboardPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ month?: string; audience?: string }>;
}

export async function generateMetadata({
  params,
  searchParams,
}: CommitteeLeaderboardPageProps): Promise<Metadata> {
  const [{ slug }, resolvedSearchParams] = await Promise.all([
    params,
    searchParams,
  ]);
  const audience = parseLeaderboardAudience(resolvedSearchParams.audience);
  const { committees } = await fetchPublicLeaderboards(undefined, audience);
  const committee = committees.find((c) => c.slug === slug);

  if (!committee) {
    return { title: "Committee not found" };
  }

  if (audience === "attendees") {
    return {
      title: `${committee.name} workshop leaderboard`,
      description: `Published monthly workshop attendee standings for ${committee.name} at IEEE EMBS CUSB.`,
    };
  }

  return {
    title: `${committee.name} leaderboard`,
    description: `Published top 10 monthly standings for the ${committee.name} committee at IEEE EMBS CUSB.`,
  };
}

export default async function CommitteeLeaderboardPage({
  params,
  searchParams,
}: CommitteeLeaderboardPageProps) {
  const [{ slug }, { month: requestedMonth, audience: requestedAudience }] =
    await Promise.all([params, searchParams]);
  const audience = parseLeaderboardAudience(requestedAudience);
  const isAttendees = audience === "attendees";

  const [overview, standingsResult] = await Promise.all([
    fetchPublicLeaderboards(requestedMonth, audience),
    fetchPublicCommitteeLeaderboard(slug, requestedMonth, audience),
  ]);

  const { committees, publishedMonths: months, leaders: spotlights } = overview;
  const committee =
    standingsResult?.leaderboard.committee ??
    committees.find((c) => c.slug === slug);

  if (!committee) {
    notFound();
  }

  const leaderboard = standingsResult?.leaderboard ?? null;
  const activeMonth = (requestedMonth ?? months[0]?.month ?? "") as MonthKey;
  const backMonth = leaderboard?.month ?? activeMonth;
  const trackMeta = resolveCommitteeTrackMeta(committee);

  const navCommittees = isAttendees
    ? (() => {
        const ranked = spotlights
          .filter((item) => item.leader !== null)
          .map((item) => item.committee);
        return ranked.some((c) => c.slug === committee.slug)
          ? ranked
          : [...ranked, committee];
      })()
    : committees;

  const backHref = buildLeaderboardHref("/leaderboards", {
    audience,
    month: backMonth || undefined,
  });
  const latestCommitteeHref = buildLeaderboardHref(
    `/leaderboards/committees/${committee.slug}`,
    { audience }
  );
  const hasEntries = Boolean(leaderboard && leaderboard.entries.length > 0);

  return (
    <main id="main-content" className="flex-1">
      <div className="mx-auto max-w-6xl px-4 pt-24 pb-10 sm:px-6 desktop:pt-28 desktop:pb-12">
        <div className="mb-6 space-y-4 border-b border-border pb-6">
          <Link
            href={backHref}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#00629b] hover:text-[#002855] hover:underline"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            {isAttendees
              ? "Back to workshop leaders"
              : "Back to committee leaders"}
          </Link>

          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="font-heading text-2xl font-bold text-[#002855] sm:text-3xl">
                  {committee.name}
                </h1>
                <Badge
                  variant="secondary"
                  className={cn(
                    "font-medium",
                    trackMeta.slug === "technical"
                      ? "bg-[#e3f5f6] text-[#007377]"
                      : trackMeta.slug === "creative"
                        ? "bg-[#f5edf7] text-[#5a1b63]"
                        : "bg-[#ebf3f8] text-[#00629b]"
                  )}
                >
                  {trackMeta.name}
                </Badge>
              </div>
              <p className="max-w-2xl text-sm text-muted-foreground">
                {committee.description}
              </p>
            </div>

            {leaderboard && (
              <div className="flex flex-wrap items-center gap-2">
                <Badge
                  variant="secondary"
                  className="gap-1.5 bg-[#ebf3f8] font-medium text-[#002855]"
                >
                  <Calendar
                    className="h-3.5 w-3.5 text-[#00629b]"
                    aria-hidden="true"
                  />
                  Published {formatDisplayDate(leaderboard.publishedAt)}
                </Badge>
                {hasEntries && (
                  <Badge variant="outline" className="gap-1.5 font-medium">
                    <Trophy
                      className="h-3.5 w-3.5 text-[#772583]"
                      aria-hidden="true"
                    />
                    Top {leaderboard.entries.length}
                  </Badge>
                )}
              </div>
            )}
          </div>
        </div>

        <LeaderboardAudienceSwitcher audience={audience} target="overview" />

        <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-4 xl:col-span-3">
            <LeaderboardNav
              committees={navCommittees}
              months={months}
              activeMonth={leaderboard?.month ?? activeMonth}
              activeCommitteeSlug={committee.slug}
              audience={audience}
            />
          </div>

          <div className="space-y-4 lg:col-span-8 xl:col-span-9">
            {leaderboard ? (
              <>
                {hasEntries && (
                  <h2 className="font-heading text-lg font-bold text-[#002855]">
                    {leaderboard.monthLabel} · Top {leaderboard.entries.length}{" "}
                    {isAttendees ? "workshop standings" : "committee standings"}
                  </h2>
                )}
                <RankingTable
                  entries={leaderboard.entries}
                  month={leaderboard.month}
                  showCommittee={false}
                  audience={audience}
                />
              </>
            ) : (
              <EmptyState
                title={
                  isAttendees
                    ? "Workshop standings not published for this month"
                    : "Committee standings not published for this month"
                }
                description={
                  isAttendees
                    ? "Only published monthly workshop leaderboards are publicly visible. Return to the latest published month for this workshop."
                    : "Only published monthly leaderboards are publicly visible. Return to the latest published month for this committee."
                }
                action={
                  months.length > 0 ? (
                    <Link
                      href={latestCommitteeHref}
                      className={cn(
                        buttonVariants({ size: "sm" }),
                        "bg-[#772583] text-white hover:bg-[#5a1b63]"
                      )}
                    >
                      View latest published month
                    </Link>
                  ) : undefined
                }
              />
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
