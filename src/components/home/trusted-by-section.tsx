import Image from "next/image";
import { CHAPTER_PARTNER_LOGOS } from "@/lib/cms/site-settings-defaults";
import type { HomePageData, PartnerLogo } from "@/lib/cms/types";
import { cn } from "@/lib/utils";

const DEFAULT_PARTNERS: readonly PartnerLogo[] = [
  CHAPTER_PARTNER_LOGOS.sbme,
  CHAPTER_PARTNER_LOGOS.cairoUniversity,
  CHAPTER_PARTNER_LOGOS.engineeringFaculty,
  CHAPTER_PARTNER_LOGOS.cubes,
  CHAPTER_PARTNER_LOGOS.gesca,
  CHAPTER_PARTNER_LOGOS.ieeeEmbs,
];

function computeLogoBox(partner: PartnerLogo): { width: number; height: number } {
  const maxW = 165;
  const maxH = partner.square ? 58 : 52;
  const rawW = partner.width > 0 ? partner.width : maxW;
  const rawH = partner.height > 0 ? partner.height : maxH;
  const scale = Math.min(maxW / rawW, maxH / rawH, 1);
  return {
    width: Math.max(48, Math.round(rawW * scale)),
    height: Math.max(28, Math.round(rawH * scale)),
  };
}

function PartnerSlot({
  partner,
  decorative,
}: {
  partner: PartnerLogo;
  decorative: boolean;
}) {
  const box = computeLogoBox(partner);

  const image = (
    <span
      className="relative block shrink-0"
      style={{ width: box.width, height: box.height }}
    >
      <Image
        src={partner.logoSrc}
        alt={decorative ? "" : partner.alt}
        width={partner.width}
        height={partner.height}
        loading="eager"
        className={cn(
          "block size-full object-contain mix-blend-multiply",
          partner.square && "rounded-[6px]"
        )}
      />
    </span>
  );

  return (
    <div
      className="logo-slot"
      title={decorative ? undefined : partner.name}
      aria-hidden={decorative ? true : undefined}
    >
      {!decorative && partner.href ? (
        <a
          href={partner.href}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center transition-opacity duration-200 hover:opacity-80 motion-reduce:transition-none"
        >
          {image}
        </a>
      ) : (
        image
      )}
    </div>
  );
}

interface TrustedBySectionProps {
  data?: HomePageData["trustedBy"];
}

export function TrustedBySection({ data }: TrustedBySectionProps) {
  if (data && !data.enabled) return null;

  const heading = data?.heading ?? "Trusted by";
  const partners = data?.partners ?? DEFAULT_PARTNERS;

  if (partners.length === 0) return null;

  // Ensure each animated half is wider than ultrawide / zoomed-out viewports
  // so translate3d(-50%, 0, 0) loops seamlessly without snapping.
  const repeatsPerHalf = Math.max(2, Math.ceil(12 / partners.length));
  const repeatIndices = Array.from({ length: repeatsPerHalf }, (_, idx) => idx);

  return (
    <section
      id="trusted-by"
      aria-label={heading}
      className="relative z-[2] overflow-hidden border-b border-border bg-white/72 pt-[68px] pb-[76px]"
    >
      <div className="mx-auto mb-[38px] max-w-[1320px] px-7 text-center">
        <h2 className="text-[clamp(1.5rem,2.5vw,2rem)] font-extrabold tracking-[-0.025em] text-ieee-navy">
          {heading}
        </h2>
      </div>

      <div className="marquee-viewport">
        <div className="marquee-track">
          <div className="flex shrink-0 items-center gap-16 pr-16">
            {repeatIndices.map((rep) =>
              partners.map((partner) => (
                <PartnerSlot
                  key={`g1-${rep}-${partner.id}`}
                  partner={partner}
                  decorative={rep > 0}
                />
              ))
            )}
          </div>

          <div
            className="flex shrink-0 items-center gap-16 pr-16"
            aria-hidden="true"
          >
            {repeatIndices.map((rep) =>
              partners.map((partner) => (
                <PartnerSlot
                  key={`g2-${rep}-${partner.id}`}
                  partner={partner}
                  decorative
                />
              ))
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
