"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Calendar, MapPin } from "lucide-react";
import { PageHero, type PageBannerConfig } from "@/components/layout/page-hero";
import type { EventStatus, SanityEventDocument } from "@/lib/events";
import { isPosterDimensions } from "@/lib/event-media";
import { cn } from "@/lib/utils";

type FilterOption = "all" | EventStatus;

const FILTERS: readonly { id: FilterOption; label: string }[] = [
  { id: "all", label: "All events" },
  { id: "ongoing", label: "Ongoing" },
  { id: "upcoming", label: "Upcoming" },
  { id: "past", label: "Past" },
];

const STATUS_LABEL_STYLES: Record<
  EventStatus,
  { text: string; colorClass: string }
> = {
  ongoing: { text: "Ongoing now", colorClass: "text-embs-teal-deep" },
  upcoming: { text: "Upcoming", colorClass: "text-embs-purple" },
  past: { text: "Past edition", colorClass: "text-muted-foreground" },
};

interface EventsListViewProps {
  events: readonly SanityEventDocument[];
  ongoingBanner: PageBannerConfig | null;
  title?: string;
  subtitle?: string;
  listHeading?: string;
  listSubtitle?: string;
  showStatusFilters?: boolean;
}

export function EventsListView({
  events,
  ongoingBanner,
  title = "Events",
  subtitle = "Flagship summits, clinical talks, and campus prototype exhibitions hosted by IEEE EMBS Cairo University.",
  listHeading = "Chapter events",
  listSubtitle = "Open any event for the full agenda, speaker lineup, gallery, and registration details.",
  showStatusFilters = true,
}: EventsListViewProps) {
  const [filter, setFilter] = useState<FilterOption>("all");

  const visibleEvents =
    filter === "all"
      ? events
      : events.filter((event) => event.status === filter);

  return (
    <>
      <PageHero
        title={title}
        subtitle={subtitle}
        banner={ongoingBanner}
        headingId="events-hero-heading"
      />

      <section
        aria-labelledby="events-list-heading"
        className="border-t border-border bg-white"
      >
        <div className="mx-auto max-w-[1200px] px-5 py-14 desktop:px-8 desktop:py-20">
          <div className="flex flex-col justify-between gap-6 pb-10 desktop:flex-row desktop:items-end">
            <div>
              <h2
                id="events-list-heading"
                className="text-balance text-[clamp(1.75rem,3vw,2.45rem)] leading-[1.12] font-extrabold tracking-[-0.03em] text-ieee-navy"
              >
                {listHeading}
              </h2>
              <p className="mt-2.5 max-w-[56ch] text-base leading-[1.7] text-muted-foreground">
                {listSubtitle}
              </p>
            </div>

            {showStatusFilters && (
              <div
                role="tablist"
                aria-label="Filter events by status"
                className="inline-flex w-fit max-w-full flex-wrap items-center gap-1 rounded-lg border border-border bg-muted/70 p-1"
              >
                {FILTERS.map((option) => {
                  const isSelected = filter === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      onClick={() => setFilter(option.id)}
                      className={cn(
                        "min-h-9 shrink-0 cursor-pointer rounded-md px-3.5 text-sm font-semibold whitespace-nowrap transition-colors duration-200 motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ieee-blue",
                        isSelected
                          ? "bg-ieee-navy text-white"
                          : "text-muted-foreground hover:text-ieee-navy"
                      )}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {visibleEvents.length === 0 ? (
            <p className="border-y border-border py-12 text-base text-muted-foreground">
              No events match this filter yet.
            </p>
          ) : (
            <div className="divide-y divide-border border-y border-border">
              {visibleEvents.map((event) => {
                const statusMeta = STATUS_LABEL_STYLES[event.status];
                const isPoster = isPosterDimensions(
                  event.coverImage.width,
                  event.coverImage.height
                );
                return (
                  <article
                    key={event.id}
                    className="grid grid-cols-1 gap-6 py-8 desktop:grid-cols-12 desktop:items-center desktop:gap-10 desktop:py-10"
                  >
                    {isPoster ? (
                      <Link
                        href={`/events/${event.slug}`}
                        className="group flex items-center justify-center desktop:col-span-4"
                      >
                        <div
                          data-slot="event-card-media"
                          data-layout="poster"
                          className="w-full max-w-[210px] overflow-hidden rounded-[8px] shadow-[0_12px_28px_rgba(15,28,46,0.12)] ring-1 ring-ieee-navy/10"
                        >
                          <Image
                            src={event.coverImage.src}
                            alt={event.coverImage.alt}
                            width={event.coverImage.width ?? 819}
                            height={event.coverImage.height ?? 1024}
                            sizes="210px"
                            className="block h-auto max-h-[270px] w-full object-contain transition-transform duration-300 ease-out group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                          />
                        </div>
                      </Link>
                    ) : (
                      <Link
                        href={`/events/${event.slug}`}
                        className="group block overflow-hidden rounded-[8px] bg-[var(--photo-placeholder)] ring-1 ring-inset ring-ieee-navy/8 desktop:col-span-4"
                      >
                        <div
                          data-slot="event-card-media"
                          data-layout="wide"
                          className="relative aspect-[16/10] w-full overflow-hidden"
                        >
                          <Image
                            src={event.coverImage.src}
                            alt={event.coverImage.alt}
                            fill
                            sizes="(max-width: 960px) 100vw, 32vw"
                            style={
                              event.coverImage.objectPosition
                                ? {
                                    objectPosition:
                                      event.coverImage.objectPosition,
                                  }
                                : undefined
                            }
                            className="object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                          />
                        </div>
                      </Link>
                    )}

                    <div className="desktop:col-span-5">
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                        <span
                          className={cn("font-semibold", statusMeta.colorClass)}
                        >
                          {statusMeta.text}
                        </span>
                        <span aria-hidden="true" className="text-border">
                          ·
                        </span>
                        <span className="font-medium text-muted-foreground">
                          {event.format}
                        </span>
                      </div>

                      <h3 className="mt-2 text-xl font-bold text-ieee-navy">
                        <Link
                          href={`/events/${event.slug}`}
                          className="transition-colors duration-200 hover:text-embs-purple motion-reduce:transition-none"
                        >
                          {event.title}
                        </Link>
                      </h3>

                      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
                        <span className="inline-flex items-center gap-1.5 tabular-nums">
                          <Calendar
                            className="size-4 text-ieee-blue"
                            aria-hidden="true"
                          />
                          {event.dateLabel}
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                          <MapPin
                            className="size-4 text-ieee-blue"
                            aria-hidden="true"
                          />
                          {event.venue}
                        </span>
                      </div>

                      <p className="mt-3 max-w-[54ch] text-base leading-[1.68] text-foreground/82">
                        {event.summary}
                      </p>
                    </div>

                    <div className="desktop:col-span-3 desktop:flex desktop:justify-end">
                      <Link
                        href={`/events/${event.slug}`}
                        className="inline-flex h-11 items-center gap-2 rounded-lg bg-embs-purple px-5 text-sm font-semibold text-white transition-colors duration-200 hover:bg-embs-purple-deep motion-reduce:transition-none"
                      >
                        <span>View event</span>
                        <ArrowRight className="size-4" aria-hidden="true" />
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </>
  );
}
