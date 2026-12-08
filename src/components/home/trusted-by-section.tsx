import Image from "next/image";
import { cn } from "@/lib/utils";

type PartnerItem =
  | {
      kind: "image";
      id: string;
      title: string;
      alt: string;
      src: string;
      width: number;
      height: number;
      square?: boolean;
    }
  | {
      kind: "wordmark";
      id: string;
      title: string;
      brand: string;
      sublabel: string;
    };

const PARTNERS: readonly PartnerItem[] = [
  {
    kind: "image",
    id: "sbme",
    title: "SBME Cairo University",
    alt: "SBME Cairo University",
    src: "/images/sbme-logo-2.png",
    width: 165,
    height: 98,
  },
  {
    kind: "image",
    id: "cairo-university",
    title: "Cairo University",
    alt: "Cairo University",
    src: "/images/cairo-university-logo.png",
    width: 100,
    height: 128,
  },
  {
    kind: "image",
    id: "engineering-faculty",
    title: "Faculty of Engineering, Cairo University",
    alt: "Faculty of Engineering, Cairo University",
    src: "/images/engineering-faculty-logo.png",
    width: 104,
    height: 104,
  },
  {
    kind: "wordmark",
    id: "siemens",
    title: "Siemens Healthineers (Placeholder)",
    brand: "SIEMENS",
    sublabel: "Healthineers · Mock",
  },
  {
    kind: "image",
    id: "cubes",
    title: "CUBES Summit",
    alt: "CUBES",
    src: "/images/cubes-logo.png",
    width: 165,
    height: 49,
  },
  {
    kind: "image",
    id: "gesca",
    title: "GESCA",
    alt: "GESCA",
    src: "/images/gesca-silver.jpeg",
    width: 116,
    height: 116,
    square: true,
  },
  {
    kind: "image",
    id: "ieee-embs",
    title: "IEEE EMBS Cairo University",
    alt: "IEEE EMBS",
    src: "/ieee-embs-logo.png",
    width: 133,
    height: 52,
  },
];

function PartnerSlot({
  partner,
  decorative,
}: {
  partner: PartnerItem;
  decorative: boolean;
}) {
  return (
    <div
      className="logo-slot"
      title={decorative ? undefined : partner.title}
      aria-hidden={decorative ? true : undefined}
    >
      {partner.kind === "image" ? (
        <Image
          src={partner.src}
          alt={decorative ? "" : partner.alt}
          width={partner.width}
          height={partner.height}
          className={cn(
            "block w-auto max-w-[165px] object-contain mix-blend-multiply",
            partner.square ? "max-h-[58px] rounded-[6px]" : "max-h-[52px]"
          )}
        />
      ) : (
        <span className="inline-flex flex-col font-heading text-[1.25rem] leading-none font-extrabold tracking-[0.08em] text-embs-teal">
          {partner.brand}
          <small className="mt-[3px] font-sans text-[0.7rem] font-semibold tracking-[0.08em] text-muted-foreground">
            {partner.sublabel}
          </small>
        </span>
      )}
    </div>
  );
}

export function TrustedBySection() {
  return (
    <section
      id="trusted-by"
      aria-label="Trusted by"
      className="relative z-[2] overflow-hidden border-b border-border bg-white/72 pt-[68px] pb-[76px]"
    >
      <div className="mx-auto mb-[38px] max-w-[1320px] px-7 text-center">
        <h2 className="text-[clamp(1.5rem,2.5vw,2rem)] font-extrabold tracking-[-0.025em] text-ieee-navy">
          Trusted by
        </h2>
      </div>

      <div className="marquee-viewport">
        <div className="marquee-track">
          <div className="flex shrink-0 items-center gap-16 pr-16">
            {PARTNERS.map((partner) => (
              <PartnerSlot
                key={`g1-a-${partner.id}`}
                partner={partner}
                decorative={false}
              />
            ))}
            {PARTNERS.map((partner) => (
              <PartnerSlot
                key={`g1-b-${partner.id}`}
                partner={partner}
                decorative
              />
            ))}
          </div>

          <div
            className="flex shrink-0 items-center gap-16 pr-16"
            aria-hidden="true"
          >
            {PARTNERS.map((partner) => (
              <PartnerSlot
                key={`g2-a-${partner.id}`}
                partner={partner}
                decorative
              />
            ))}
            {PARTNERS.map((partner) => (
              <PartnerSlot
                key={`g2-b-${partner.id}`}
                partner={partner}
                decorative
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
