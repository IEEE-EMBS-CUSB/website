import Image from "next/image";
import type { CommitteeItem } from "@/lib/committees";
import { cn } from "@/lib/utils";

interface CommitteeRowProps {
  committee: CommitteeItem;
  imagePosition: "left" | "right";
  preload?: boolean;
}

export function CommitteeRow({
  committee,
  imagePosition,
  preload = false,
}: CommitteeRowProps) {
  const isImageLeft = imagePosition === "left";

  return (
    <article
      id={committee.slug}
      aria-labelledby={`committee-${committee.slug}`}
      data-image-position={imagePosition}
      className="scroll-mt-[120px] grid grid-cols-1 items-center gap-7 py-11 desktop:scroll-mt-[136px] desktop:grid-cols-2 desktop:gap-16 desktop:py-16"
    >
      <div className={cn(isImageLeft ? "desktop:order-2" : "desktop:order-1")}>
        <h3
          id={`committee-${committee.slug}`}
          className="text-balance text-[clamp(1.55rem,2.4vw,2.1rem)] leading-[1.18] font-bold tracking-[-0.025em] text-ieee-navy"
        >
          {committee.name}
        </h3>

        <p className="mt-3 text-[1.02rem] leading-[1.52] font-bold text-ieee-navy desktop:text-[1.08rem]">
          {committee.lead}
        </p>

        <p className="mt-4 max-w-[56ch] text-[0.98rem] leading-[1.75] text-foreground/82 desktop:text-[1.02rem]">
          {committee.description}
        </p>
      </div>

      <figure
        className={cn(
          "relative aspect-[16/10] w-full overflow-hidden rounded-[6px] bg-[var(--photo-placeholder)] shadow-[0_12px_28px_rgba(15,28,46,0.08)] ring-1 ring-inset ring-ieee-navy/8",
          isImageLeft ? "desktop:order-1" : "desktop:order-2"
        )}
      >
        <Image
          src={committee.image.src}
          alt={committee.image.alt}
          fill
          preload={preload}
          sizes="(max-width: 960px) 100vw, 46vw"
          style={
            committee.image.objectPosition
              ? { objectPosition: committee.image.objectPosition }
              : undefined
          }
          className="object-cover"
        />
      </figure>
    </article>
  );
}
