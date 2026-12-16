import type { Metadata } from "next";
import Link from "next/link";
import { Calendar, Crown } from "lucide-react";
import { CommitteeLeadersShowcase } from "@/components/data-display/committee-leaders-showcase";
import { LeaderboardNav } from "@/components/data-display/leaderboard-nav";
import { EmptyState } from "@/components/states/empty-state";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { formatDisplayDate } from "@/lib/format";
import { fetchPublicLeaderboards } from "@/lib/leaderboards-api";
import { cn } from "@/lib/utils";
import type { MonthKey } from "@/types";

export const metadata: Metadata = {
  title: "Leaderboard",
  description:
    "Published monthly committee leaders and per-committee leaderboard standings for IEEE EMBS CUSB.",
};

interface LeaderboardsPageProps {
  searchParams: Promise<{ month?: string }>;
}

export default async function LeaderboardsPage({
  searchParams,
}: LeaderboardsPageProps) {
  const { month: requestedMonth } = await searchParams;

  const data = await fetchPublicLeaderboards(requestedMonth);
  const { committees, publishedMonths: months, leaders: spotlights } = data;

  const activeMonth = (requestedMonth ?? months[0]?.month ?? "") as MonthKey;
  const publishedOption = requestedMonth
    ? months.find((m) => m.month === requestedMonth)
    : months[0];
  const rankedCommitteeCount = spotlights.filter(
    (item) => item.leader !== null
  ).length;

  return (
    <main id="main-content" className="flex-1">
      <div className="mx-auto max-w-6xl px-4 pt-24 pb-10 sm:px-6 desktop:pt-28 desktop:pb-12">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-border pb-5">
          <div>
            <h1 className="font-heading text-2xl font-bold text-[#002855] sm:text-3xl">
              Committee Leaders
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Top-ranked member in each committee. Select any committee to view
              its full monthly standings.
            </p>
          </div>

          {publishedOption && spotlights.length > 0 && (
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
                {rankedCommitteeCount} committees ranked
              </Badge>
            </div>
          )}
        </div>

        <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-4 xl:col-span-3">
            <LeaderboardNav
              committees={committees}
              months={months}
              activeMonth={publishedOption?.month ?? activeMonth}
            />
          </div>

          <div className="space-y-4 lg:col-span-8 xl:col-span-9">
            {publishedOption && spotlights.length > 0 ? (
              <div className="rounded-lg border border-border bg-white p-5 sm:p-6">
                <CommitteeLeadersShowcase
                  spotlights={spotlights}
                  monthLabel={publishedOption.monthLabel}
                  month={publishedOption.month}
                  embedded
                />
              </div>
            ) : (
              <EmptyState
                title="Leaderboard not published for this month"
                description="Only published monthly leaderboards are publicly visible. Select a published month from the navigation panel to view committee standings."
                action={
                  months.length > 0 ? (
                    <Link
                      href="/leaderboards"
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
