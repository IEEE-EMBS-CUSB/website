import type { Metadata } from "next";
import Link from "next/link";
import { Calendar, Crown } from "lucide-react";
import { CommitteeLeadersShowcase } from "@/components/data-display/committee-leaders-showcase";
import { LeaderboardAudienceSwitcher } from "@/components/data-display/leaderboard-audience-switcher";
import { LeaderboardNav } from "@/components/data-display/leaderboard-nav";
import { EmptyState } from "@/components/states/empty-state";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { formatDisplayDate } from "@/lib/format";
import {
  buildLeaderboardHref,
  fetchPublicLeaderboards,
  parseLeaderboardAudience,
} from "@/lib/leaderboards-api";
import { cn } from "@/lib/utils";
import type { MonthKey } from "@/types";

export const metadata: Metadata = {
  title: "Leaderboard",
  description:
    "Published monthly committee leaders, workshop attendee leaders, and per-committee standings for IEEE EMBS CUSB.",
};

interface LeaderboardsPageProps {
  searchParams: Promise<{ month?: string; audience?: string }>;
}

export default async function LeaderboardsPage({
  searchParams,
}: LeaderboardsPageProps) {
  const { month: requestedMonth, audience: requestedAudience } =
    await searchParams;
  const audience = parseLeaderboardAudience(requestedAudience);
  const isAttendees = audience === "attendees";

  const data = await fetchPublicLeaderboards(requestedMonth, audience);
  const { committees, publishedMonths: months, leaders: spotlights } = data;

  const activeMonth = (requestedMonth ?? months[0]?.month ?? "") as MonthKey;
  const publishedOption = requestedMonth
    ? months.find((m) => m.month === requestedMonth)
    : months[0];

  const visibleSpotlights = isAttendees
    ? spotlights.filter((item) => item.leader !== null)
    : spotlights;
  const navCommittees = isAttendees
    ? visibleSpotlights.map((item) => item.committee)
    : committees;
  const rankedCommitteeCount = visibleSpotlights.filter(
    (item) => item.leader !== null
  ).length;
  const latestHref = buildLeaderboardHref("/leaderboards", { audience });

  return (
    <main id="main-content" className="flex-1">
      <div className="mx-auto max-w-6xl px-4 pt-24 pb-10 sm:px-6 desktop:pt-28 desktop:pb-12">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5">
          <div>
            <h1 className="font-heading text-2xl font-bold text-[#002855] sm:text-3xl">
              {isAttendees ? "Workshop Leaders" : "Committee Leaders"}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              {isAttendees
                ? "Top-ranked attendee in each workshop. Select any workshop to view its full monthly standings."
                : "Top-ranked member in each committee. Select any committee to view its full monthly standings."}
            </p>
          </div>

          {publishedOption && visibleSpotlights.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <Badge
                variant="secondary"
                className="gap-1.5 bg-[#ebf3f8] font-medium text-[#002855]"
              >
                <Calendar
                  className="h-3.5 w-3.5 text-[#00629b]"
                  aria-hidden="true"
                />
                Published {formatDisplayDate(publishedOption.publishedAt)}
              </Badge>
              <Badge variant="outline" className="gap-1.5 font-medium">
                <Crown
                  className="h-3.5 w-3.5 text-[#772583]"
                  aria-hidden="true"
                />
                {isAttendees
                  ? `${rankedCommitteeCount} ${rankedCommitteeCount === 1 ? "workshop" : "workshops"} ranked`
                  : `${rankedCommitteeCount} committees ranked`}
              </Badge>
            </div>
          )}
        </div>

        <LeaderboardAudienceSwitcher audience={audience} target="overview" />

        <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-4 xl:col-span-3">
            <LeaderboardNav
              committees={navCommittees}
              months={months}
              activeMonth={publishedOption?.month ?? activeMonth}
              audience={audience}
            />
          </div>

          <div className="space-y-4 lg:col-span-8 xl:col-span-9">
            {publishedOption && visibleSpotlights.length > 0 ? (
              <div className="rounded-lg border border-border bg-white p-5 sm:p-6">
                <CommitteeLeadersShowcase
                  spotlights={visibleSpotlights}
                  monthLabel={publishedOption.monthLabel}
                  month={publishedOption.month}
                  embedded
                  audience={audience}
                />
              </div>
            ) : (
              <EmptyState
                title={
                  isAttendees
                    ? "Workshop leaderboard not published for this month"
                    : "Leaderboard not published for this month"
                }
                description={
                  isAttendees
                    ? "Only published monthly workshop leaderboards are publicly visible. Select a published month from the navigation panel to view workshop standings."
                    : "Only published monthly leaderboards are publicly visible. Select a published month from the navigation panel to view committee standings."
                }
                action={
                  months.length > 0 ? (
                    <Link
                      href={latestHref}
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
