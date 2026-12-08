"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { ArrowRight } from "lucide-react";
import { boardReveal } from "@/lib/board";
import { runwayProgress } from "@/lib/scroll";
import { JOIN_ACTIONS } from "@/lib/site";

export function BlackboardSection() {
  const runwayRef = useRef<HTMLElement>(null);
  const surfaceRef = useRef<HTMLDivElement>(null);
  const equationsRef = useRef<HTMLDivElement>(null);
  const revealRef = useRef<HTMLDivElement>(null);
  const armRef = useRef<HTMLDivElement>(null);
  const headRef = useRef<HTMLDivElement>(null);
  const actionsRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const runway = runwayRef.current;
    const surface = surfaceRef.current;
    const equations = equationsRef.current;
    const reveal = revealRef.current;
    const arm = armRef.current;
    const head = headRef.current;
    const actions = actionsRef.current;
    const fill = fillRef.current;

    if (
      !runway ||
      !surface ||
      !equations ||
      !reveal ||
      !arm ||
      !head ||
      !actions ||
      !fill
    ) {
      return;
    }

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    function updateBoard() {
      if (
        !runway ||
        !surface ||
        !equations ||
        !reveal ||
        !arm ||
        !head ||
        !actions ||
        !fill
      ) {
        return;
      }

      const runwayRect = runway.getBoundingClientRect();
      const progress = runwayProgress(
        runwayRect.top,
        runway.offsetHeight,
        window.innerHeight
      );
      const surfaceRect = surface.getBoundingClientRect();
      const state = boardReveal(
        progress,
        surfaceRect.width,
        surfaceRect.height,
        prefersReducedMotion
      );

      reveal.style.clipPath = state.revealClip;
      equations.style.clipPath = state.equationsClip;
      head.style.transform = `translate(-50%, calc(-50% - ${state.armRadius.toFixed(1)}px)) scale(${state.liftScale.toFixed(3)})`;
      arm.style.transform = `rotate(${state.armDeg.toFixed(2)}deg)`;
      arm.style.opacity = state.armOpacity.toFixed(3);
      actions.style.opacity = state.ctaOpacity.toFixed(2);
      actions.classList.toggle("is-ready", state.ctaReady);
      fill.style.width = `${state.fillPct}%`;
    }

    let rafId: number | null = null;
    function handleScroll() {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(() => {
        updateBoard();
        rafId = null;
      });
    }

    updateBoard();

    window.addEventListener("scroll", handleScroll, { passive: true });
    window.addEventListener("resize", updateBoard);

    return () => {
      window.removeEventListener("scroll", handleScroll);
      window.removeEventListener("resize", updateBoard);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <section
      id="join-board"
      aria-label="Join EMBS"
      ref={runwayRef}
      data-scroll-runway
      className="board-runway relative z-[2]"
    >
      <div className="board-sticky">
        <div className="chalkboard-frame">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-[22%] left-[-30px] z-[14] hidden w-[68px] -rotate-7 bg-[var(--note-yellow)] px-[7px] py-[9px] font-hand text-[1.05rem] leading-[1.05] font-bold text-[var(--note-ink)] shadow-[3px_6px_14px_rgba(0,0,0,0.35)] desktop:block"
          >
            CU
            <br />
            SBME
          </div>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-[52%] left-[-30px] z-[14] hidden w-[68px] rotate-5 bg-embs-lilac px-[7px] py-[9px] font-hand text-[1.05rem] leading-[1.05] font-bold text-[var(--note-ink)] shadow-[3px_6px_14px_rgba(0,0,0,0.35)] desktop:block"
          >
            Note:
            <br />
            S26/27
          </div>

          <div
            ref={surfaceRef}
            className="relative size-full overflow-hidden bg-[var(--board-slate)]"
          >
            <div ref={equationsRef} className="absolute inset-0 z-[2]">
              <Image
                src="/images/chalkboard-equations.jpg"
                alt="Classroom blackboard filled with handwritten math and biomedical engineering equations"
                fill
                sizes="(max-width: 960px) 100vw, 1060px"
                className="pointer-events-none block object-cover select-none"
              />
            </div>

            <div ref={revealRef} className="absolute inset-0 z-[3]">
              <Image
                src="/images/chalkboard-join-embs.jpg"
                alt="Hand-chalked Join EMBS! with sketchy underlines, stars, and rocket doodles on a wiped blackboard"
                fill
                sizes="(max-width: 960px) 100vw, 1060px"
                className="pointer-events-none block object-cover select-none"
              />

              <div
                ref={actionsRef}
                className="join-board-actions absolute bottom-[10%] left-1/2 z-[5] flex w-[min(520px,86%)] -translate-x-1/2 flex-wrap items-center justify-center gap-2 desktop:bottom-[15%] desktop:gap-3.5"
              >
                {JOIN_ACTIONS.map((action) =>
                  action.primary ? (
                    <Link
                      key={action.href}
                      href={action.href}
                      className="inline-flex h-11 items-center gap-2.5 rounded-[10px] border-2 border-white/28 bg-embs-purple px-3.5 font-heading text-[0.82rem] font-bold text-white shadow-[0_12px_28px_rgba(0,0,0,0.42)] transition-all hover:-translate-y-0.5 hover:bg-embs-purple-bright desktop:h-[50px] desktop:px-[26px] desktop:text-[0.96rem]"
                    >
                      <span>{action.label}</span>
                      <ArrowRight className="size-[17px]" aria-hidden="true" />
                    </Link>
                  ) : (
                    <Link
                      key={action.href}
                      href={action.href}
                      className="inline-flex h-11 items-center gap-2 rounded-[10px] border-[1.5px] border-white/42 bg-[rgba(15,28,46,0.45)] px-3.5 font-heading text-[0.82rem] font-semibold text-background transition-colors hover:border-white hover:bg-[rgba(15,28,46,0.72)] desktop:h-[50px] desktop:px-5 desktop:text-[0.92rem]"
                    >
                      <span>{action.label}</span>
                    </Link>
                  )
                )}
              </div>
            </div>
          </div>

          <div
            ref={armRef}
            aria-hidden="true"
            className="eraser-arm pointer-events-none absolute top-[230%] left-1/2 z-[15] size-0 opacity-0"
          >
            <div
              ref={headRef}
              className="eraser-head absolute top-0 left-0 flex w-[clamp(104px,11.5vw,136px)] items-center justify-center"
            >
              <div className="eraser-dust-trail" />
              <Image
                src="/images/chalk-eraser-back.png"
                alt=""
                width={268}
                height={620}
                className="block h-auto w-full drop-shadow-[10px_18px_22px_rgba(0,0,0,0.6)] select-none"
              />
            </div>
          </div>

          <div className="chalk-tray" aria-hidden="true">
            <div className="-mt-[5px] h-[7px] w-[52px] rounded-[3px] bg-[#f1f5f9] shadow-[0_2px_4px_rgba(0,0,0,0.35)]" />
            <div className="-mt-[5px] h-[7px] w-[38px] rounded-[3px] bg-[#d8a4e3] shadow-[0_2px_4px_rgba(0,0,0,0.35)]" />
            <div className="-mt-[5px] h-[7px] w-[44px] rounded-[3px] bg-[#8ce3e8] shadow-[0_2px_4px_rgba(0,0,0,0.35)]" />
          </div>
        </div>

        <div
          className="board-progress-bar mt-[34px] flex items-center justify-center"
          aria-hidden="true"
        >
          <div className="h-1 w-[150px] overflow-hidden rounded-full bg-white/18 desktop:w-[200px]">
            <div
              ref={fillRef}
              className="h-full w-0 rounded-full bg-embs-purple"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
