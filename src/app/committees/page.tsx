import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { CommitteeRow } from "@/components/committees/committee-row";
import { TrackJumpNav } from "@/components/committees/track-jump-nav";
import { PageHero } from "@/components/layout/page-hero";
import {
  getCommitteeTracks,
  type CommitteeTrackId,
} from "@/lib/committees";
import { PORTAL_URL } from "@/lib/site";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Committees",
  description:
    "Explore the 12 student-led Technical, Creative, and Operations committees at IEEE EMBS Cairo University.",
};

const TRACK_STYLES: Record<
  CommitteeTrackId,
  { rule: string; title: string; sectionBg: string; divider: string }
> = {
  technical: {
    rule: "bg-embs-teal-deep",
    title: "text-embs-teal-deep",
    sectionBg: "bg-[#007377]/[0.04]",
    divider: "divide-embs-teal-deep/12",
  },
  creative: {
    rule: "bg-embs-purple",
    title: "text-embs-purple",
    sectionBg: "bg-[#772583]/[0.04]",
    divider: "divide-embs-purple/12",
  },
  operations: {
    rule: "bg-ieee-blue",
    title: "text-ieee-blue",
    sectionBg: "bg-[#00629b]/[0.04]",
    divider: "divide-ieee-blue/12",
  },
};

export default async function CommitteesPage() {
  const tracks = await getCommitteeTracks();
  const jumpItems = tracks.map((track) => ({
    id: track.id,
    label: track.label,
  }));

  return (
    <main id="main-content" className="flex-1 bg-white">
      <PageHero
        title="Committees"
        subtitle="Twelve student-led committees run weekly workshops, lab projects, and chapter operations at Cairo University. Jump to a track below to see what each team builds and learns across the season."
        banner={null}
        headingId="committees-hero-heading"
        className="pb-6 desktop:pb-8"
      />

      <TrackJumpNav tracks={jumpItems} />

      {tracks.map((track, trackIndex) => {
        const styles = TRACK_STYLES[track.id];

        return (
          <section
            key={track.id}
            id={track.id}
            aria-labelledby={`track-heading-${track.id}`}
            className={cn(
              "scroll-mt-[132px] border-t border-border/80 desktop:scroll-mt-[148px]",
              styles.sectionBg
            )}
          >
            <div className="mx-auto max-w-[1200px] px-5 pt-12 pb-6 desktop:px-8 desktop:pt-16 desktop:pb-10">
              <div className="pb-4 desktop:pb-6">
                <div
                  className={cn("mb-5 h-[2px] w-14 rounded-full", styles.rule)}
                  aria-hidden="true"
                />
                <h2
                  id={`track-heading-${track.id}`}
                  className={cn(
                    "text-[clamp(1.7rem,2.8vw,2.25rem)] leading-[1.12] font-extrabold tracking-[-0.025em]",
                    styles.title
                  )}
                >
                  {track.label}
                </h2>
                <p className="mt-2.5 max-w-[62ch] text-[0.98rem] leading-[1.65] text-muted-foreground desktop:text-[1.04rem]">
                  {track.description}
                </p>
              </div>

              <div className={cn("divide-y", styles.divider)}>
                {track.committees.map((committee, index) => (
                  <CommitteeRow
                    key={committee.id}
                    committee={committee}
                    imagePosition={index % 2 === 0 ? "right" : "left"}
                    preload={trackIndex === 0 && index === 0}
                  />
                ))}
              </div>
            </div>
          </section>
        );
      })}

      <section
        aria-labelledby="committees-join-heading"
        className="border-t border-border bg-white"
      >
        <div className="mx-auto flex max-w-[1200px] flex-col items-start justify-between gap-6 px-5 py-14 desktop:flex-row desktop:items-center desktop:px-8 desktop:py-16">
          <div>
            <h2
              id="committees-join-heading"
              className="text-[clamp(1.5rem,2.4vw,1.95rem)] leading-[1.18] font-extrabold tracking-[-0.025em] text-ieee-navy"
            >
              Find your committee for Season 26/27
            </h2>
            <p className="mt-2 max-w-[54ch] text-[0.98rem] leading-[1.65] text-muted-foreground">
              Applications open at the start of the academic season. Current
              members can manage workshop tasks and attendance on the portal.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/join"
              className="inline-flex h-11 items-center gap-2 rounded-lg bg-embs-purple px-5 text-sm font-semibold text-white shadow-[0_4px_12px_rgba(0,0,0,0.12)] transition-all hover:-translate-y-px hover:bg-embs-purple-deep hover:shadow-[0_8px_18px_rgba(0,0,0,0.16)] motion-reduce:transition-none motion-reduce:hover:translate-y-0"
            >
              <span>Apply for Season 26/27</span>
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>

            <a
              href={PORTAL_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-11 items-center gap-2 rounded-lg border border-border bg-white px-5 text-sm font-semibold text-ieee-navy transition-colors hover:border-embs-purple hover:text-embs-purple motion-reduce:transition-none"
            >
              <span>Open Member Portal</span>
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>
    </main>
  );
}
