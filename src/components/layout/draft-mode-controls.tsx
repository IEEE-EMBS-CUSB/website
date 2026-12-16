"use client";

import { usePathname } from "next/navigation";
import { useSyncExternalStore } from "react";
import { VisualEditing } from "next-sanity/visual-editing";

function subscribeNoop() {
  return () => {};
}

function getIsStandaloneWindow() {
  try {
    return window.self === window.top;
  } catch {
    return false;
  }
}

export function DraftModeControls() {
  const pathname = usePathname();
  const isStandalone = useSyncExternalStore(
    subscribeNoop,
    getIsStandaloneWindow,
    () => false
  );

  return (
    <>
      <VisualEditing />
      {isStandalone && (
        <div className="fixed right-4 bottom-4 z-[90] flex items-center gap-3 rounded-full border border-white/15 bg-ieee-navy/95 px-4 py-2 text-xs font-semibold text-white shadow-[0_12px_28px_rgba(0,0,0,0.28)] backdrop-blur-md">
          <span
            aria-hidden="true"
            className="size-2 rounded-full bg-brand-gold"
          />
          <span>Draft Preview Mode</span>
          <a
            href={`/api/draft-mode/disable?redirect=${encodeURIComponent(pathname || "/")}`}
            className="rounded-full bg-white/14 px-2.5 py-1 text-white transition-colors duration-200 hover:bg-white/24 motion-reduce:transition-none"
          >
            Exit
          </a>
        </div>
      )}
    </>
  );
}
