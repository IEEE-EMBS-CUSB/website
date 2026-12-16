import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

export interface PageBannerConfig {
  title: string;
  subtitle: string;
  imageSrc: string;
  imageAlt: string;
  imagePosition?: string;
  logoSrc?: string;
  logoAlt?: string;
  logoInvert?: boolean;
  ctaHref?: string;
  ctaLabel?: string;
  ctaExternal?: boolean;
  scrimDirection?: "bottom" | "left";
}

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
          "mx-auto max-w-[1200px] px-5 pt-28 pb-9 desktop:px-8 desktop:pt-36 desktop:pb-12",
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

  const scrimClass =
    banner.scrimDirection === "left"
      ? "bg-[linear-gradient(105deg,rgba(0,22,48,0.94)_0%,rgba(0,32,68,0.82)_44%,rgba(0,40,85,0.22)_82%,rgba(0,40,85,0.12)_100%)]"
      : "bg-[linear-gradient(180deg,rgba(0,40,85,0.28)_0%,rgba(0,40,85,0.44)_44%,rgba(0,26,56,0.92)_82%,rgba(0,22,48,0.98)_100%)]";

  return (
    <section
      data-slot="page-banner"
      aria-labelledby={headingId}
      className={cn(
        "relative flex min-h-[76svh] items-end overflow-hidden bg-ieee-navy desktop:min-h-[84svh]",
        className
      )}
    >
      <Image
        src={banner.imageSrc}
        alt={banner.imageAlt}
        fill
        preload
        sizes="100vw"
        style={
          banner.imagePosition
            ? { objectPosition: banner.imagePosition }
            : undefined
        }
        className="object-cover"
      />
      <div aria-hidden="true" className={cn("absolute inset-0", scrimClass)} />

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
                className="inline-flex h-12 items-center gap-2 rounded-lg bg-cubes-gold px-6 text-sm font-bold text-ieee-navy transition-[background-color,transform] duration-200 hover:-translate-y-px hover:bg-[#ffd24d] motion-reduce:transition-none motion-reduce:hover:translate-y-0"
              >
                <span>{banner.ctaLabel}</span>
                <ArrowUpRight className="size-4" aria-hidden="true" />
              </a>
            ) : (
              <Link
                href={banner.ctaHref}
                className="inline-flex h-12 items-center gap-2 rounded-lg bg-cubes-gold px-6 text-sm font-bold text-ieee-navy transition-[background-color,transform] duration-200 hover:-translate-y-px hover:bg-[#ffd24d] motion-reduce:transition-none motion-reduce:hover:translate-y-0"
              >
                <span>{banner.ctaLabel}</span>
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
