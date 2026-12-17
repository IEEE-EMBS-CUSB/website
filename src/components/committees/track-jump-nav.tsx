"use client";

import { useEffect, useState } from "react";
import type { BrandAccentTone } from "@/lib/cms/types";
import { cn } from "@/lib/utils";

export interface TrackJumpItem {
  id: string;
  label: string;
  accentTone?: BrandAccentTone;
}

interface TrackJumpNavProps {
  tracks: readonly TrackJumpItem[];
}

const TONE_ACTIVE_STYLES: Record<BrandAccentTone, string> = {
  teal: "bg-embs-teal-deep text-white shadow-[0_2px_10px_rgba(0,115,119,0.24)]",
  purple: "bg-embs-purple text-white shadow-[0_2px_10px_rgba(119,37,131,0.24)]",
  blue: "bg-ieee-blue text-white shadow-[0_2px_10px_rgba(0,98,155,0.24)]",
  gold: "bg-brand-gold text-ieee-navy shadow-[0_2px_10px_rgba(255,198,39,0.28)]",
};

const ACTIVATION_OFFSET_PX = 190;

export function TrackJumpNav({ tracks }: TrackJumpNavProps) {
  const [activeId, setActiveId] = useState<string>(tracks[0]?.id ?? "");

  useEffect(() => {
    const elements = tracks
      .map((track) => ({
        id: track.id,
        el: document.getElementById(track.id),
      }))
      .filter(
        (entry): entry is { id: string; el: HTMLElement } => entry.el !== null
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

      let current = elements[0].id;
      const promoOffset =
        parseFloat(
          getComputedStyle(document.documentElement).getPropertyValue(
            "--header-promo-offset"
          )
        ) || 0;
      const activationY = ACTIVATION_OFFSET_PX + promoOffset;
      for (const entry of elements) {
        if (entry.el.getBoundingClientRect().top <= activationY) {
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
    <div
      data-slot="track-jump-nav"
      className="pointer-events-none sticky top-[calc(74px+var(--header-promo-offset,0px))] z-40 px-4 pb-8 transition-[top] duration-200 motion-reduce:transition-none desktop:top-[calc(88px+var(--header-promo-offset,0px))] desktop:px-8 desktop:pb-10"
    >
      <div className="mx-auto flex max-w-[1200px] justify-center">
        <nav
          aria-label="Committee tracks"
          className="pointer-events-auto inline-flex max-w-full items-center gap-1 rounded-full border border-[rgba(15,28,46,0.08)] bg-white/84 p-1.5 shadow-[0_8px_28px_rgba(0,0,0,0.07)] backdrop-blur-lg"
        >
          {tracks.map((track) => {
            const isActive = activeId === track.id;
            const activeStyle =
              TONE_ACTIVE_STYLES[track.accentTone ?? "teal"] ??
              TONE_ACTIVE_STYLES.teal;

            return (
              <a
                key={track.id}
                href={`#${track.id}`}
                aria-current={isActive ? "location" : undefined}
                onClick={() => setActiveId(track.id)}
                className={cn(
                  "inline-flex min-h-10 shrink-0 items-center justify-center rounded-full px-4 text-[0.86rem] font-semibold whitespace-nowrap transition-colors duration-200 motion-reduce:transition-none desktop:min-h-10 desktop:px-5 desktop:text-[0.9rem]",
                  isActive
                    ? activeStyle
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
