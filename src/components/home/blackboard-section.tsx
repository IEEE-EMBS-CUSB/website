"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, Eraser } from "lucide-react";
import { boardReveal } from "@/lib/board";
import type { HomePageData, StickyNoteItem } from "@/lib/cms/types";
import { runwayProgress } from "@/lib/scroll";
import { JOIN_ACTIONS } from "@/lib/site";
import { cn } from "@/lib/utils";

const DEFAULT_NOTES: readonly StickyNoteItem[] = [
  { id: "note-dept", lines: ["CU", "SBME"], tone: "yellow" },
  { id: "note-embs", lines: ["IEEE", "EMBS"], tone: "lilac" },
];

const MOBILE_WIPE_DURATION_MS = 1350;

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

interface BlackboardSectionProps {
  data?: HomePageData["blackboard"];
}

export function BlackboardSection({ data }: BlackboardSectionProps) {
  const runwayRef = useRef<HTMLElement>(null);
  const surfaceRef = useRef<HTMLDivElement>(null);
  const equationsRef = useRef<HTMLDivElement>(null);
  const revealRef = useRef<HTMLDivElement>(null);
  const armRef = useRef<HTMLDivElement>(null);
  const headRef = useRef<HTMLDivElement>(null);
  const actionsRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLDivElement>(null);
  const mobileProgressRef = useRef(0);
  const mobileWipeRafRef = useRef<number | null>(null);
  const applyProgressRef = useRef<(progress: number) => void>(() => {});
  const [mobileWipeState, setMobileWipeState] = useState<
    "idle" | "wiping" | "done"
  >("idle");
  const enabled = data ? data.enabled : true;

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

    const isMobileBoardMode = () => window.innerWidth <= 960;

    function applyProgress(progress: number) {
      if (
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

    applyProgressRef.current = applyProgress;

    function updateBoard() {
      if (!runway) return;
      if (isMobileBoardMode()) {
        applyProgress(prefersReducedMotion ? 1 : mobileProgressRef.current);
        return;
      }

      const runwayRect = runway.getBoundingClientRect();
      const progress = runwayProgress(
        runwayRect.top,
        runway.offsetHeight,
        window.innerHeight
      );
      applyProgress(progress);
    }

    let rafId: number | null = null;
    function handleScroll() {
      if (isMobileBoardMode()) return;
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
      if (mobileWipeRafRef.current !== null) {
        window.cancelAnimationFrame(mobileWipeRafRef.current);
        mobileWipeRafRef.current = null;
      }
    };
  }, []);

  const handleMobileWipe = useCallback(() => {
    if (mobileWipeRafRef.current !== null) {
      window.cancelAnimationFrame(mobileWipeRafRef.current);
      mobileWipeRafRef.current = null;
    }

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) {
      mobileProgressRef.current = 1;
      applyProgressRef.current(1);
      setMobileWipeState("done");
      return;
    }

    setMobileWipeState("wiping");
    mobileProgressRef.current = 0;
    applyProgressRef.current(0);
    const startTs = performance.now();

    function step(now: number) {
      const elapsed = now - startTs;
      const raw = Math.min(1, Math.max(0, elapsed / MOBILE_WIPE_DURATION_MS));
      const eased = easeInOutCubic(raw);
      mobileProgressRef.current = eased;
      applyProgressRef.current(eased);

      if (raw < 1) {
        mobileWipeRafRef.current = window.requestAnimationFrame(step);
      } else {
        mobileWipeRafRef.current = null;
        setMobileWipeState("done");
      }
    }

    mobileWipeRafRef.current = window.requestAnimationFrame(step);
  }, []);

  if (!enabled) return null;

  const ariaLabel = data?.ariaLabel ?? "Join EMBS";
  const stickyNotes = data?.stickyNotes ?? DEFAULT_NOTES;
  const beforeImage = data?.beforeImage ?? {
    src: "/images/chalkboard-equations.jpg",
    alt: "Classroom blackboard filled with handwritten math and biomedical engineering equations",
  };
  const afterImage = data?.afterImage ?? {
    src: "/images/chalkboard-join-embs.jpg",
    alt: "Hand-chalked Join EMBS! with sketchy underlines, stars, and rocket doodles on a wiped blackboard",
  };
  const actions = data?.actions ?? JOIN_ACTIONS;

  const renderActionButtons = () =>
    actions.map((action) => {
      const className = action.primary
        ? "inline-flex h-11 items-center gap-2.5 rounded-[10px] border-2 border-white/28 bg-embs-purple px-4 font-heading text-[0.86rem] font-bold text-white shadow-[0_12px_28px_rgba(0,0,0,0.42)] transition-[background-color,transform] duration-200 hover:-translate-y-0.5 hover:bg-embs-purple-bright motion-reduce:transition-none motion-reduce:hover:translate-y-0 desktop:h-[50px] desktop:px-[26px] desktop:text-[0.96rem]"
        : "inline-flex h-11 items-center gap-2 rounded-[10px] border-[1.5px] border-white/42 bg-[rgba(15,28,46,0.45)] px-4 font-heading text-[0.86rem] font-semibold text-background transition-colors duration-200 hover:border-white hover:bg-[rgba(15,28,46,0.72)] motion-reduce:transition-none desktop:h-[50px] desktop:px-5 desktop:text-[0.92rem]";

      const content = (
        <>
          <span>{action.label}</span>
          {action.primary &&
            ("external" in action && action.external ? (
              <ArrowUpRight className="size-[17px]" aria-hidden="true" />
            ) : (
              <ArrowRight className="size-[17px]" aria-hidden="true" />
            ))}
        </>
      );

      return "external" in action && action.external ? (
        <a
          key={action.href}
          href={action.href}
          target="_blank"
          rel="noopener noreferrer"
          className={className}
        >
          {content}
        </a>
      ) : (
        <Link key={action.href} href={action.href} className={className}>
          {content}
        </Link>
      );
    });

  return (
    <section
      id="join-board"
      aria-label={ariaLabel}
      ref={runwayRef}
      data-scroll-runway
      className="board-runway relative z-[2]"
    >
      <div className="board-sticky">
        <div className="chalkboard-frame">
          {stickyNotes.slice(0, 2).map((note, idx) => (
            <div
              key={note.id}
              aria-hidden="true"
              className={cn(
                "pointer-events-none absolute left-[-30px] z-[14] hidden w-[68px] px-[7px] py-[9px] font-hand text-[1.05rem] leading-[1.05] font-bold text-[var(--note-ink)] shadow-[3px_6px_14px_rgba(0,0,0,0.35)] desktop:block",
                idx === 0 ? "top-[22%] -rotate-7" : "top-[52%] rotate-5",
                note.tone === "yellow"
                  ? "bg-[var(--note-yellow)]"
                  : "bg-embs-lilac"
              )}
            >
              {note.lines.map((line, lineIdx) => (
                <span key={lineIdx}>
                  {lineIdx > 0 && <br />}
                  {line}
                </span>
              ))}
            </div>
          ))}

          <div
            ref={surfaceRef}
            className="relative size-full overflow-hidden bg-[var(--board-slate)]"
          >
            <div ref={equationsRef} className="absolute inset-0 z-[2]">
              <Image
                src={beforeImage.src}
                alt={beforeImage.alt}
                fill
                sizes="(max-width: 960px) 100vw, 1060px"
                className="pointer-events-none block object-cover select-none"
              />
            </div>

            <div ref={revealRef} className="absolute inset-0 z-[3]">
              <Image
                src={afterImage.src}
                alt={afterImage.alt}
                fill
                sizes="(max-width: 960px) 100vw, 1060px"
                className="pointer-events-none block object-cover select-none"
              />

              <div
                ref={actionsRef}
                className="join-board-actions absolute bottom-[10%] left-1/2 z-[5] hidden w-[min(520px,86%)] -translate-x-1/2 flex-wrap items-center justify-center gap-2 desktop:bottom-[15%] desktop:flex desktop:gap-3.5"
              >
                {renderActionButtons()}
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
          data-slot="mobile-board-actions"
          className="mt-9 flex min-h-11 flex-wrap items-center justify-center gap-2.5 desktop:hidden"
        >
          {mobileWipeState === "idle" && (
            <button
              type="button"
              onClick={handleMobileWipe}
              className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border border-white/25 bg-embs-purple px-5 font-heading text-sm font-bold text-white shadow-[0_12px_28px_rgba(0,0,0,0.35)] transition-[background-color,transform] duration-200 hover:bg-embs-purple-bright active:scale-95 motion-reduce:transition-none"
            >
              <Eraser className="size-4" aria-hidden="true" />
              <span>Wipe the board</span>
            </button>
          )}
          {mobileWipeState === "done" && renderActionButtons()}
        </div>

        <div
          className="board-progress-bar mt-[34px] hidden items-center justify-center desktop:flex"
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
