"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Megaphone, X } from "lucide-react";
import type { PromoBannerConfig } from "@/lib/cms/types";
import { isEventDetailPath } from "@/lib/event-nav";

interface HeaderPromoBarProps {
  promo: PromoBannerConfig | null;
}

export function HeaderPromoBar({ promo }: HeaderPromoBarProps) {
  const pathname = usePathname();
  const [dismissed, setDismissed] = useState(false);
  const pillRef = useRef<HTMLDivElement>(null);
  const isVisible = Boolean(
    promo?.enabled && !dismissed && !isEventDetailPath(pathname)
  );

  useEffect(() => {
    const root = document.documentElement;
    if (!isVisible) {
      root.style.setProperty("--header-promo-offset", "0px");
      return;
    }

    const updateOffset = () => {
      const height = pillRef.current?.getBoundingClientRect().height ?? 0;
      const offset = height > 0 ? Math.ceil(height + 10) : 52;
      root.style.setProperty("--header-promo-offset", `${offset}px`);
    };

    updateOffset();

    const pill = pillRef.current;
    if (pill && typeof ResizeObserver !== "undefined") {
      const observer = new ResizeObserver(updateOffset);
      observer.observe(pill);
      return () => {
        observer.disconnect();
        root.style.setProperty("--header-promo-offset", "0px");
      };
    }

    return () => {
      root.style.setProperty("--header-promo-offset", "0px");
    };
  }, [isVisible]);

  if (!isVisible || !promo) return null;

  const ctaContent = (
    <>
      <span>{promo.ctaLabel}</span>
      <ArrowRight className="size-3.5 shrink-0" aria-hidden="true" />
    </>
  );

  return (
    <div
      data-slot="promo-option-header"
      role="region"
      aria-label="Chapter announcement"
      className="pointer-events-none fixed inset-x-0 top-[70px] z-[55] flex justify-center px-3 desktop:top-[86px] desktop:px-6"
    >
      <div
        ref={pillRef}
        className="pointer-events-auto inline-flex max-w-full items-center gap-2.5 rounded-full border border-white/14 bg-ieee-navy/94 py-1.5 pr-2 pl-3.5 text-white shadow-[0_10px_28px_rgba(0,22,48,0.22)] backdrop-blur-md desktop:gap-3 desktop:pr-2.5 desktop:pl-4"
      >
        <Megaphone
          className="hidden size-3.5 shrink-0 text-brand-gold sm:block"
          aria-hidden="true"
        />

        <p className="truncate text-xs font-medium text-white/92 desktop:text-sm">
          {promo.title}
        </p>

        {promo.external ? (
          <a
            href={promo.ctaHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex shrink-0 items-center gap-1 rounded-full bg-brand-gold px-3 py-1 text-xs font-bold text-ieee-navy transition-colors duration-200 hover:bg-[#ffd24d] motion-reduce:transition-none"
          >
            {ctaContent}
          </a>
        ) : (
          <Link
            href={promo.ctaHref}
            className="inline-flex shrink-0 items-center gap-1 rounded-full bg-brand-gold px-3 py-1 text-xs font-bold text-ieee-navy transition-colors duration-200 hover:bg-[#ffd24d] motion-reduce:transition-none"
          >
            {ctaContent}
          </Link>
        )}

        <button
          type="button"
          onClick={() => setDismissed(true)}
          aria-label="Dismiss announcement"
          className="inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-full text-white/65 transition-colors duration-200 hover:bg-white/12 hover:text-white motion-reduce:transition-none"
        >
          <X className="size-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
