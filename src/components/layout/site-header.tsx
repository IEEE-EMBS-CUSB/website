"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, Menu, X } from "lucide-react";
import { getSiteSettingsSync } from "@/lib/cms/site-settings-defaults";
import type { SiteSettings } from "@/lib/cms/types";
import { isEventDetailPath } from "@/lib/event-nav";
import { cn } from "@/lib/utils";

interface SiteHeaderProps {
  settings?: SiteSettings;
  forceVisible?: boolean;
}

export function SiteHeader({
  settings = getSiteSettingsSync(),
  forceVisible = false,
}: SiteHeaderProps) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const hiddenForEventPage = !forceVisible && isEventDetailPath(pathname);

  useEffect(() => {
    if (!open || hiddenForEventPage) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, hiddenForEventPage]);

  if (hiddenForEventPage) return null;

  const headerCtaClassName =
    "inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-embs-purple px-3 text-[0.8rem] font-semibold text-white shadow-[0_4px_12px_rgba(0,0,0,0.12)] transition-[background-color,transform,box-shadow] duration-200 hover:-translate-y-px hover:bg-embs-purple-deep hover:shadow-[0_8px_18px_rgba(0,0,0,0.16)] motion-reduce:transition-none motion-reduce:hover:translate-y-0 desktop:h-10 desktop:gap-2 desktop:px-[18px] desktop:text-[0.88rem]";

  return (
    <header className="pointer-events-none fixed inset-x-0 top-[10px] z-[60] w-full max-w-full px-3 desktop:top-[14px] desktop:px-[22px]">
      <nav
        aria-label="Primary"
        className="pointer-events-auto mx-auto flex h-[54px] w-full max-w-[1360px] items-center justify-between gap-3 rounded-[12px] border border-[rgba(15,28,46,0.08)] bg-white/80 px-3 shadow-[0_8px_28px_rgba(0,0,0,0.06)] backdrop-blur-lg desktop:h-16 desktop:gap-6 desktop:rounded-[14px] desktop:pr-4 desktop:pl-6"
      >
        <Link
          href="/"
          aria-label={`${settings.siteTitle} Home`}
          className="inline-flex min-w-0 shrink-0 items-center"
        >
          <Image
            src={settings.brandLogo.src}
            alt={settings.brandLogo.alt}
            width={settings.brandLogo.width ?? 102}
            height={settings.brandLogo.height ?? 40}
            preload
            className="block h-[28px] w-auto desktop:h-10"
          />
        </Link>

        <ul className="hidden list-none items-center gap-7 desktop:flex">
          {settings.navLinks.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname === item.href ||
                  pathname.startsWith(`${item.href}/`);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "text-[0.92rem] font-semibold underline-offset-4 transition-colors duration-200 hover:text-embs-purple motion-reduce:transition-none",
                    isActive ? "text-embs-purple" : "text-ieee-navy/85"
                  )}
                >
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="flex shrink-0 items-center gap-2 desktop:gap-2.5">
          {settings.headerCta.external ? (
            <a
              href={settings.headerCta.href}
              target="_blank"
              rel="noopener noreferrer"
              className={headerCtaClassName}
            >
              <span>{settings.headerCta.label}</span>
              <ArrowUpRight className="size-[15px]" aria-hidden="true" />
            </a>
          ) : (
            <Link href={settings.headerCta.href} className={headerCtaClassName}>
              <span>{settings.headerCta.label}</span>
              <ArrowRight className="size-[15px]" aria-hidden="true" />
            </Link>
          )}

          <button
            ref={buttonRef}
            type="button"
            aria-expanded={open}
            aria-controls="mobile-nav-drawer"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((prev) => !prev)}
            className="inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-border bg-white text-ieee-navy transition-colors duration-200 hover:border-embs-purple hover:text-embs-purple motion-reduce:transition-none desktop:hidden"
          >
            {open ? (
              <X className="size-5" aria-hidden="true" />
            ) : (
              <Menu className="size-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </nav>

      <div
        id="mobile-nav-drawer"
        hidden={!open}
        className={cn(
          "pointer-events-auto mx-auto mt-2 w-full max-w-[1360px] rounded-[12px] border border-[rgba(15,28,46,0.08)] bg-white/96 p-2.5 shadow-[0_16px_36px_rgba(0,0,0,0.12)] backdrop-blur-lg desktop:hidden",
          open ? "block" : "hidden"
        )}
      >
        <ul className="flex list-none flex-col gap-0.5">
          {settings.navLinks.map((item) => {
            const isActive =
              item.href === "/"
                ? pathname === "/"
                : pathname === item.href ||
                  pathname.startsWith(`${item.href}/`);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  onClick={() => setOpen(false)}
                  className={cn(
                    "flex min-h-11 items-center rounded-lg px-3.5 text-[0.95rem] font-semibold transition-colors duration-200 hover:bg-embs-purple-tint hover:text-embs-purple motion-reduce:transition-none",
                    isActive
                      ? "bg-embs-purple-tint text-embs-purple"
                      : "text-ieee-navy"
                  )}
                >
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </header>
  );
}
