"use client";

import { useEffect, useState } from "react";
import type { CommitteeTrackId } from "@/lib/committees";
import { cn } from "@/lib/utils";

export interface TrackJumpItem {
  id: CommitteeTrackId;
  label: string;
}

interface TrackJumpNavProps {
  tracks: readonly TrackJumpItem[];
}

const TRACK_ACTIVE_STYLES: Record<CommitteeTrackId, string> = {
  technical:
    "bg-embs-teal-deep text-white shadow-[0_2px_10px_rgba(0,115,119,0.24)]",
  creative:
    "bg-embs-purple text-white shadow-[0_2px_10px_rgba(119,37,131,0.24)]",
  operations:
    "bg-ieee-blue text-white shadow-[0_2px_10px_rgba(0,98,155,0.24)]",
};

const ACTIVATION_OFFSET_PX = 190;

export function TrackJumpNav({ tracks }: TrackJumpNavProps) {
  const [activeId, setActiveId] = useState<CommitteeTrackId>(
    tracks[0]?.id ?? "technical"
  );

  useEffect(() => {
    const elements = tracks
      .map((track) => ({
        id: track.id,
        el: document.getElementById(track.id),
      }))
      .filter(
        (entry): entry is { id: CommitteeTrackId; el: HTMLElement } =>
          entry.el !== null
      );

    if (elements.length === 0) return;

    let rafId: number | null = null;

    function syncActiveTrack() {
      rafId = null;

      const atBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 4;
      if (atBottom && window.scrollY > 0) {
        setActiveId(elements[elements.length - 1].id);
        return;
      }

      let current: CommitteeTrackId = elements[0].id;
      for (const entry of elements) {
        if (entry.el.getBoundingClientRect().top <= ACTIVATION_OFFSET_PX) {
          current = entry.id;
        }
      }
      setActiveId(current);
    }

    function scheduleSync() {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(syncActiveTrack);
    }

    syncActiveTrack();
    window.addEventListener("scroll", scheduleSync, { passive: true });
    window.addEventListener("resize", scheduleSync, { passive: true });
    window.addEventListener("hashchange", syncActiveTrack);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", scheduleSync);
      window.removeEventListener("resize", scheduleSync);
      window.removeEventListener("hashchange", syncActiveTrack);
    };
  }, [tracks]);

  return (
    <div className="pointer-events-none sticky top-[74px] z-40 px-4 pb-8 desktop:top-[88px] desktop:px-8 desktop:pb-10">
      <div className="mx-auto flex max-w-[1200px] justify-center">
        <nav
          aria-label="Committee tracks"
          className="pointer-events-auto inline-flex max-w-full items-center gap-1 rounded-full border border-[rgba(15,28,46,0.08)] bg-white/84 p-1.5 shadow-[0_8px_28px_rgba(0,0,0,0.07)] backdrop-blur-lg"
        >
          {tracks.map((track) => {
            const isActive = activeId === track.id;

            return (
              <a
                key={track.id}
                href={`#${track.id}`}
                aria-current={isActive ? "location" : undefined}
                onClick={() => setActiveId(track.id)}
                className={cn(
                  "inline-flex min-h-10 shrink-0 items-center justify-center rounded-full px-4 text-[0.86rem] font-semibold whitespace-nowrap transition-all motion-reduce:transition-none desktop:min-h-10 desktop:px-5 desktop:text-[0.9rem]",
                  isActive
                    ? TRACK_ACTIVE_STYLES[track.id]
                    : "text-ieee-navy/75 hover:bg-muted/80 hover:text-ieee-navy"
                )}
              >
                {track.label}
              </a>
            );
          })}
        </nav>
      </div>
    </div>
  );
}
