import { LeaderboardLoadingState } from "@/components/states/loading-state";

export default function LeaderboardsLoading() {
  return (
    <main id="main-content" className="flex-1">
      <div className="mx-auto max-w-6xl px-4 pt-24 pb-10 sm:px-6 desktop:pt-28 desktop:pb-12">
        <LeaderboardLoadingState />
      </div>
    </main>
  );
}
