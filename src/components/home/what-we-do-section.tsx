"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { ArrowUpRight } from "lucide-react";
import type { HomePageData } from "@/lib/cms/types";
import { POLAROIDS } from "@/lib/polaroids";
import { runwayProgress } from "@/lib/scroll";
import { wireCardLayout } from "@/lib/wire";

interface WhatWeDoSectionProps {
  data?: HomePageData["whatWeDo"];
}

export function WhatWeDoSection({ data }: WhatWeDoSectionProps) {
  const runwayRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Array<HTMLDivElement | null>>([]);
  const enabled = data ? data.enabled : true;
  const heading = data?.heading ?? "What we do";
  const cards = data?.cards ?? POLAROIDS;
  const cardCount = cards.length;

  useEffect(() => {
    const runway = runwayRef.current;
    const stage = stageRef.current;
    const fill = fillRef.current;
    if (!runway || !stage || !fill) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion) return;

    let lastScrollY = window.scrollY;
    let scrollVelocity = 0;

    let mobileWireProgress = 0;
    let mobileWireTarget = 0;
    let mobileWireVel = 0;
    let wireDragging = false;
    let wireDragStartX = 0;
    let wireDragStartProgress = 0;
    let wireDragMoved = false;
    let wireLastPointerX = 0;
    let wireSwipeRaf: number | null = null;
    let scrollRaf: number | null = null;

    const isMobileWireMode = () => window.innerWidth <= 960;

    function renderWireAtProgress(p: number, swingVelocity: number) {
      if (!stage || !fill) return;
      const vw = window.innerWidth;
      fill.style.width = `${Math.round(Math.max(0, Math.min(1, p)) * 100)}%`;

      const firstCard = cardRefs.current[0];
      const cardW = firstCard?.offsetWidth || (vw < 700 ? 290 : 440);
      const stageH = stage.offsetHeight || 610;
      const isMobile = isMobileWireMode();

      for (let idx = 0; idx < cardCount; idx++) {
        const el = cardRefs.current[idx];
        if (!el) continue;
        const layout = wireCardLayout({
          count: cardCount,
          vw,
          cardW,
          stageH,
          swingVelocity,
          p,
          idx,
          isMobile,
        });
        el.style.transform = `translate3d(${layout.x.toFixed(1)}px, ${layout.y.toFixed(1)}px, 0) scale(${layout.scale.toFixed(3)}) rotate(${layout.rotate.toFixed(2)}deg)`;
        el.style.opacity = String(layout.opacity);
      }
    }

    function animateMobileWireSnap() {
      if (!isMobileWireMode()) {
        wireSwipeRaf = null;
        return;
      }
      const diff = mobileWireTarget - mobileWireProgress;
      mobileWireProgress += diff * 0.16;
      mobileWireVel *= 0.82;
      renderWireAtProgress(
        mobileWireProgress,
        wireDragging ? mobileWireVel : diff * 80
      );

      if (
        wireDragging ||
        Math.abs(diff) > 0.001 ||
        Math.abs(mobileWireVel) > 0.15
      ) {
        wireSwipeRaf = window.requestAnimationFrame(animateMobileWireSnap);
      } else {
        mobileWireProgress = mobileWireTarget;
        renderWireAtProgress(mobileWireProgress, 0);
        wireSwipeRaf = null;
      }
    }

    function startWireDrag(clientX: number) {
      if (!isMobileWireMode() || !stage) return;
      wireDragging = true;
      wireDragMoved = false;
      wireDragStartX = clientX;
      wireLastPointerX = clientX;
      wireDragStartProgress = mobileWireProgress;
      mobileWireVel = 0;
      stage.classList.add("is-dragging");
      if (wireSwipeRaf === null) {
        wireSwipeRaf = window.requestAnimationFrame(animateMobileWireSnap);
      }
    }

    function moveWireDrag(clientX: number) {
      if (!wireDragging || !isMobileWireMode()) return;
      const dx = clientX - wireDragStartX;
      if (Math.abs(dx) > 8) wireDragMoved = true;

      const cardW = cardRefs.current[0]?.offsetWidth || 290;
      const totalSpan = Math.max(1, cardCount - 1) * (cardW + 34);
      const nextP = Math.max(
        -0.06,
        Math.min(1.06, wireDragStartProgress - dx / Math.max(1, totalSpan))
      );
      mobileWireVel = Math.max(
        -28,
        Math.min(28, (wireLastPointerX - clientX) * 0.9)
      );
      wireLastPointerX = clientX;
      mobileWireTarget = nextP;
      mobileWireProgress = nextP;
    }

    function endWireDrag() {
      if (!wireDragging || !stage) return;
      wireDragging = false;
      stage.classList.remove("is-dragging");

      const stepCount = Math.max(1, cardCount - 1);
      const projected = mobileWireProgress + mobileWireVel * 0.008;
      const snappedIdx = Math.max(
        0,
        Math.min(stepCount, Math.round(projected * stepCount))
      );
      mobileWireTarget = snappedIdx / stepCount;
      if (wireSwipeRaf === null) {
        wireSwipeRaf = window.requestAnimationFrame(animateMobileWireSnap);
      }
    }

    function updateFromScroll() {
      if (!runway) return;
      const nowY = window.scrollY;
      scrollVelocity = Math.max(
        -24,
        Math.min(24, (nowY - lastScrollY) * 0.35)
      );
      lastScrollY = nowY;

      if (isMobileWireMode()) {
        renderWireAtProgress(
          mobileWireProgress,
          wireDragging ? mobileWireVel : 0
        );
      } else {
        if (wireDragging && stage) {
          wireDragging = false;
          stage.classList.remove("is-dragging");
        }
        const rect = runway.getBoundingClientRect();
        const p = runwayProgress(
          rect.top,
          runway.offsetHeight,
          window.innerHeight
        );
        renderWireAtProgress(p, scrollVelocity);
      }
    }

    function handleScroll() {
      if (scrollRaf !== null) return;
      scrollRaf = window.requestAnimationFrame(() => {
        updateFromScroll();
        scrollRaf = null;
      });
    }

    function handlePointerDown(e: PointerEvent) {
      if (!isMobileWireMode()) return;
      startWireDrag(e.clientX);
    }

    function handlePointerMove(e: PointerEvent) {
      if (wireDragging) moveWireDrag(e.clientX);
    }

    function handleStageClickCapture(e: MouseEvent) {
      if (wireDragMoved) {
        e.preventDefault();
        e.stopPropagation();
        wireDragMoved = false;
      }
    }

    updateFromScroll();

    stage.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", endWireDrag);
    window.addEventListener("pointercancel", endWireDrag);
    stage.addEventListener("click", handleStageClickCapture, true);
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", updateFromScroll);

    return () => {
      stage.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", endWireDrag);
      window.removeEventListener("pointercancel", endWireDrag);
      stage.removeEventListener("click", handleStageClickCapture, true);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", updateFromScroll);
      if (wireSwipeRaf !== null) window.cancelAnimationFrame(wireSwipeRaf);
      if (scrollRaf !== null) window.cancelAnimationFrame(scrollRaf);
    };
  }, [cardCount]);

  if (!enabled || cards.length === 0) return null;

  return (
    <section
      id="what-we-do"
      aria-label={heading}
      className="what-we-do-section relative z-[2] border-b border-border"
    >
      <div className="mx-auto max-w-[1320px] px-5 pt-[54px] pb-2.5 desktop:px-7 desktop:pt-[76px] desktop:pb-[18px]">
        <h2 className="text-[clamp(2.2rem,4.2vw,3.4rem)] leading-[1.06] font-extrabold tracking-[-0.035em] text-ieee-navy">
          {heading}
        </h2>
      </div>

      <div className="wire-runway" ref={runwayRef} data-scroll-runway>
        <div className="wire-sticky">
          <div className="wire-stage" ref={stageRef}>
            <svg
              className="wire-svg pointer-events-none absolute inset-0 z-[1] size-full"
              viewBox="0 0 1440 610"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <path
                d="M 0 26 Q 720 122 1440 26"
                fill="none"
                stroke="#2c3e55"
                strokeWidth="3"
                strokeLinecap="round"
              />
              <path
                d="M 0 29 Q 720 125 1440 29"
                fill="none"
                stroke="rgba(255,255,255,0.65)"
                strokeWidth="1"
              />
            </svg>

            {cards.map((item, idx) => (
              <div
                key={item.route}
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                className="wire-polaroid-anchor"
              >
                <div className="clothespin" aria-hidden="true" />
                <Link href={item.route} className="polaroid">
                  <div className="polaroid-photo-wrap relative aspect-square w-full overflow-hidden bg-[var(--photo-placeholder)]">
                    <Image
                      src={item.img}
                      alt={item.alt}
                      fill
                      sizes="(max-width: 960px) 74vw, 440px"
                      className="block object-cover"
                    />
                  </div>
                  <div className="absolute right-3.5 bottom-2.5 left-3.5 flex items-baseline justify-between gap-2 desktop:right-[18px] desktop:bottom-3.5 desktop:left-[18px]">
                    <span className="font-hand text-[1.85rem] leading-none font-bold text-ink-card desktop:text-[2.3rem]">
                      {item.caption}
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono text-[0.75rem] font-semibold text-embs-purple desktop:text-[0.84rem]">
                      {item.route}
                      <ArrowUpRight className="size-3" aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              </div>
            ))}
          </div>

          <div
            className="wire-progress-bar absolute bottom-[18px] left-1/2 -translate-x-1/2 desktop:bottom-8"
            aria-hidden="true"
          >
            <div className="h-1 w-[200px] overflow-hidden rounded-full bg-[var(--rail-track)]">
              <div
                ref={fillRef}
                className="h-full w-0 rounded-full bg-embs-purple"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
