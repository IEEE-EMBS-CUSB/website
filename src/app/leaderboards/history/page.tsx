import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Calendar, Users } from "lucide-react";
import { LeaderboardAudienceSwitcher } from "@/components/data-display/leaderboard-audience-switcher";
import { LeaderboardNav } from "@/components/data-display/leaderboard-nav";
import { EmptyState } from "@/components/states/empty-state";
import { formatDisplayDate } from "@/lib/format";
import {
  buildLeaderboardHref,
  fetchPublicLeaderboardHistory,
  fetchPublicLeaderboards,
  parseLeaderboardAudience,
} from "@/lib/leaderboards-api";
import type { MonthKey } from "@/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Previous months leaderboards",
  description:
    "Archive of published monthly member and workshop attendee leaderboards for IEEE EMBS CUSB.",
};

interface LeaderboardHistoryPageProps {
  searchParams?: Promise<{ audience?: string }>;
}

export default async function LeaderboardHistoryPage({
  searchParams,
}: LeaderboardHistoryPageProps = {}) {
  const resolvedSearchParams = searchParams ? await searchParams : undefined;
  const audience = parseLeaderboardAudience(resolvedSearchParams?.audience);
  const isAttendees = audience === "attendees";

  const [overview, historyData] = await Promise.all([
    fetchPublicLeaderboards(undefined, audience),
    fetchPublicLeaderboardHistory(audience),
  ]);

  const { committees, publishedMonths: months, leaders: spotlights } = overview;
  const history = historyData.months;
  const latestMonth = (months[0]?.month ?? "") as MonthKey;
  const navCommittees = isAttendees
    ? spotlights
        .filter((item) => item.leader !== null)
        .map((item) => item.committee)
    : committees;

  return (
    <main id="main-content" className="flex-1">
      <div className="mx-auto max-w-6xl px-4 pt-24 pb-10 sm:px-6 desktop:pt-28 desktop:pb-12">
        <div className="mb-6 border-b border-border pb-5">
          <h1 className="font-heading text-2xl font-bold text-[#002855] sm:text-3xl">
            Previous months
          </h1>
        </div>

        <LeaderboardAudienceSwitcher audience={audience} target="history" />

        <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-4 xl:col-span-3">
            <LeaderboardNav
              committees={navCommittees}
              months={months}
              activeMonth={latestMonth}
              isHistoryPage={true}
              audience={audience}
            />
          </div>

          <div className="space-y-4 lg:col-span-8 xl:col-span-9">
            {history.length === 0 ? (
              <EmptyState
                title="No archived months yet"
                description={
                  isAttendees
                    ? "Published monthly workshop leaderboards will appear here once released."
                    : "Published monthly leaderboards will appear here once released."
                }
              />
            ) : (
              <div className="divide-y divide-border overflow-hidden rounded-lg border border-border bg-white">
                {history.map((item, index) => (
                  <div
                    key={item.month}
                    className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="space-y-2">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h2 className="font-heading text-lg font-bold text-[#002855]">
                          {item.monthLabel}
                        </h2>
                        {index === 0 && (
                          <span className="rounded-md bg-[#f5edf7] px-2 py-0.5 text-xs font-semibold text-[#5a1b63]">
                            Latest published
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                        <span className="inline-flex items-center gap-1">
                          <Calendar
                            className="h-3.5 w-3.5"
                            aria-hidden="true"
                          />
                          Published {formatDisplayDate(item.publishedAt)}
                        </span>
                        <span className="inline-flex items-center gap-1 tabular-nums">
                          <Users className="h-3.5 w-3.5" aria-hidden="true" />
                          {isAttendees
                            ? `${item.committeeCount} ${item.committeeCount === 1 ? "workshop" : "workshops"} represented · ${item.totalRankedMembers} ranked attendees`
                            : `${item.committeeCount} committees represented · ${item.totalRankedMembers} ranked members`}
                        </span>
                      </div>
                    </div>

                    <Link
                      href={buildLeaderboardHref("/leaderboards", {
                        audience,
                        month: item.month,
                      })}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-[#00629b]/30 bg-[#ebf3f8]/50 px-3.5 py-2 text-sm font-semibold text-[#002855] transition-colors hover:bg-[#ebf3f8]"
                    >
                      {isAttendees
                        ? "View workshop leaders"
                        : "View committee leaders"}
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
