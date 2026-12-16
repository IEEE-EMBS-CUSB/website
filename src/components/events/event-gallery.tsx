"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Maximize2, X } from "lucide-react";
import type { EventGalleryPhoto } from "@/lib/events";
import { cn } from "@/lib/utils";

interface EventGalleryProps {
  photos: readonly EventGalleryPhoto[];
  eventTitle: string;
  heading?: string;
  subtitle?: string;
}

interface GalleryTileLayout {
  gridClass: string;
  sizes: string;
}

function getGalleryTileLayout(index: number, total: number): GalleryTileLayout {
  if (total === 1) {
    return {
      gridClass: "col-span-2 desktop:col-span-12 aspect-[16/9]",
      sizes: "(max-width: 960px) 100vw, 1136px",
    };
  }

  if (total === 2) {
    return {
      gridClass: "col-span-2 desktop:col-span-6 aspect-[16/10]",
      sizes: "(max-width: 960px) 100vw, 560px",
    };
  }

  if (total === 3) {
    if (index === 0) {
      return {
        gridClass:
          "col-span-2 desktop:col-span-4 aspect-[16/10] desktop:aspect-[4/3]",
        sizes: "(max-width: 960px) 100vw, 370px",
      };
    }
    return {
      gridClass: "col-span-1 desktop:col-span-4 aspect-[4/3]",
      sizes: "(max-width: 960px) 50vw, 370px",
    };
  }

  if (total === 4) {
    if (index === 0 || index === 3) {
      return {
        gridClass: "col-span-2 desktop:col-span-7 aspect-[16/10]",
        sizes: "(max-width: 960px) 100vw, 660px",
      };
    }
    return {
      gridClass:
        "col-span-1 desktop:col-span-5 aspect-[4/3] desktop:aspect-auto desktop:h-full",
      sizes: "(max-width: 960px) 50vw, 465px",
    };
  }

  const remainder = total % 3;

  if (remainder === 2) {
    // Balanced 7 + 5 lead row followed by crisp 3-up (4 + 4 + 4) rows.
    if (index === 0) {
      return {
        gridClass: "col-span-2 desktop:col-span-7 aspect-[16/10]",
        sizes: "(max-width: 960px) 100vw, 660px",
      };
    }
    if (index === 1) {
      return {
        gridClass:
          "col-span-2 desktop:col-span-5 aspect-[16/10] desktop:aspect-auto desktop:h-full",
        sizes: "(max-width: 960px) 100vw, 465px",
      };
    }
    const isTrailingOddMobile = index === total - 1 && (total - 2) % 2 === 1;
    return {
      gridClass: isTrailingOddMobile
        ? "col-span-2 desktop:col-span-4 aspect-[16/10] desktop:aspect-[4/3]"
        : "col-span-1 desktop:col-span-4 aspect-[4/3]",
      sizes: "(max-width: 960px) 50vw, 370px",
    };
  }

  if (remainder === 1) {
    if (index === 0 || index === 3) {
      return {
        gridClass: "col-span-2 desktop:col-span-7 aspect-[16/10]",
        sizes: "(max-width: 960px) 100vw, 660px",
      };
    }
    if (index === 1 || index === 2) {
      return {
        gridClass:
          "col-span-1 desktop:col-span-5 aspect-[4/3] desktop:aspect-auto desktop:h-full",
        sizes: "(max-width: 960px) 50vw, 465px",
      };
    }
    const isTrailingOddMobile = index === total - 1 && (total - 4) % 2 === 1;
    return {
      gridClass: isTrailingOddMobile
        ? "col-span-2 desktop:col-span-4 aspect-[16/10] desktop:aspect-[4/3]"
        : "col-span-1 desktop:col-span-4 aspect-[4/3]",
      sizes: "(max-width: 960px) 50vw, 370px",
    };
  }

  const isTrailingOddMobile = index === total - 1 && total % 2 === 1;
  return {
    gridClass: isTrailingOddMobile
      ? "col-span-2 desktop:col-span-4 aspect-[16/10] desktop:aspect-[4/3]"
      : "col-span-1 desktop:col-span-4 aspect-[4/3]",
    sizes: "(max-width: 960px) 50vw, 370px",
  };
}

