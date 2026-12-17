"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import type { HomePageData } from "@/lib/cms/types";
import { POLAROIDS } from "@/lib/polaroids";
import { runwayProgress } from "@/lib/scroll";
import { resolveMobileSnapIndex, wireCardLayout } from "@/lib/wire";

interface WhatWeDoSectionProps {
  data?: HomePageData["whatWeDo"];
}

export function WhatWeDoSection({ data }: WhatWeDoSectionProps) {
  const runwayRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<Array<HTMLDivElement | null>>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const activeIndexRef = useRef(0);
  const navigateToIndexRef = useRef<(index: number) => void>(() => {});

  const enabled = data ? data.enabled : true;
  const heading = data?.heading ?? "What we do";
  const cards = data?.cards ?? POLAROIDS;
  const cardCount = cards.length;

  const setSyncedIndex = useCallback(
    (next: number) => {
      const clamped = Math.max(0, Math.min(Math.max(0, cardCount - 1), next));
      if (activeIndexRef.current !== clamped) {
        activeIndexRef.current = clamped;
        setActiveIndex(clamped);
      }
    },
    [cardCount]
  );

  useEffect(() => {
    const runway = runwayRef.current;
    const stage = stageRef.current;
    const fill = fillRef.current;
    if (!runway || !stage || !fill || cardCount === 0) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const stepCount = Math.max(1, cardCount - 1);

    if (prefersReducedMotion) {
      navigateToIndexRef.current = (targetIdx: number) => {
        const clamped = Math.max(0, Math.min(cardCount - 1, targetIdx));
        setSyncedIndex(clamped);
        const cardEl = cardRefs.current[clamped];
        if (cardEl && typeof cardEl.scrollIntoView === "function") {
          cardEl.scrollIntoView({
            behavior: "auto",
            inline: "center",
            block: "nearest",
          });
        }
      };
      return;
    }

    let lastScrollY = window.scrollY;
    let scrollVelocity = 0;

    let mobileWireProgress =
      cardCount > 1 ? activeIndexRef.current / stepCount : 0;
    let mobileWireTarget = mobileWireProgress;
    let mobileWireVel = 0;
    let wireSwipeRaf: number | null = null;
    let scrollRaf: number | null = null;

    let dragActive = false;
    let dragAxis: "undecided" | "x" | "y" = "undecided";
    let dragStartX = 0;
    let dragStartY = 0;
    let dragStartProgress = 0;
    let dragStartIndex = 0;
    let dragLastX = 0;
    let dragLastTime = 0;
    let dragVelocityPxPerMs = 0;
    let dragMoved = false;

    const isMobileWireMode = () => window.innerWidth <= 960;

    function getStageWidth() {
      return stage?.clientWidth || window.innerWidth;
    }

    function getCardWidth(stageW: number, isMobile: boolean) {
      const measured = cardRefs.current[0]?.offsetWidth;
      if (measured && measured > 0) return measured;
      return isMobile ? Math.min(296, stageW * 0.74) : 440;
    }

    function renderWireAtProgress(p: number, swingVelocity: number) {
      if (!stage || !fill) return;
      const isMobile = isMobileWireMode();
      const stageW = getStageWidth();
      const clampedP = Math.max(0, Math.min(1, p));
      fill.style.width = `${Math.round(clampedP * 100)}%`;

      const cardW = getCardWidth(stageW, isMobile);
      const stageH = stage.offsetHeight || (isMobile ? 410 : 610);

      for (let idx = 0; idx < cardCount; idx++) {
        const el = cardRefs.current[idx];
        if (!el) continue;
        const layout = wireCardLayout({
          count: cardCount,
          vw: stageW,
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

      if (!isMobile && cardCount > 1) {
        setSyncedIndex(Math.round(clampedP * stepCount));
      }
    }

    function animateMobileWireSnap() {
      if (!isMobileWireMode()) {
        wireSwipeRaf = null;
        return;
      }
      const diff = mobileWireTarget - mobileWireProgress;
      mobileWireProgress += diff * 0.22;
      mobileWireVel *= 0.78;
      renderWireAtProgress(
        mobileWireProgress,
        dragAxis === "x" ? mobileWireVel : diff * 55
      );

      if (
        dragAxis === "x" ||
        Math.abs(diff) > 0.0008 ||
        Math.abs(mobileWireVel) > 0.12
      ) {
        wireSwipeRaf = window.requestAnimationFrame(animateMobileWireSnap);
      } else {
        mobileWireProgress = mobileWireTarget;
        mobileWireVel = 0;
        renderWireAtProgress(mobileWireProgress, 0);
        wireSwipeRaf = null;
      }
    }

    function startSnapAnimation() {
      if (wireSwipeRaf === null) {
        wireSwipeRaf = window.requestAnimationFrame(animateMobileWireSnap);
      }
    }

    function snapMobileToIndex(targetIdx: number) {
      const clamped = Math.max(0, Math.min(cardCount - 1, targetIdx));
      setSyncedIndex(clamped);
      mobileWireTarget = cardCount > 1 ? clamped / stepCount : 0;
      startSnapAnimation();
    }

    navigateToIndexRef.current = (targetIdx: number) => {
      const clamped = Math.max(0, Math.min(cardCount - 1, targetIdx));
      if (isMobileWireMode()) {
        snapMobileToIndex(clamped);
        return;
      }

      setSyncedIndex(clamped);
      const targetP = cardCount > 1 ? clamped / stepCount : 0;
      const totalScroll = Math.max(0, runway.offsetHeight - window.innerHeight);
      if (totalScroll > 0 && typeof window.scrollTo === "function") {
        const runwayDocTop = runway.getBoundingClientRect().top + window.scrollY;
        const targetScrollY = runwayDocTop + targetP * totalScroll;
        window.scrollTo({ top: targetScrollY, behavior: "smooth" });
      } else {
        renderWireAtProgress(targetP, 0);
      }
    };

    function beginDrag(clientX: number, clientY: number) {
      if (!isMobileWireMode() || !stage) return;
      if (wireSwipeRaf !== null) {
        window.cancelAnimationFrame(wireSwipeRaf);
        wireSwipeRaf = null;
      }
      dragActive = true;
      dragAxis = "undecided";
      dragMoved = false;
      dragStartX = clientX;
      dragStartY = clientY;
      dragLastX = clientX;
      dragLastTime = performance.now();
      dragVelocityPxPerMs = 0;
      dragStartProgress = mobileWireProgress;
      dragStartIndex = activeIndexRef.current;
      mobileWireVel = 0;
    }

    function updateDrag(clientX: number, clientY: number): boolean {
      if (!dragActive || !isMobileWireMode() || !stage) return false;
      const dx = clientX - dragStartX;
      const dy = clientY - dragStartY;

      if (dragAxis === "undecided") {
        if (Math.hypot(dx, dy) < 8) return false;
        if (Math.abs(dx) >= Math.abs(dy)) {
          dragAxis = "x";
          dragMoved = true;
          stage.classList.add("is-dragging");
        } else {
          dragAxis = "y";
          dragActive = false;
          return false;
        }
      }

      if (dragAxis !== "x") return false;

      const now = performance.now();
      const dt = Math.max(1, now - dragLastTime);
      const stepDx = clientX - dragLastX;
      if (Math.abs(stepDx) > 0.2) {
        const instantVel = stepDx / dt;
        dragVelocityPxPerMs = dragVelocityPxPerMs * 0.45 + instantVel * 0.55;
      }
      mobileWireVel = Math.max(-24, Math.min(24, -stepDx * 0.75));
      dragLastX = clientX;
      dragLastTime = now;

      const stageW = getStageWidth();
      const cardW = getCardWidth(stageW, true);
      const spacing = cardW + 34;
      const totalSpan = Math.max(1, stepCount * spacing);
      const rawP = dragStartProgress - dx / totalSpan;

      let nextP = rawP;
      if (rawP < 0) {
        nextP = Math.max(-0.08, rawP * 0.32);
      } else if (rawP > 1) {
        nextP = Math.min(1.08, 1 + (rawP - 1) * 0.32);
      }

      mobileWireProgress = nextP;
      mobileWireTarget = nextP;
      renderWireAtProgress(mobileWireProgress, mobileWireVel);
      return true;
    }

    function finishDrag() {
      if (!dragActive && dragAxis !== "x") return;
      const wasHorizontal = dragAxis === "x";
      const totalDx = dragLastX - dragStartX;
      const elapsedSinceMove = performance.now() - dragLastTime;
      const effectiveVel = elapsedSinceMove > 100 ? 0 : dragVelocityPxPerMs;

      dragActive = false;
      dragAxis = "undecided";
      stage?.classList.remove("is-dragging");

      if (!wasHorizontal) return;

      const stageW = getStageWidth();
      const cardW = getCardWidth(stageW, true);
      const spacing = cardW + 34;

      const snappedIdx = resolveMobileSnapIndex({
        startIndex: dragStartIndex,
        dragPx: totalDx,
        velocityPxPerMs: effectiveVel,
        spacingPx: spacing,
        count: cardCount,
      });

      snapMobileToIndex(snappedIdx);
    }

    function updateFromScroll(forceRender = false) {
      if (!runway) return;
      const nowY = window.scrollY;
      scrollVelocity = Math.max(
        -24,
        Math.min(24, (nowY - lastScrollY) * 0.35)
      );
      lastScrollY = nowY;

      if (isMobileWireMode()) {
        if (!forceRender && (dragAxis === "x" || wireSwipeRaf !== null)) {
          return;
        }
        renderWireAtProgress(mobileWireProgress, 0);
      } else {
        if (dragActive || dragAxis === "x") {
          dragActive = false;
          dragAxis = "undecided";
          stage?.classList.remove("is-dragging");
        }
        if (wireSwipeRaf !== null) {
          window.cancelAnimationFrame(wireSwipeRaf);
          wireSwipeRaf = null;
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
        updateFromScroll(false);
        scrollRaf = null;
      });
    }

    function handleResize() {
      updateFromScroll(true);
    }

    function handleTouchStart(e: TouchEvent) {
      if (!isMobileWireMode() || e.touches.length !== 1) return;
      const touch = e.touches[0];
      if (!touch) return;
      beginDrag(touch.clientX, touch.clientY);
    }

    function handleTouchMove(e: TouchEvent) {
      if (!dragActive && dragAxis !== "x") return;
      const touch = e.touches[0];
      if (!touch) return;
      const lockedHorizontal = updateDrag(touch.clientX, touch.clientY);
      if (lockedHorizontal && e.cancelable) {
        e.preventDefault();
      }
    }

    function handleTouchEnd() {
      finishDrag();
    }

    function handlePointerDown(e: PointerEvent) {
      if (e.pointerType === "touch" || e.button !== 0 || !isMobileWireMode()) {
        return;
      }
      beginDrag(e.clientX, e.clientY);
    }

    function handlePointerMove(e: PointerEvent) {
      if (e.pointerType === "touch" || (!dragActive && dragAxis !== "x")) {
        return;
      }
      updateDrag(e.clientX, e.clientY);
    }

    function handlePointerUp(e: PointerEvent) {
      if (e.pointerType === "touch") return;
      finishDrag();
    }

    function handleStageClickCapture(e: MouseEvent) {
      if (dragMoved) {
        e.preventDefault();
        e.stopPropagation();
        dragMoved = false;
      }
    }

    updateFromScroll(true);

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(() => {
        updateFromScroll(true);
      });
      resizeObserver.observe(stage);
    }

    stage.addEventListener("touchstart", handleTouchStart, { passive: true });
    stage.addEventListener("touchmove", handleTouchMove, { passive: false });
    stage.addEventListener("touchend", handleTouchEnd, { passive: true });
    stage.addEventListener("touchcancel", handleTouchEnd, { passive: true });
    stage.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("pointerup", handlePointerUp);
    window.addEventListener("pointercancel", handlePointerUp);
    stage.addEventListener("click", handleStageClickCapture, true);
    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", handleResize);

    return () => {
      resizeObserver?.disconnect();
      stage.removeEventListener("touchstart", handleTouchStart);
      stage.removeEventListener("touchmove", handleTouchMove);
      stage.removeEventListener("touchend", handleTouchEnd);
      stage.removeEventListener("touchcancel", handleTouchEnd);
      stage.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", handlePointerUp);
      stage.removeEventListener("click", handleStageClickCapture, true);
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", handleResize);
      if (wireSwipeRaf !== null) window.cancelAnimationFrame(wireSwipeRaf);
      if (scrollRaf !== null) window.cancelAnimationFrame(scrollRaf);
    };
  }, [cardCount, setSyncedIndex]);

  if (!enabled || cards.length === 0) return null;

  return (
    <section
      id="what-we-do"
      aria-label={heading}
      className="what-we-do-section relative z-[2] overflow-x-clip border-b border-border"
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
                      quality={90}
                      sizes="(max-width: 960px) 84vw, 480px"
                      style={
                        item.objectPosition
                          ? { objectPosition: item.objectPosition }
                          : undefined
                      }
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

          <div className="wire-progress-bar absolute bottom-[14px] left-1/2 z-[10] flex -translate-x-1/2 items-center gap-3 desktop:bottom-6 desktop:gap-4">
            <button
              type="button"
              aria-label="Previous card"
              disabled={activeIndex <= 0}
              onClick={() => navigateToIndexRef.current(activeIndex - 1)}
              className="inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[rgba(15,28,46,0.12)] bg-white/90 text-ieee-navy shadow-[0_6px_18px_rgba(0,0,0,0.08)] backdrop-blur-sm transition-[background-color,border-color,color,transform,opacity] duration-200 hover:border-embs-purple hover:bg-embs-purple hover:text-white active:scale-95 disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:border-[rgba(15,28,46,0.12)] disabled:hover:bg-white/90 disabled:hover:text-ieee-navy motion-reduce:transition-none"
            >
              <ChevronLeft className="size-5" aria-hidden="true" />
            </button>

            <div
              className="wire-progress-track h-1 w-[132px] overflow-hidden rounded-full bg-[var(--rail-track)] desktop:w-[200px]"
              aria-hidden="true"
            >
              <div
                ref={fillRef}
                className="h-full w-0 rounded-full bg-embs-purple"
              />
            </div>

            <button
              type="button"
              aria-label="Next card"
              disabled={activeIndex >= cardCount - 1}
              onClick={() => navigateToIndexRef.current(activeIndex + 1)}
              className="inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[rgba(15,28,46,0.12)] bg-white/90 text-ieee-navy shadow-[0_6px_18px_rgba(0,0,0,0.08)] backdrop-blur-sm transition-[background-color,border-color,color,transform,opacity] duration-200 hover:border-embs-purple hover:bg-embs-purple hover:text-white active:scale-95 disabled:cursor-not-allowed disabled:opacity-35 disabled:hover:border-[rgba(15,28,46,0.12)] disabled:hover:bg-white/90 disabled:hover:text-ieee-navy motion-reduce:transition-none"
            >
              <ChevronRight className="size-5" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
