"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowUpRight, Menu, X } from "lucide-react";
import type { EventHeaderLogo, MediaAsset } from "@/lib/cms/types";
import {
  getReadableTextOnHex,
  type EventNavItem,
} from "@/lib/event-nav";
import { cn } from "@/lib/utils";

export interface EventHeaderProps {
  eventTitle: string;
  embsLogo: MediaAsset | null;
  siteTitle: string;
  extraLogos: readonly EventHeaderLogo[];
  navItems: readonly EventNavItem[];
  accentColor: string;
  registerUrl?: string | null;
}

const ACTIVATION_OFFSET_PX = 140;

export function EventHeader({
  eventTitle,
  embsLogo,
  siteTitle,
  extraLogos,
  navItems,
  accentColor,
  registerUrl,
}: EventHeaderProps) {
  const [open, setOpen] = useState(false);
  const [activeId, setActiveId] = useState<string>("");
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open]);

  useEffect(() => {
    const elements = navItems
      .map((item) => ({
        id: item.id,
        el: document.getElementById(item.id),
      }))
      .filter(
        (entry): entry is { id: string; el: HTMLElement } => entry.el !== null
      );

    if (elements.length === 0) return;

    let rafId: number | null = null;

    function syncActiveSection() {
      rafId = null;

      const atBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 4;
      if (atBottom && window.scrollY > 0) {
        setActiveId(elements[elements.length - 1].id);
        return;
      }

      if (elements[0].el.getBoundingClientRect().top > ACTIVATION_OFFSET_PX) {
        setActiveId("");
        return;
      }

      let current = elements[0].id;
      for (const entry of elements) {
        if (entry.el.getBoundingClientRect().top <= ACTIVATION_OFFSET_PX) {
          current = entry.id;
        }
      }
      setActiveId(current);
    }

    function scheduleSync() {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(syncActiveSection);
    }

    syncActiveSection();
    window.addEventListener("scroll", scheduleSync, { passive: true });
    window.addEventListener("resize", scheduleSync, { passive: true });
    window.addEventListener("hashchange", syncActiveSection);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", scheduleSync);
      window.removeEventListener("resize", scheduleSync);
      window.removeEventListener("hashchange", syncActiveSection);
    };
  }, [navItems]);

  const ctaTextColor = getReadableTextOnHex(accentColor);

  const logoLinkClassName =
    "inline-flex shrink-0 items-center transition-opacity duration-200 hover:opacity-80 motion-reduce:transition-none";

  const renderExtraLogo = (logo: EventHeaderLogo) => {
    const img = (
      <Image
        src={logo.src}
        alt={logo.alt}
        width={logo.width ?? 120}
        height={logo.height ?? 40}
        className="block max-h-[24px] w-auto max-w-[78px] object-contain desktop:max-h-9 desktop:max-w-[136px]"
      />
    );

    const href = logo.href?.trim();
    if (!href) {
      return <span className="inline-flex shrink-0 items-center">{img}</span>;
    }

    if (href.startsWith("http://") || href.startsWith("https://")) {
      return (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={logo.name}
          className={logoLinkClassName}
        >
          {img}
        </a>
      );
    }

    if (href.startsWith("#")) {
      return (
        <a href={href} aria-label={logo.name} className={logoLinkClassName}>
          {img}
        </a>
      );
    }

    if (href.startsWith("/")) {
      return (
        <Link href={href} aria-label={logo.name} className={logoLinkClassName}>
          {img}
        </Link>
      );
    }

    return <span className="inline-flex shrink-0 items-center">{img}</span>;
  };

  return (
    <header
      data-slot="event-header"
      className="pointer-events-none fixed inset-x-0 top-[10px] z-[60] w-full max-w-full px-3 desktop:top-[14px] desktop:px-[22px]"
    >
      <nav
        aria-label={`${eventTitle} navigation`}
        className={cn(
          "pointer-events-auto mx-auto flex h-[54px] w-full max-w-[1360px] items-center justify-between gap-3 rounded-[12px] border border-[rgba(15,28,46,0.08)] bg-white/80 px-3 shadow-[0_8px_28px_rgba(0,0,0,0.06)] backdrop-blur-lg desktop:h-16 desktop:gap-6 desktop:rounded-[14px] desktop:px-5",
          navItems.length > 0 &&
            "desktop:grid desktop:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] desktop:items-center"
        )}
      >
        <div
          data-slot="event-header-logos"
          className="flex min-w-0 max-w-full items-center gap-2 overflow-x-auto no-scrollbar desktop:gap-3.5 desktop:justify-self-start"
        >
          {embsLogo && (
            <Link
              href="/"
              aria-label={`${siteTitle} Home`}
              className="inline-flex shrink-0 items-center"
            >
              <Image
                src={embsLogo.src}
                alt={embsLogo.alt}
                width={embsLogo.width ?? 102}
                height={embsLogo.height ?? 40}
                preload
                className={cn(
                  "block w-auto object-contain",
                  extraLogos.length > 0
                    ? "h-[24px] desktop:h-9"
                    : "h-[28px] desktop:h-10"
                )}
              />
            </Link>
          )}

          {extraLogos.map((logo, index) => (
            <div key={logo.id} className="flex shrink-0 items-center gap-2 desktop:gap-3.5">
              {(Boolean(embsLogo) || index > 0) && (
                <span
                  aria-hidden="true"
                  className="h-5 w-px shrink-0 bg-ieee-navy/15 desktop:h-6"
                />
              )}
              {renderExtraLogo(logo)}
            </div>
          ))}

          {!embsLogo && extraLogos.length === 0 && (
            <a
              href="#top"
              className="truncate font-heading text-sm font-extrabold text-ieee-navy transition-colors duration-200 hover:text-embs-purple motion-reduce:transition-none desktop:text-base"
            >
              {eventTitle}
            </a>
          )}
        </div>

        {navItems.length > 0 && (
          <ul
            className={cn(
              "hidden list-none items-center desktop:flex desktop:justify-self-center",
              navItems.length > 6 ? "gap-5" : "gap-7"
            )}
          >
            {navItems.map((item) => {
              const isActive = activeId === item.id;
              return (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    aria-current={isActive ? "location" : undefined}
                    onClick={() => setActiveId(item.id)}
                    className={cn(
                      "relative py-1 text-[0.92rem] font-semibold whitespace-nowrap transition-colors duration-200 motion-reduce:transition-none",
                      isActive
                        ? "text-ieee-navy"
                        : "text-ieee-navy/75 hover:text-ieee-navy"
                    )}
                  >
                    {item.label}
                    <span
                      aria-hidden="true"
                      style={{ backgroundColor: accentColor }}
                      className={cn(
                        "pointer-events-none absolute inset-x-0 -bottom-1 h-[2.5px] rounded-full transition-opacity duration-200 motion-reduce:transition-none",
                        isActive ? "opacity-100" : "opacity-0"
                      )}
                    />
                  </a>
                </li>
              );
            })}
          </ul>
        )}

        <div className="flex shrink-0 items-center gap-2 desktop:gap-2.5 desktop:justify-self-end">
          {registerUrl ? (
            <a
              href={registerUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{ backgroundColor: accentColor, color: ctaTextColor }}
              className="inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-3 text-[0.8rem] font-bold shadow-[0_4px_12px_rgba(0,0,0,0.12)] transition-[filter,transform,box-shadow] duration-200 hover:-translate-y-px hover:brightness-95 hover:shadow-[0_8px_18px_rgba(0,0,0,0.16)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 desktop:h-10 desktop:gap-2 desktop:px-[18px] desktop:text-[0.88rem]"
            >
              <span>Register</span>
              <ArrowUpRight className="size-[15px]" aria-hidden="true" />
            </a>
          ) : (
            <Link
              href="/events"
              className={cn(
                "h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-border bg-white/80 px-3 text-[0.8rem] font-semibold text-ieee-navy transition-colors duration-200 hover:border-embs-purple/40 hover:bg-white hover:text-embs-purple motion-reduce:transition-none desktop:h-10 desktop:gap-1.5 desktop:px-4 desktop:text-[0.86rem]",
                navItems.length > 0
                  ? "hidden desktop:inline-flex"
                  : "inline-flex"
              )}
            >
              <ArrowLeft className="size-[15px]" aria-hidden="true" />
              <span>All events</span>
            </Link>
          )}

          {navItems.length > 0 && (
            <button
              ref={buttonRef}
              type="button"
              aria-expanded={open}
              aria-controls="event-mobile-nav-drawer"
              aria-label={open ? "Close event menu" : "Open event menu"}
              onClick={() => setOpen((prev) => !prev)}
              className="inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-border bg-white text-ieee-navy transition-colors duration-200 hover:border-embs-purple hover:text-embs-purple motion-reduce:transition-none desktop:hidden"
            >
              {open ? (
                <X className="size-5" aria-hidden="true" />
              ) : (
                <Menu className="size-5" aria-hidden="true" />
              )}
            </button>
          )}
        </div>
      </nav>

      {navItems.length > 0 && (
        <div
          id="event-mobile-nav-drawer"
          hidden={!open}
          className={cn(
            "pointer-events-auto mx-auto mt-2 w-full max-w-[1360px] rounded-[12px] border border-[rgba(15,28,46,0.08)] bg-white/96 p-2.5 shadow-[0_16px_36px_rgba(0,0,0,0.12)] backdrop-blur-lg desktop:hidden",
            open ? "block" : "hidden"
          )}
        >
          <ul className="flex list-none flex-col gap-0.5">
            {navItems.map((item) => {
              const isActive = activeId === item.id;
              return (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    aria-current={isActive ? "location" : undefined}
                    onClick={() => {
                      setActiveId(item.id);
                      setOpen(false);
                    }}
                    className={cn(
                      "relative flex min-h-11 items-center rounded-lg px-3.5 text-[0.95rem] font-semibold transition-colors duration-200 hover:bg-muted/80 hover:text-ieee-navy motion-reduce:transition-none",
                      isActive
                        ? "bg-muted/80 text-ieee-navy"
                        : "text-ieee-navy/85"
                    )}
                  >
                    {isActive && (
                      <span
                        aria-hidden="true"
                        style={{ backgroundColor: accentColor }}
                        className="absolute top-2 bottom-2 left-1 w-[3px] rounded-full"
                      />
                    )}
                    <span className={cn(isActive && "pl-2")}>{item.label}</span>
                  </a>
                </li>
              );
            })}
          </ul>
          {!registerUrl && (
            <div className="mt-1.5 border-t border-border/80 pt-1.5">
              <Link
                href="/events"
                onClick={() => setOpen(false)}
                className="flex min-h-11 items-center gap-2 rounded-lg px-3.5 text-[0.95rem] font-semibold text-ieee-navy/85 transition-colors duration-200 hover:bg-muted/80 hover:text-ieee-navy motion-reduce:transition-none"
              >
                <ArrowLeft className="size-4" aria-hidden="true" />
                <span>All events</span>
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
