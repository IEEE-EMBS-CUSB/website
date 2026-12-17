import type { Metadata } from "next";
import { CommitteeRow } from "@/components/committees/committee-row";
import { TrackJumpNav } from "@/components/committees/track-jump-nav";
import { CtaBanner } from "@/components/layout/cta-banner";
import { PageHero } from "@/components/layout/page-hero";
import type { BrandAccentTone } from "@/lib/cms/types";
import { getCommitteesPageData } from "@/lib/committees";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Committees",
  description:
    "Explore the student-led Technical, Creative, and Operations committees at IEEE EMBS Cairo University.",
};

const ACCENT_TONE_STYLES: Record<
  BrandAccentTone,
  { rule: string; title: string; sectionBg: string; divider: string }
> = {
  teal: {
    rule: "bg-embs-teal-deep",
    title: "text-embs-teal-deep",
    sectionBg: "bg-[#007377]/[0.04]",
    divider: "divide-embs-teal-deep/12",
  },
  purple: {
    rule: "bg-embs-purple",
    title: "text-embs-purple",
    sectionBg: "bg-[#772583]/[0.04]",
    divider: "divide-embs-purple/12",
  },
  blue: {
    rule: "bg-ieee-blue",
    title: "text-ieee-blue",
    sectionBg: "bg-[#00629b]/[0.04]",
    divider: "divide-ieee-blue/12",
  },
  gold: {
    rule: "bg-brand-gold",
    title: "text-ieee-navy",
    sectionBg: "bg-[#ffc627]/[0.06]",
    divider: "divide-ieee-navy/12",
  },
};

export default async function CommitteesPage() {
  const data = await getCommitteesPageData();
  const jumpItems = data.tracks.map((track) => ({
    id: track.slug,
    label: track.label,
    accentTone: track.accentTone,
  }));

  return (
    <main id="main-content" className="flex-1 bg-white">
      <PageHero
        title={data.title}
        subtitle={data.subtitle}
        banner={data.banner}
        headingId="committees-hero-heading"
        className="pb-6 desktop:pb-8"
      />

      {jumpItems.length > 1 && <TrackJumpNav tracks={jumpItems} />}

      {data.tracks.map((track, trackIndex) => {
        const styles =
          ACCENT_TONE_STYLES[track.accentTone] ?? ACCENT_TONE_STYLES.teal;

        return (
          <section
            key={track.id}
            id={track.slug}
            aria-labelledby={`track-heading-${track.slug}`}
            className={cn(
              "scroll-mt-[calc(132px+var(--header-promo-offset,0px))] border-t border-border/80 desktop:scroll-mt-[calc(148px+var(--header-promo-offset,0px))]",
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
                  id={`track-heading-${track.slug}`}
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

      <CtaBanner
        config={data.bottomCta}
        headingId="committees-join-heading"
      />
    </main>
  );
}
