import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { PromoBannerConfig } from "@/lib/cms/types";

interface PromoSpotlightSectionProps {
  promo: PromoBannerConfig | null;
}

export function PromoSpotlightSection({ promo }: PromoSpotlightSectionProps) {
  if (!promo?.enabled) return null;

  const ctaClassName =
    "inline-flex h-13 items-center gap-2.5 rounded-lg bg-brand-gold px-7 text-base font-extrabold text-ieee-navy shadow-[0_12px_30px_rgba(255,198,39,0.28)] transition-[background-color,transform] duration-200 hover:-translate-y-0.5 hover:bg-[#ffd24d] motion-reduce:transition-none motion-reduce:hover:translate-y-0";

  return (
    <section
      id="featured-announcement"
      data-slot="promo-option-section"
      aria-labelledby="home-promo-spotlight-heading"
      className="relative z-[2] overflow-hidden bg-[#46124f] text-white"
    >
      <div
        aria-hidden="true"
        className="relative z-10 h-1 w-full bg-brand-gold"
      />

      {promo.image && (
        <Image
          src={promo.image.src}
          alt={promo.image.alt}
          fill
          sizes="100vw"
          style={
            promo.image.objectPosition
              ? { objectPosition: promo.image.objectPosition }
              : undefined
          }
          className="object-cover"
        />
      )}

      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[linear-gradient(100deg,#4d1357_0%,#6b1e76_38%,rgba(15,28,46,0.82)_68%,rgba(15,28,46,0.34)_100%)]"
      />

      <div className="relative z-10 mx-auto max-w-[1200px] px-5 py-16 desktop:px-8 desktop:py-22">
        <div className="max-w-[660px]">
          <h2
            id="home-promo-spotlight-heading"
            className="text-balance text-[clamp(2rem,4.1vw,3.25rem)] leading-[1.02] font-extrabold tracking-[-0.035em] text-white"
          >
            {promo.title}
          </h2>

          {promo.description && (
            <p className="mt-4 max-w-[54ch] text-base leading-[1.7] text-white/88 desktop:text-[1.06rem]">
              {promo.description}
            </p>
          )}

          <div className="mt-8 flex flex-wrap items-center gap-5">
            {promo.external ? (
              <a
                href={promo.ctaHref}
                target="_blank"
                rel="noopener noreferrer"
                className={ctaClassName}
              >
                <span>{promo.ctaLabel}</span>
                <ArrowRight className="size-5" aria-hidden="true" />
              </a>
            ) : (
              <Link href={promo.ctaHref} className={ctaClassName}>
                <span>{promo.ctaLabel}</span>
                <ArrowRight className="size-5" aria-hidden="true" />
              </Link>
            )}
          </div>
        </div>
      </div>

      <div aria-hidden="true" className="relative z-10 h-1 w-full bg-brand-gold" />
    </section>
  );
}
