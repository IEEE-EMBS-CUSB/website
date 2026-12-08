"use client";

import { useEffect, useRef } from "react";
import { buildHelixTile } from "@/lib/helix";
import { helixScrollOffset } from "@/lib/scroll";

const HELIX_TILE_URL = `url("data:image/svg+xml,${encodeURIComponent(buildHelixTile())}")`;

export function SiteHelixBackdrop() {
  const columnRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const col = columnRef.current;
    if (!col) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    function alignColumn() {
      if (!col) return;
      const isMobile = window.innerWidth <= 960;
      const centerX = isMobile
        ? window.innerWidth * 0.5
        : window.innerWidth * 0.73;
      const helixW = isMobile
        ? Math.min(360, window.innerWidth * 0.88)
        : Math.min(540, window.innerWidth * 0.42);
      col.style.left = `${centerX.toFixed(1)}px`;
      col.style.width = `${helixW.toFixed(1)}px`;
      col.style.backgroundSize = `${helixW.toFixed(1)}px auto`;
    }

    function updateScrollPosition() {
      if (!col) return;
      const scrollY = window.scrollY;
      const runways = prefersReducedMotion
        ? []
        : Array.from(
            document.querySelectorAll<HTMLElement>("[data-scroll-runway]")
          ).map((el) => ({
            top: el.getBoundingClientRect().top + scrollY,
            height: el.offsetHeight,
          }));

      const effectiveY = helixScrollOffset(
        scrollY,
        runways,
        window.innerHeight,
        78
      );
      col.style.backgroundPosition = `center ${(-effectiveY).toFixed(1)}px`;
    }

    let rafId: number | null = null;
    function scheduleUpdate() {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        updateScrollPosition();
        rafId = null;
      });
    }

    function handleResize() {
      alignColumn();
      updateScrollPosition();
    }

    alignColumn();
    updateScrollPosition();

    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", handleResize);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, []);

  return (
    <div
      className="pointer-events-none fixed inset-0 z-[1] overflow-hidden"
      aria-hidden="true"
    >
      <div
        ref={columnRef}
        className="site-helix-column"
        style={{ backgroundImage: HELIX_TILE_URL }}
      />
    </div>
  );
}