export function EventGallery({
  photos,
  eventTitle,
  heading = "Event gallery",
  subtitle,
}: EventGalleryProps) {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  useEffect(() => {
    if (activeIndex === null) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setActiveIndex(null);
      } else if (event.key === "ArrowRight") {
        setActiveIndex((prev) =>
          prev === null ? null : (prev + 1) % photos.length
        );
      } else if (event.key === "ArrowLeft") {
        setActiveIndex((prev) =>
          prev === null ? null : (prev - 1 + photos.length) % photos.length
        );
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [activeIndex, photos.length]);

  if (photos.length === 0) return null;

  const activePhoto = activeIndex !== null ? photos[activeIndex] : null;
  const description =
    subtitle ??
    `Moments captured across ${eventTitle}. Select any photograph to view it full screen.`;

  return (
    <section
      aria-labelledby="event-gallery-heading"
      data-slot="event-gallery"
      className="border-t border-border bg-white"
    >
      <div className="mx-auto max-w-[1200px] px-5 py-16 desktop:px-8 desktop:py-24">
        <div className="flex flex-col justify-between gap-3 pb-10 desktop:flex-row desktop:items-end">
          <div>
            <h2
              id="event-gallery-heading"
              className="text-balance text-[clamp(1.85rem,3.2vw,2.6rem)] leading-[1.1] font-extrabold tracking-[-0.03em] text-ieee-navy"
            >
              {heading}
            </h2>
            <p className="mt-2.5 max-w-[54ch] text-base leading-[1.68] text-muted-foreground">
              {description}
            </p>
          </div>
          <p className="text-sm font-semibold text-muted-foreground tabular-nums">
            {photos.length} photos
          </p>
        </div>

        <div
          data-slot="event-gallery-grid"
          className="grid grid-cols-2 gap-3 desktop:grid-cols-12"
        >
          {photos.map((photo, index) => {
            const layout = getGalleryTileLayout(index, photos.length);

            return (
              <figure
                key={photo.id}
                className={cn(
                  "group relative overflow-hidden rounded-[6px] bg-[var(--photo-placeholder)] ring-1 ring-inset ring-ieee-navy/10",
                  layout.gridClass
                )}
              >
                <button
                  type="button"
                  aria-label={`Open photo: ${photo.caption ?? photo.alt}`}
                  onClick={() => setActiveIndex(index)}
                  className="relative block h-full w-full cursor-pointer overflow-hidden text-left focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-embs-purple"
                >
                  <Image
                    src={photo.src}
                    alt={photo.alt}
                    fill
                    sizes={layout.sizes}
                    style={
                      photo.objectPosition
                        ? { objectPosition: photo.objectPosition }
                        : undefined
                    }
                    className="object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.035] motion-reduce:transition-none motion-reduce:group-hover:scale-100"
                  />

                  <div className="pointer-events-none absolute inset-0 flex flex-col justify-between bg-[linear-gradient(180deg,rgba(6,13,24,0.12)_0%,transparent_44%,rgba(6,13,24,0.82)_100%)] p-4 opacity-0 transition-opacity duration-250 ease-out group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none">
                    <div className="flex justify-end">
                      <span className="inline-flex size-8 items-center justify-center rounded-full bg-black/45 text-white/90 backdrop-blur-xs">
                        <Maximize2 className="size-3.5" aria-hidden="true" />
                      </span>
                    </div>
                    {photo.caption && (
                      <figcaption className="max-w-[44ch] text-sm leading-[1.45] font-medium text-white/95">
                        {photo.caption}
                      </figcaption>
                    )}
                  </div>
                </button>
              </figure>
            );
          })}
        </div>
      </div>

      {activePhoto && activeIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activePhoto.caption ?? activePhoto.alt}
          className="fixed inset-0 z-[80] flex items-center justify-center bg-[#050b14]/94 p-4 backdrop-blur-sm desktop:p-8"
          onClick={() => setActiveIndex(null)}
        >
          <div
            className="relative flex w-full max-w-5xl flex-col gap-4"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between text-sm text-white/75">
              <span className="font-semibold tabular-nums">
                {activeIndex + 1} / {photos.length}
              </span>
              <button
                type="button"
                aria-label="Close photo viewer"
                onClick={() => setActiveIndex(null)}
                className="inline-flex size-10 cursor-pointer items-center justify-center rounded-lg border border-white/18 bg-white/8 text-white transition-colors duration-200 hover:bg-white/18 motion-reduce:transition-none"
              >
                <X className="size-5" aria-hidden="true" />
              </button>
            </div>

            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[6px] bg-black/50">
              <Image
                src={activePhoto.src}
                alt={activePhoto.alt}
                fill
                sizes="90vw"
                className="object-contain"
              />
            </div>

            <div className="flex items-center justify-between gap-4">
              <p className="text-base text-white/90">
                {activePhoto.caption ?? activePhoto.alt}
              </p>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  aria-label="Previous photo"
                  onClick={() =>
                    setActiveIndex(
                      (activeIndex - 1 + photos.length) % photos.length
                    )
                  }
                  className="inline-flex size-10 cursor-pointer items-center justify-center rounded-lg border border-white/18 bg-white/8 text-white transition-colors duration-200 hover:bg-white/18 motion-reduce:transition-none"
                >
                  <ChevronLeft className="size-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  aria-label="Next photo"
                  onClick={() =>
                    setActiveIndex((activeIndex + 1) % photos.length)
                  }
                  className="inline-flex size-10 cursor-pointer items-center justify-center rounded-lg border border-white/18 bg-white/8 text-white transition-colors duration-200 hover:bg-white/18 motion-reduce:transition-none"
                >
                  <ChevronRight className="size-5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
