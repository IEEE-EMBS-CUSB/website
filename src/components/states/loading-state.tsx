import { Skeleton } from "@/components/ui/skeleton";

function HeaderBarSkeleton({
  actions = 0,
  subtitle = true,
}: {
  actions?: number;
  subtitle?: boolean;
}) {
  return (
    <div className="flex flex-col gap-3 border-b border-border pb-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="space-y-2">
        <Skeleton className="h-7 w-56 max-w-full" />
        {subtitle && <Skeleton className="h-4 w-80 max-w-full" />}
      </div>
      {actions > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          {Array.from({ length: actions }).map((_, idx) => (
            <Skeleton key={idx} className="h-10 w-32 rounded-md" />
          ))}
        </div>
      )}
    </div>
  );
}

export function TableLoadingState({
  rows = 6,
  columns = 4,
}: {
  rows?: number;
  columns?: number;
}) {
  return (
    <div
      className="overflow-hidden rounded-lg border border-border bg-white"
      aria-busy="true"
      aria-label="Loading table data"
    >
      <div className="flex items-center justify-between gap-4 border-b border-border bg-[#f8f9fb] px-4 py-3">
        {Array.from({ length: columns }).map((_, colIdx) => (
          <Skeleton
            key={colIdx}
            className={
              colIdx === 0 ? "h-3.5 w-32" : "hidden h-3.5 w-20 sm:block"
            }
          />
        ))}
      </div>
      <div className="divide-y divide-border/70">
        {Array.from({ length: rows }).map((_, index) => (
          <div
            key={index}
            className="flex items-center justify-between gap-4 px-4 py-3.5"
          >
            <div className="min-w-0 flex-1 space-y-1.5">
              <Skeleton className="h-4 w-44 max-w-full" />
              <Skeleton className="h-3 w-28 max-w-full" />
            </div>
            {Array.from({ length: Math.max(1, columns - 2) }).map((_, idx) => (
              <Skeleton
                key={idx}
                className="hidden h-4 w-24 shrink-0 md:block"
              />
            ))}
            <Skeleton className="h-6 w-16 shrink-0 rounded-full" />
          </div>
        ))}
      </div>
    </div>
  );
}

/** Public Leaderboards: Header + badges + 12-col sidebar filter & ranking table */
export function LeaderboardLoadingState() {
  return (
    <div
      className="space-y-6"
      aria-busy="true"
      aria-label="Loading leaderboard"
    >
      <HeaderBarSkeleton actions={2} subtitle={false} />
      <div className="grid gap-6 lg:grid-cols-12 lg:items-start">
        <div className="space-y-3 rounded-lg border border-border bg-white p-4 lg:col-span-4 xl:col-span-3">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-9 w-full rounded-md" />
          <div className="space-y-2 border-t border-border pt-3">
            {Array.from({ length: 6 }).map((_, idx) => (
              <Skeleton key={idx} className="h-8 w-full rounded-md" />
            ))}
          </div>
        </div>
        <div className="space-y-4 lg:col-span-8 xl:col-span-9">
          <div className="flex items-center justify-between gap-2">
            <Skeleton className="h-5 w-52" />
            <Skeleton className="h-4 w-32" />
          </div>
          <TableLoadingState rows={8} columns={4} />
        </div>
      </div>
    </div>
  );
}
