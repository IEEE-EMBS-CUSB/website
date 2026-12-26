import Link from "next/link";
import { GraduationCap, Users } from "lucide-react";
import { buildLeaderboardHref } from "@/lib/leaderboards-api";
import { cn } from "@/lib/utils";
import type { LeaderboardAudience } from "@/types";

interface LeaderboardAudienceSwitcherProps {
  audience: LeaderboardAudience;
  target?: "overview" | "history";
}

export function LeaderboardAudienceSwitcher({
  audience,
  target = "overview",
}: LeaderboardAudienceSwitcherProps) {
  const basePath =
    target === "history" ? "/leaderboards/history" : "/leaderboards";
  const membersHref = buildLeaderboardHref(basePath, { audience: "members" });
  const attendeesHref = buildLeaderboardHref(basePath, {
    audience: "attendees",
  });

  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-white px-3.5 py-2.5">
      <p className="min-w-0 text-xs text-muted-foreground">
        <span className="font-semibold text-[#002855]">Leaderboard:</span>{" "}
        {audience === "attendees"
          ? "Workshop attendee standings ranked independently per workshop"
          : "Chapter member standings ranked per committee"}
      </p>

      <nav
        aria-label="Leaderboard audience"
        className="grid w-full grid-cols-2 rounded-lg border border-border bg-[#f8f9fb] p-0.5 sm:inline-flex sm:w-auto sm:shrink-0"
      >
        <Link
          href={membersHref}
          aria-current={audience === "members" ? "page" : undefined}
          className={cn(
            "inline-flex min-h-10 items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors sm:min-h-8",
            audience === "members"
              ? "bg-[#772583] text-white"
              : "text-foreground/80 hover:bg-[#f5edf7] hover:text-[#5a1b63]"
          )}
        >
          <Users className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Chapter Members</span>
        </Link>
        <Link
          href={attendeesHref}
          aria-current={audience === "attendees" ? "page" : undefined}
          className={cn(
            "inline-flex min-h-10 items-center justify-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors sm:min-h-8",
            audience === "attendees"
              ? "bg-[#772583] text-white"
              : "text-foreground/80 hover:bg-[#f5edf7] hover:text-[#5a1b63]"
          )}
        >
          <GraduationCap className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Workshop Attendees</span>
        </Link>
      </nav>
    </div>
  );
}
