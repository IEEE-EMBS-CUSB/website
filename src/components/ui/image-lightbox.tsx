"use client";

import Image from "next/image";
import { useEffect, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

const emptySubscribe = () => () => {};

export interface LightboxPhoto {
  id: string;
  src: string;
  alt: string;
  caption?: string;
  eyebrow?: string;
}

interface ImageLightboxProps {
  photos: readonly LightboxPhoto[];
  activeIndex: number | null;
  onChangeIndex: (index: number | null) => void;
}

export function ImageLightbox({
  photos,
  activeIndex,
  onChangeIndex,
}: ImageLightboxProps) {
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  useEffect(() => {
    if (activeIndex === null || photos.length === 0) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onChangeIndex(null);
      } else if (event.key === "ArrowRight") {
        onChangeIndex((activeIndex! + 1) % photos.length);
      } else if (event.key === "ArrowLeft") {
        onChangeIndex((activeIndex! - 1 + photos.length) % photos.length);
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [activeIndex, photos.length, onChangeIndex]);

  if (activeIndex === null || photos.length === 0 || !mounted) return null;

  const activePhoto = photos[activeIndex];
  if (!activePhoto) return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={activePhoto.caption ?? activePhoto.alt}
      className="fixed inset-0 z-[80] flex items-center justify-center bg-[#050b14]/94 p-4 backdrop-blur-sm desktop:p-8"
      onClick={() => onChangeIndex(null)}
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
            onClick={() => onChangeIndex(null)}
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
            quality={90}
            className="object-contain"
          />
        </div>

        {(activePhoto.eyebrow || activePhoto.caption || photos.length > 1) && (
          <div className="flex items-center justify-between gap-4">
            <div className="min-w-0">
              {activePhoto.eyebrow && (
                <span className="mb-0.5 block font-mono text-xs font-semibold tracking-[0.08em] text-embs-lilac uppercase">
                  {activePhoto.eyebrow}
                </span>
              )}
              {activePhoto.caption && (
                <p className="text-base text-white/90">{activePhoto.caption}</p>
              )}
            </div>
            {photos.length > 1 && (
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  aria-label="Previous photo"
                  onClick={() =>
                    onChangeIndex(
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
                    onChangeIndex((activeIndex + 1) % photos.length)
                  }
                  className="inline-flex size-10 cursor-pointer items-center justify-center rounded-lg border border-white/18 bg-white/8 text-white transition-colors duration-200 hover:bg-white/18 motion-reduce:transition-none"
                >
                  <ChevronRight className="size-5" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}
