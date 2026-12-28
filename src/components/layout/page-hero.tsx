import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { buildPageBannerScrim } from "@/lib/banner-scrim";
import type { PageBannerConfig } from "@/lib/cms/types";
import { resolveEventHeroLayout } from "@/lib/event-media";
import { cn } from "@/lib/utils";

export type { PageBannerConfig };

interface PageHeroProps {
  title: string;
  subtitle: string;
  banner?: PageBannerConfig | null;
  headingId?: string;
  className?: string;
}

export function PageHero({
  title,
  subtitle,
  banner,
  headingId = "page-hero-heading",
  className,
}: PageHeroProps) {
  if (!banner) {
    return (
      <header
        className={cn(
          "mx-auto max-w-[1200px] px-5 pt-[calc(7rem+var(--header-promo-offset,0px))] pb-9 desktop:px-8 desktop:pt-[calc(9rem+var(--header-promo-offset,0px))] desktop:pb-12",
          className
        )}
      >
        <h1
          id={headingId}
          className="text-balance text-[clamp(2.35rem,4.4vw,3.5rem)] leading-[1.08] font-extrabold tracking-[-0.03em] text-ieee-navy"
        >
          {title}
        </h1>
        <p className="mt-4 max-w-[64ch] text-base leading-[1.72] text-muted-foreground desktop:text-[1.08rem]">
          {subtitle}
        </p>
      </header>
    );
  }

  const scrim = buildPageBannerScrim(
    banner.scrimDirection,
    banner.gradientColor
  );
  const bannerLayout = resolveEventHeroLayout({
    layout: banner.layout,
    width: banner.imageWidth,
    height: banner.imageHeight,
  });
  const isPosterBanner = bannerLayout === "poster";

  return (
    <section
      data-slot="page-banner"
      data-layout={bannerLayout}
      aria-labelledby={headingId}
      style={{ backgroundColor: scrim.backgroundColor }}
      className={cn(
        "relative flex overflow-hidden bg-ieee-navy",
        isPosterBanner
          ? "min-h-[70svh] items-center desktop:min-h-[78svh]"
          : "min-h-[76svh] items-end desktop:min-h-[84svh]",
        className
      )}
    >
      <Image
        src={banner.imageSrc}
        alt={isPosterBanner ? "" : banner.imageAlt}
        aria-hidden={isPosterBanner ? true : undefined}
        fill
        preload
        sizes="100vw"
        style={
          banner.imagePosition
            ? { objectPosition: banner.imagePosition }
            : undefined
        }
        className={cn(
          "object-cover",
          isPosterBanner && "scale-110 opacity-35 blur-2xl"
        )}
      />
      <div
        aria-hidden="true"
        data-slot="page-banner-scrim"
        style={{ backgroundImage: scrim.backgroundImage }}
        className="absolute inset-0"
      />

      {isPosterBanner ? (
        <div className="relative z-10 mx-auto grid w-full max-w-[1200px] grid-cols-1 items-center gap-10 px-5 pt-28 pb-14 desktop:grid-cols-12 desktop:gap-12 desktop:px-8 desktop:pt-32 desktop:pb-20">
          <div className="desktop:col-span-7">
            {banner.logoSrc && (
              <Image
                src={banner.logoSrc}
                alt={banner.logoAlt ?? ""}
                width={154}
                height={60}
                className={cn(
                  "mb-6 block h-11 w-auto object-contain desktop:h-14",
                  banner.logoInvert && "brightness-0 invert"
                )}
              />
            )}
            <h1
              id={headingId}
              className="max-w-[16ch] text-balance text-[clamp(2.5rem,5.2vw,4.5rem)] leading-[0.98] font-extrabold tracking-[-0.035em] text-white"
            >
              {banner.title}
            </h1>
            <p className="mt-5 max-w-[54ch] text-base leading-[1.68] text-white/88 desktop:text-[1.06rem]">
              {banner.subtitle}
            </p>

            {banner.ctaHref && banner.ctaLabel && (
              <div className="mt-8">
                {banner.ctaExternal ? (
                  <a
                    href={banner.ctaHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-12 items-center gap-2 rounded-lg bg-brand-gold px-6 text-sm font-bold text-ieee-navy transition-[background-color,transform] duration-200 hover:-translate-y-px hover:bg-[#ffd24d] motion-reduce:transition-none motion-reduce:hover:translate-y-0"
                  >
                    <span>{banner.ctaLabel}</span>
                    <ArrowUpRight className="size-4" aria-hidden="true" />
                  </a>
                ) : (
                  <Link
                    href={banner.ctaHref}
                    className="inline-flex h-12 items-center gap-2 rounded-lg bg-brand-gold px-6 text-sm font-bold text-ieee-navy transition-[background-color,transform] duration-200 hover:-translate-y-px hover:bg-[#ffd24d] motion-reduce:transition-none motion-reduce:hover:translate-y-0"
                  >
                    <span>{banner.ctaLabel}</span>
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                )}
              </div>
            )}
          </div>

          <div className="desktop:col-span-5">
            <div className="mx-auto w-full max-w-[360px] overflow-hidden rounded-2xl shadow-[0_24px_64px_rgba(0,0,0,0.45)] ring-1 ring-white/15 desktop:mr-0 desktop:ml-auto">
              <Image
                src={banner.imageSrc}
                alt={banner.imageAlt}
                width={banner.imageWidth ?? 819}
                height={banner.imageHeight ?? 1024}
                preload
                sizes="(max-width: 960px) 90vw, 360px"
                className="block h-auto w-full"
              />
            </div>
          </div>
        </div>
      ) : (
        <div className="relative z-10 mx-auto w-full max-w-[1200px] px-5 pt-32 pb-14 desktop:px-8 desktop:pb-20">
        {banner.logoSrc && (
          <Image
            src={banner.logoSrc}
            alt={banner.logoAlt ?? ""}
            width={154}
            height={60}
            className={cn(
              "mb-6 block h-11 w-auto object-contain desktop:h-14",
              banner.logoInvert && "brightness-0 invert"
            )}
          />
        )}
        <h1
          id={headingId}
          className="max-w-[16ch] text-balance text-[clamp(2.5rem,5.6vw,4.8rem)] leading-[0.98] font-extrabold tracking-[-0.035em] text-white"
        >
          {banner.title}
        </h1>
        <p className="mt-5 max-w-[54ch] text-base leading-[1.68] text-white/88 desktop:text-[1.06rem]">
          {banner.subtitle}
        </p>

        {banner.ctaHref && banner.ctaLabel && (
          <div className="mt-8">
            {banner.ctaExternal ? (
              <a
                href={banner.ctaHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 items-center gap-2 rounded-lg bg-brand-gold px-6 text-sm font-bold text-ieee-navy transition-[background-color,transform] duration-200 hover:-translate-y-px hover:bg-[#ffd24d] motion-reduce:transition-none motion-reduce:hover:translate-y-0"
              >
                <span>{banner.ctaLabel}</span>
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </a>
            ) : (
              <Link
                href={banner.ctaHref}
                className="inline-flex h-12 items-center gap-2 rounded-lg bg-brand-gold px-6 text-sm font-bold text-ieee-navy transition-[background-color,transform] duration-200 hover:-translate-y-px hover:bg-[#ffd24d] motion-reduce:transition-none motion-reduce:hover:translate-y-0"
              >
                <span>{banner.ctaLabel}</span>
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            )}
          </div>
        )}
        </div>
      )}
    </section>
  );
}
