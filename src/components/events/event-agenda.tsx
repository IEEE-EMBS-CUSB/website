"use client";

import { useState } from "react";
import { Clock, MapPin, User } from "lucide-react";
import type { EventAgendaItem } from "@/lib/events";
import { cn } from "@/lib/utils";

interface EventAgendaProps {
  headingId?: string;
  items: readonly EventAgendaItem[];
  accentColor: string;
  heading?: string;
  subtitle?: string;
}

export function EventAgenda({
  headingId = "event-agenda-heading",
  items,
  accentColor,
  heading = "Agenda",
  subtitle = "Session times are listed in Cairo local time.",
}: EventAgendaProps) {
  const tracks = Array.from(
    new Set(items.map((item) => item.track).filter((t): t is string => Boolean(t)))
  );
  const [selectedTrack, setSelectedTrack] = useState<string>("all");

  const visibleItems =
    selectedTrack === "all"
      ? items
      : items.filter((item) => item.track === selectedTrack);

  return (
    <section
      aria-labelledby={headingId}
      className="rounded-xl border border-border bg-white p-6 shadow-xs desktop:p-8"
    >
      <div className="flex flex-col justify-between gap-4 border-b border-border pb-6 desktop:flex-row desktop:items-end">
        <div>
          <h2
            id={headingId}
            className="font-heading text-xl font-bold text-ieee-navy desktop:text-2xl"
          >
            {heading}
          </h2>
          <p className="mt-1.5 text-sm text-muted-foreground">{subtitle}</p>
        </div>

        {tracks.length > 1 && (
          <div
            role="tablist"
            aria-label="Filter agenda by track"
            className="inline-flex w-fit max-w-full flex-wrap items-center gap-1 rounded-lg border border-border bg-muted/70 p-1"
          >
            <button
              type="button"
              role="tab"
              aria-selected={selectedTrack === "all"}
              onClick={() => setSelectedTrack("all")}
              className={cn(
                "min-h-9 shrink-0 cursor-pointer rounded-md px-3 text-sm font-semibold whitespace-nowrap transition-colors duration-200 motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ieee-blue",
                selectedTrack === "all"
                  ? "bg-ieee-navy text-white"
                  : "text-muted-foreground hover:text-ieee-navy"
              )}
            >
              All tracks
            </button>
            {tracks.map((track) => {
              const active = selectedTrack === track;
              return (
                <button
                  key={track}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedTrack(track)}
                  className={cn(
                    "min-h-9 shrink-0 cursor-pointer rounded-md px-3 text-sm font-semibold whitespace-nowrap transition-colors duration-200 motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ieee-blue",
                    active
                      ? "bg-ieee-navy text-white"
                      : "text-muted-foreground hover:text-ieee-navy"
                  )}
                >
                  {track}
                </button>
              );
            })}
          </div>
        )}
      </div>

      <ol className="mt-6 divide-y divide-border/80">
        {visibleItems.map((item) => (
          <li
            key={item.id}
            className="grid grid-cols-1 gap-3 py-5 first:pt-1 last:pb-1 desktop:grid-cols-12 desktop:gap-6"
          >
            <div className="flex items-baseline gap-3 desktop:col-span-3 desktop:flex-col desktop:gap-1">
              <span className="font-heading text-base font-bold text-ieee-navy tabular-nums">
                {item.time}
              </span>
              {item.duration && (
                <span className="inline-flex items-center gap-1 text-sm text-muted-foreground tabular-nums">
                  <Clock className="size-3.5" aria-hidden="true" />
                  {item.duration}
                </span>
              )}
            </div>

            <div className="relative pl-5 desktop:col-span-9">
              <span
                aria-hidden="true"
                className="absolute top-2 bottom-2 left-0 w-[2px] rounded-full bg-border"
              />
              <span
                aria-hidden="true"
                className="absolute top-1.5 -left-[3.5px] size-2.5 rounded-full ring-2 ring-white"
                style={{ backgroundColor: accentColor }}
              />

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                {item.track && (
                  <span className="font-semibold text-embs-purple">
                    {item.track}
                  </span>
                )}
                {item.track && item.location && (
                  <span aria-hidden="true" className="text-border">
                    ·
                  </span>
                )}
                {item.location && (
                  <span className="inline-flex items-center gap-1 text-muted-foreground">
                    <MapPin className="size-3.5 text-ieee-blue" aria-hidden="true" />
                    {item.location}
                  </span>
                )}
              </div>

              <h3 className="mt-1.5 font-heading text-base font-bold text-ieee-navy desktop:text-lg">
                {item.title}
              </h3>

              {item.speaker && (
                <p className="mt-1.5 inline-flex items-center gap-1.5 text-sm font-semibold text-ieee-navy/85">
                  <User className="size-3.5 text-embs-purple" aria-hidden="true" />
                  <span>{item.speaker}</span>
                </p>
              )}

              {item.description && (
                <p className="mt-2 max-w-[60ch] text-base leading-[1.68] text-muted-foreground">
                  {item.description}
                </p>
              )}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
