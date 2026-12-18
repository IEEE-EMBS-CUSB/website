"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowRight, ChevronDown } from "lucide-react";
import {
  ImageLightbox,
  type LightboxPhoto,
} from "@/components/ui/image-lightbox";
import {
  HELIX,
  computeRow,
  computeStageMetrics,
  momentForNode,
  type HelixNodeSpec,
  type StageMetrics,
} from "@/lib/helix";
import type {
  HeroNodeClickBehavior,
  HomePageData,
  PromoBannerConfig,
} from "@/lib/cms/types";
import { MOMENTS } from "@/lib/moments";
import { cn } from "@/lib/utils";

interface LiveNodeRecord {
  spec: HelixNodeSpec;
  anchor: HTMLDivElement;
  el: HTMLElement;
  x: number;
  y: number;
  exDx: number;
  exDy: number;
  curOx: number;
  curOy: number;
  targetMagX: number;
  targetMagY: number;
  openedAt: number;
  isFront: boolean;
  behindCrossing: boolean;
}

const DEFAULT_TAGLINE_LINES = [
  "Cairo University's IEEE EMBS chapter,",
  "building biomedical systems and research.",
] as const;

interface HeroSectionProps {
  data?: HomePageData["hero"];
  promo?: PromoBannerConfig | null;
  scrollTargetHref?: string;
}

export function HeroSection({
  data,
  promo,
  scrollTargetHref = "#trusted-by",
}: HeroSectionProps) {
  const router = useRouter();
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const anchorRefs = useRef<Array<HTMLDivElement | null>>([]);
  const nodeElRefs = useRef<Array<HTMLElement | null>>([]);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const lightboxOpenRef = useRef(false);

  const activePromo = promo !== undefined ? promo : (data?.cornerPromo ?? null);
  const moments = data?.moments ?? MOMENTS;
  const taglineLines = data?.taglineLines ?? DEFAULT_TAGLINE_LINES;
  const headlinePrefix = data?.headlinePrefix ?? "You make us";
  const headlineEmphasis = data?.headlineEmphasis ?? "who we are";
  const scrollAriaLabel = data?.scrollAriaLabel ?? "Scroll to next section";
  const nodeClickBehavior: HeroNodeClickBehavior =
    data?.nodeClickBehavior ?? "lightbox";

  const lightboxPhotos = useMemo<readonly LightboxPhoto[]>(
    () =>
      moments.map((moment, index) => ({
        id: `hero-moment-${index}`,
        src: moment.img,
        alt: moment.alt,
        eyebrow: moment.tag,
        caption: moment.title,
      })),
    [moments]
  );

  const openMomentLightbox = useCallback(
    (momentIndex: number) => {
      if (moments.length === 0) return;
      setLightboxIndex(
        ((momentIndex % moments.length) + moments.length) % moments.length
      );
    },
    [moments.length]
  );

  useEffect(() => {
    lightboxOpenRef.current = lightboxIndex !== null;
  }, [lightboxIndex]);

  const nodeSpecs = useMemo<readonly HelixNodeSpec[]>(
    () =>
      Array.from({ length: HELIX.ROWS * 2 }, (_, idx) =>
        momentForNode(idx, moments)
      ),
    [moments]
  );

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;

    const ctx = canvas.getContext("2d");
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const rootStyles = getComputedStyle(document.documentElement);
    const colorBlue =
      rootStyles.getPropertyValue("--ieee-blue").trim() || HELIX.COLOR_BLUE;
    const colorPurple =
      rootStyles.getPropertyValue("--embs-purple").trim() || HELIX.COLOR_PURPLE;

    const records: LiveNodeRecord[] = [];
    for (let i = 0; i < nodeSpecs.length; i++) {
      const anchor = anchorRefs.current[i];
      const el = nodeElRefs.current[i];
      if (!anchor || !el) continue;
      records.push({
        spec: nodeSpecs[i],
        anchor,
        el,
        x: 0,
        y: 0,
        exDx: 0,
        exDy: 0,
        curOx: 0,
        curOy: 0,
        targetMagX: 0,
        targetMagY: 0,
        openedAt: 0,
        isFront: true,
        behindCrossing: false,
      });
    }

    let activeNodeRec: LiveNodeRecord | null = null;
    let lastTouchActivatedAt = 0;
    let hideNodeTimer: ReturnType<typeof setTimeout> | undefined;
    let resumeSpinTimer: ReturnType<typeof setTimeout> | undefined;
    let autoPeekTimer: ReturnType<typeof setTimeout> | undefined;
    let autoPeekCloseTimer: ReturnType<typeof setTimeout> | undefined;
    let isAutoPeeking = false;
    let lastAutoPeekIdx = -1;
    let isHelixHoverPaused = false;
    let isHeroVisible = true;
    let spinAngle = 0;
    let verticalOffset = 0;
    let motionFactor = prefersReducedMotion ? 0 : 1;

    const baseSpinSpeed = prefersReducedMotion ? 0 : HELIX.TAU / 48;
    const baseRiseSpeed = prefersReducedMotion ? 0 : 14;
    const animatedNodeAnchors = new Set<LiveNodeRecord>();

    let stageMetrics: StageMetrics = computeStageMetrics(1440, 900, false, 1);

    let observer: IntersectionObserver | null = null;
    if ("IntersectionObserver" in window) {
      observer = new IntersectionObserver(
        (entries) => {
          isHeroVisible = entries[0] ? entries[0].isIntersecting : true;
        },
        { threshold: 0 }
      );
      observer.observe(stage);
    }

    function updateStageMetrics() {
      if (!stage || !canvas) return;
      const rect = stage.getBoundingClientRect();
      const isMobile = window.innerWidth <= 960;
      const metrics = computeStageMetrics(
        rect.width,
        rect.height,
        isMobile,
        window.devicePixelRatio || 1
      );
      stageMetrics = metrics;

      const targetCW = Math.round(metrics.width * metrics.dpr);
      const targetCH = Math.round(metrics.height * metrics.dpr);
      if (canvas.width !== targetCW || canvas.height !== targetCH) {
        canvas.width = targetCW;
        canvas.height = targetCH;
      }

      for (const rec of records) {
        rec.el.style.setProperty("--node-d", `${metrics.nodeD.toFixed(1)}px`);
        rec.el.style.setProperty("--node-expand-d", `${metrics.expandD}px`);
      }
    }

    function drawHelix(angle: number, vOffset: number) {
      const m = stageMetrics;
      const scale = m.scale;
      const dotR = HELIX.DOT_R * scale;
      const barW = HELIX.BAR_STROKE * scale;
      const sepW = 3 * scale;
      const maxDiagVis =
        Math.hypot(m.width * 0.5, m.height * 0.5) + dotR * 2.5;

      if (ctx && canvas) {
        ctx.setTransform(
          canvas.width / m.width,
          0,
          0,
          canvas.height / m.height,
          0,
          0
        );
        ctx.clearRect(0, 0, m.width, m.height);
        ctx.save();
        ctx.translate(m.axisCX, m.axisCY);
        ctx.rotate(m.axisRad);
        ctx.lineCap = "round";
        ctx.lineWidth = barW;
      }

      for (let rowIdx = 0; rowIdx < HELIX.ROWS; rowIdx++) {
        const g = computeRow(rowIdx, angle, vOffset, m);
        const bn = records[rowIdx * 2];
        const pn = records[rowIdx * 2 + 1];

        if (bn) {
          bn.x = g.blue.x;
          bn.y = g.blue.y;
          bn.isFront = g.blue.isFront;
          bn.behindCrossing = g.blue.behindCrossing;
        }
        if (pn) {
          pn.x = g.purple.x;
          pn.y = g.purple.y;
          pn.isFront = g.purple.isFront;
          pn.behindCrossing = g.purple.behindCrossing;
        }

        if (!ctx || Math.abs(g.yRel) > maxDiagVis) continue;

        // 1. Back dot
        ctx.globalAlpha = 1;
        ctx.fillStyle = g.purpleInFront ? colorBlue : colorPurple;
        ctx.beginPath();
        ctx.arc(
          g.purpleInFront ? g.blueRelX : g.purpleRelX,
          g.yRel,
          dotR,
          0,
          HELIX.TAU
        );
        ctx.fill();

        // 2. Blue lollipop bar
        if (g.barOpacity > 0.004) {
          ctx.globalAlpha = g.barOpacity;
          ctx.strokeStyle = colorBlue;
          ctx.lineWidth = barW;
          ctx.beginPath();
          ctx.moveTo(g.blueRelX, g.yRel);
          ctx.lineTo(g.barEndRelX, g.yRel);
          ctx.stroke();
        }

        // 3. Front dot (+ subtle knockout separation ring while crossing)
        const frontX = g.purpleInFront ? g.purpleRelX : g.blueRelX;
        if (g.overlapSep > 0.005) {
          ctx.globalAlpha = g.overlapSep;
          ctx.strokeStyle = HELIX.COLOR_SEP;
          ctx.lineWidth = sepW;
          ctx.beginPath();
          ctx.arc(frontX, g.yRel, dotR + sepW * 0.42, 0, HELIX.TAU);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
        ctx.fillStyle = g.purpleInFront ? colorPurple : colorBlue;
        ctx.beginPath();
        ctx.arc(frontX, g.yRel, dotR, 0, HELIX.TAU);
        ctx.fill();
      }

      if (ctx) {
        ctx.restore();
      }
    }

    function applyAnchorTransform(rec: LiveNodeRecord) {
      const dpr = stageMetrics.dpr || 1;
      const tx = Math.round((rec.x + rec.curOx) * dpr) / dpr;
      const ty = Math.round((rec.y + rec.curOy) * dpr) / dpr;
      rec.anchor.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
    }

    function syncSingleNodeElement(rec: LiveNodeRecord) {
      const m = stageMetrics;
      const clampedX = Math.max(m.minX, Math.min(m.maxX, rec.x));
      const clampedY = Math.max(m.minY, Math.min(m.maxY, rec.y));
      rec.exDx = Math.max(-m.maxNudge, Math.min(m.maxNudge, clampedX - rec.x));
      rec.exDy = Math.max(-m.maxNudge, Math.min(m.maxNudge, clampedY - rec.y));
      rec.curOx = 0;
      rec.curOy = 0;
      rec.targetMagX = 0;
      rec.targetMagY = 0;
      applyAnchorTransform(rec);
    }

    function isPointOnHelixBand(lx: number, ly: number) {
      const m = stageMetrics;
      const dx = lx - m.axisCX;
      const dy = ly - m.axisCY;
      const uPtr = dx * m.cosAxis + dy * m.sinAxis;
      const halfBand = (HELIX.MAX_HALF_SPAN + HELIX.DOT_R + 28) * m.scale;
      return Math.abs(uPtr) <= halfBand;
    }

    function hitTestHelixDot(lx: number, ly: number): LiveNodeRecord | null {
      const dotR = stageMetrics.nodeD * 0.5;
      const triggerR = dotR + 18;
      const leaveR = dotR + 24;

      let bestRec: LiveNodeRecord | null = null;
      let bestScore = Infinity;
      for (const rec of records) {
        if (rec.behindCrossing) continue;
        if (rec.y < -triggerR || rec.y > stageMetrics.height + triggerR) continue;
        const dist = Math.hypot(lx - rec.x, ly - rec.y);
        if (dist <= triggerR) {
          const score = rec.isFront ? dist - 6 : dist;
          if (score < bestScore) {
            bestScore = score;
            bestRec = rec;
          }
        }
      }

      if (activeNodeRec) {
        const activeDist = Math.hypot(
          lx - activeNodeRec.x,
          ly - activeNodeRec.y
        );
        if (bestRec && bestRec !== activeNodeRec) {
          const bestDist = Math.hypot(lx - bestRec.x, ly - bestRec.y);
          if (bestDist + 4 < activeDist) {
            return bestRec;
          }
        }
        if (activeDist <= leaveR) {
          return activeNodeRec;
        }
      }

      return bestRec;
    }

    function updateNodeMagnet(rec: LiveNodeRecord, lx: number, ly: number) {
      rec.targetMagX = Math.max(-6, Math.min(6, (lx - rec.x) * 0.14));
      rec.targetMagY = Math.max(-6, Math.min(6, (ly - rec.y) * 0.14));
      animatedNodeAnchors.add(rec);
    }

    function resetNodeMagnet(rec: LiveNodeRecord | null) {
      if (!rec) return;
      rec.targetMagX = 0;
      rec.targetMagY = 0;
      animatedNodeAnchors.add(rec);
    }

    function cancelAutoPeek() {
      clearTimeout(autoPeekCloseTimer);
      isAutoPeeking = false;
    }

    function scheduleNextAutoPeek() {
      if (prefersReducedMotion) return;
      clearTimeout(autoPeekTimer);
      const delayMs = 8500 + Math.random() * 3500;
      autoPeekTimer = setTimeout(() => {
        if (
          isHeroVisible &&
          !document.hidden &&
          !isHelixHoverPaused &&
          !activeNodeRec &&
          !lightboxOpenRef.current
        ) {
          const m = stageMetrics;
          const visible = records.filter(
            (rec) =>
              !rec.behindCrossing &&
              rec.x >= m.minX &&
              rec.x <= m.maxX &&
              rec.y >= m.minY &&
              rec.y <= m.maxY
          );
          const front = visible.filter((rec) => rec.isFront);
          const pool = front.length > 0 ? front : visible;
          const distinct =
            pool.length > 1
              ? pool.filter((rec) => rec.spec.idx !== lastAutoPeekIdx)
              : pool;
          const picked =
            distinct[Math.floor(Math.random() * distinct.length)] ?? null;

          if (picked) {
            lastAutoPeekIdx = picked.spec.idx;
            isAutoPeeking = true;
            activatePhotoNode(picked);
            clearTimeout(autoPeekCloseTimer);
            autoPeekCloseTimer = setTimeout(() => {
              if (isAutoPeeking) {
                isAutoPeeking = false;
                scheduleHidePhotoNode(0);
              }
            }, 2800);
          }
        }
        scheduleNextAutoPeek();
      }, delayMs);
    }

    function activatePhotoNode(rec: LiveNodeRecord) {
      clearTimeout(hideNodeTimer);
      clearTimeout(resumeSpinTimer);
      if (activeNodeRec === rec) return;

      if (activeNodeRec) {
        resetNodeMagnet(activeNodeRec);
        activeNodeRec.anchor.classList.remove("is-active");
        activeNodeRec.el.classList.remove("is-active");
      }
      activeNodeRec = rec;
      rec.openedAt = performance.now();

      syncSingleNodeElement(rec);
      void rec.el.offsetWidth;
      rec.anchor.classList.add("is-active");
      rec.el.classList.add("is-active");
      animatedNodeAnchors.add(rec);
    }

    function scheduleHidePhotoNode(delay = 30) {
      clearTimeout(hideNodeTimer);
      hideNodeTimer = setTimeout(() => {
        if (activeNodeRec) {
          resetNodeMagnet(activeNodeRec);
          activeNodeRec.anchor.classList.remove("is-active");
          activeNodeRec.el.classList.remove("is-active");
          activeNodeRec = null;
        }
      }, delay);
    }

    const nodeCleanups: Array<() => void> = [];
    for (const rec of records) {
      const handleClick = (e: MouseEvent) => {
        if (nodeClickBehavior === "none") {
          e.preventDefault();
          return;
        }
        if (performance.now() - lastTouchActivatedAt < 400) {
          e.preventDefault();
          e.stopPropagation();
          return;
        }
        if (nodeClickBehavior === "lightbox") {
          e.stopPropagation();
          scheduleHidePhotoNode(0);
          openMomentLightbox(rec.spec.momentIndex);
        }
      };
      const handleFocus = () => {
        cancelAutoPeek();
        isHelixHoverPaused = true;
        motionFactor = 0;
        if (
          rec.y < stageMetrics.minY ||
          rec.y > stageMetrics.maxY ||
          rec.x < stageMetrics.minX ||
          rec.x > stageMetrics.maxX
        ) {
          rec.x = Math.max(stageMetrics.minX, Math.min(stageMetrics.maxX, rec.x));
          rec.y = Math.max(stageMetrics.minY, Math.min(stageMetrics.maxY, rec.y));
        }
        activatePhotoNode(rec);
      };
      const handleBlur = () => {
        scheduleHidePhotoNode(0);
        clearTimeout(resumeSpinTimer);
        resumeSpinTimer = setTimeout(() => {
          isHelixHoverPaused = false;
        }, 220);
      };

      rec.el.addEventListener("click", handleClick);
      rec.el.addEventListener("focus", handleFocus);
      rec.el.addEventListener("blur", handleBlur);
      nodeCleanups.push(() => {
        rec.el.removeEventListener("click", handleClick);
        rec.el.removeEventListener("focus", handleFocus);
        rec.el.removeEventListener("blur", handleBlur);
      });
    }

    function layoutHeroHelix() {
      updateStageMetrics();
      drawHelix(spinAngle, verticalOffset);
    }
    layoutHeroHelix();
    window.addEventListener("resize", layoutHeroHelix);

    let lastHeroTs = performance.now();
    let rafId = 0;

    function tickHeroAnimation(now: number) {
      const dt = Math.min(0.05, Math.max(0, (now - lastHeroTs) / 1000));
      lastHeroTs = now;

      if (isHeroVisible) {
        const paused =
          isHelixHoverPaused ||
          (Boolean(activeNodeRec) && !isAutoPeeking) ||
          lightboxOpenRef.current;
        const targetFactor = paused || prefersReducedMotion ? 0 : 1;
        const damping = paused ? 20 : 6;
        motionFactor +=
          (targetFactor - motionFactor) * Math.min(1, dt * damping);
        if (motionFactor < 0.001 && paused) {
          motionFactor = 0;
        }

        if (motionFactor > 0) {
          spinAngle = (spinAngle + baseSpinSpeed * motionFactor * dt) % HELIX.TAU;
          verticalOffset =
            (verticalOffset + baseRiseSpeed * motionFactor * dt) %
            HELIX.TOTAL_SPAN_Y;
          drawHelix(spinAngle, verticalOffset);

          if (isAutoPeeking && activeNodeRec) {
            const m = stageMetrics;
            if (
              activeNodeRec.behindCrossing ||
              activeNodeRec.y < m.minY - 24 ||
              activeNodeRec.y > m.maxY + 24 ||
              activeNodeRec.x < m.minX - 24 ||
              activeNodeRec.x > m.maxX + 24
            ) {
              cancelAutoPeek();
              scheduleHidePhotoNode(0);
            } else {
              applyAnchorTransform(activeNodeRec);
            }
          }
        }

        if (animatedNodeAnchors.size > 0) {
          const damp = Math.min(1, dt * 8.5);
          animatedNodeAnchors.forEach((rec) => {
            const isAct = rec === activeNodeRec;
            const magWeight = isAct
              ? Math.min(1, Math.max(0, (now - rec.openedAt - 60) / 220))
              : 0;
            const edgeX = isAct ? rec.exDx : 0;
            const edgeY = isAct ? rec.exDy : 0;
            const tx = edgeX + rec.targetMagX * magWeight;
            const ty = edgeY + rec.targetMagY * magWeight;
            rec.curOx += (tx - rec.curOx) * damp;
            rec.curOy += (ty - rec.curOy) * damp;
            applyAnchorTransform(rec);
            if (
              !isAct &&
              Math.abs(rec.curOx) < 0.08 &&
              Math.abs(rec.curOy) < 0.08
            ) {
              rec.curOx = 0;
              rec.curOy = 0;
              applyAnchorTransform(rec);
              animatedNodeAnchors.delete(rec);
            }
          });
        }
      }

      rafId = window.requestAnimationFrame(tickHeroAnimation);
    }

    rafId = window.requestAnimationFrame(tickHeroAnimation);

    function handlePointerMove(e: PointerEvent) {
      if (e.pointerType === "touch" || !stage) return;
      const rect = stage.getBoundingClientRect();
      const lx = e.clientX - rect.left;
      const ly = e.clientY - rect.top;
      const onBand = isPointOnHelixBand(lx, ly);
      const hit = hitTestHelixDot(lx, ly);

      if (hit) {
        cancelAutoPeek();
        clearTimeout(resumeSpinTimer);
        isHelixHoverPaused = true;
        motionFactor = 0;
        stage.style.cursor = nodeClickBehavior === "none" ? "" : "pointer";
        activatePhotoNode(hit);
        updateNodeMagnet(hit, lx, ly);
      } else if (onBand) {
        cancelAutoPeek();
        clearTimeout(resumeSpinTimer);
        isHelixHoverPaused = true;
        stage.style.cursor = "";
        scheduleHidePhotoNode(25);
      } else {
        if (isAutoPeeking) return;
        stage.style.cursor = "";
        const hadActive = Boolean(activeNodeRec);
        scheduleHidePhotoNode(0);
        if (isHelixHoverPaused) {
          clearTimeout(resumeSpinTimer);
          resumeSpinTimer = setTimeout(
            () => {
              isHelixHoverPaused = false;
            },
            hadActive ? 240 : 0
          );
        }
      }
    }

    function handlePointerLeave(e: PointerEvent) {
      if (!stage) return;
      stage.style.cursor = "";
      const hadActive = Boolean(activeNodeRec);
      scheduleHidePhotoNode(0);
      if (e.pointerType !== "touch") {
        clearTimeout(resumeSpinTimer);
        resumeSpinTimer = setTimeout(
          () => {
            isHelixHoverPaused = false;
          },
          hadActive ? 250 : 0
        );
      }
    }

    function handleTouchStart(e: TouchEvent) {
      if (!stage) return;
      if (
        e.target instanceof Element &&
        e.target.closest(".dna-photo-node.is-active")
      ) {
        return;
      }
      const touch = e.touches[0];
      if (!touch) return;
      const rect = stage.getBoundingClientRect();
      const hit = hitTestHelixDot(
        touch.clientX - rect.left,
        touch.clientY - rect.top
      );
      if (hit) {
        cancelAutoPeek();
        isHelixHoverPaused = true;
        motionFactor = 0;
        lastTouchActivatedAt = performance.now();
        activatePhotoNode(hit);
      } else {
        scheduleHidePhotoNode(0);
        clearTimeout(resumeSpinTimer);
        resumeSpinTimer = setTimeout(() => {
          isHelixHoverPaused = false;
        }, 240);
      }
    }

    function handleStageClick(e: MouseEvent) {
      if (!stage) return;
      if (
        e.target instanceof Element &&
        e.target.closest(".dna-photo-node.is-active")
      ) {
        return;
      }
      const rect = stage.getBoundingClientRect();
      const hit = hitTestHelixDot(e.clientX - rect.left, e.clientY - rect.top);
      if (hit) {
        if (nodeClickBehavior === "lightbox") {
          scheduleHidePhotoNode(0);
          openMomentLightbox(hit.spec.momentIndex);
        } else if (
          nodeClickBehavior === "navigate" &&
          hit.spec.moment.route
        ) {
          router.push(hit.spec.moment.route);
        }
      } else {
        scheduleHidePhotoNode(0);
        clearTimeout(resumeSpinTimer);
        resumeSpinTimer = setTimeout(() => {
          isHelixHoverPaused = false;
        }, 240);
      }
    }

    stage.addEventListener("pointermove", handlePointerMove);
    stage.addEventListener("pointerleave", handlePointerLeave);
    stage.addEventListener("touchstart", handleTouchStart, { passive: true });
    stage.addEventListener("click", handleStageClick);
    scheduleNextAutoPeek();

    return () => {
      window.cancelAnimationFrame(rafId);
      clearTimeout(hideNodeTimer);
      clearTimeout(resumeSpinTimer);
      clearTimeout(autoPeekTimer);
      clearTimeout(autoPeekCloseTimer);
      observer?.disconnect();
      window.removeEventListener("resize", layoutHeroHelix);
      stage.removeEventListener("pointermove", handlePointerMove);
      stage.removeEventListener("pointerleave", handlePointerLeave);
      stage.removeEventListener("touchstart", handleTouchStart);
      stage.removeEventListener("click", handleStageClick);
      for (const cleanup of nodeCleanups) cleanup();
    };
  }, [nodeClickBehavior, openMomentLightbox, router, nodeSpecs]);

  return (
    <section
      aria-label="Introduction"
      className="relative z-[3] flex min-h-svh items-stretch overflow-hidden border-b border-border bg-white bg-[url('/hero-dna-bg.webp')] bg-cover bg-center bg-no-repeat"
    >
      <div
        ref={stageRef}
        className="absolute inset-0 size-full touch-pan-y overflow-hidden select-none desktop:touch-auto"
      >
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[12] block size-full"
        />
        <div
          role="region"
          aria-label="Featured chapter moments"
          className="pointer-events-none absolute inset-0 z-[35] overflow-visible"
        >
          {nodeSpecs.map((spec) => {
            const hasCaption = Boolean(spec.moment.title || spec.moment.tag);
            const nodeLabel = spec.moment.title
              ? spec.moment.tag
                ? `${spec.moment.title} (${spec.moment.tag})`
                : spec.moment.title
              : spec.moment.alt;
            const nodeContent = (
              <>
                <Image
                  src={spec.moment.previewImg ?? spec.moment.img}
                  alt={spec.moment.alt}
                  fill
                  sizes="440px"
                  quality={90}
                  style={
                    !spec.moment.previewImg && spec.moment.objectPosition
                      ? { objectPosition: spec.moment.objectPosition }
                      : undefined
                  }
                  className="object-cover"
                />
                {hasCaption && (
                  <span className="node-expand-caption" aria-hidden="true">
                    {spec.moment.title && (
                      <span className="font-heading text-[0.78rem] leading-[1.15] font-bold tracking-[-0.01em] text-white desktop:text-[0.9rem]">
                        {spec.moment.title}
                      </span>
                    )}
                    {spec.moment.tag && (
                      <span className="mt-0.5 font-mono text-[0.62rem] font-semibold tracking-[0.06em] text-embs-lilac desktop:text-[0.68rem]">
                        {spec.moment.tag}
                      </span>
                    )}
                  </span>
                )}
              </>
            );
            const nodeStyle = {
              "--node-color": spec.color,
            } as React.CSSProperties;

            return (
              <div
                key={spec.idx}
                ref={(el) => {
                  anchorRefs.current[spec.idx] = el;
                }}
                className="dna-node-anchor"
              >
                {nodeClickBehavior === "navigate" && spec.moment.route ? (
                  <Link
                    ref={(el) => {
                      nodeElRefs.current[spec.idx] = el;
                    }}
                    href={spec.moment.route}
                    tabIndex={spec.kbFocusable ? 0 : -1}
                    aria-label={nodeLabel}
                    style={nodeStyle}
                    className={cn(
                      "dna-photo-node",
                      spec.kbFocusable && "is-kb-focusable"
                    )}
                  >
                    {nodeContent}
                  </Link>
                ) : nodeClickBehavior === "none" ? (
                  <div
                    ref={(el) => {
                      nodeElRefs.current[spec.idx] = el;
                    }}
                    style={nodeStyle}
                    className={cn(
                      "dna-photo-node cursor-default",
                      spec.kbFocusable && "is-kb-focusable"
                    )}
                  >
                    {nodeContent}
                  </div>
                ) : (
                  <button
                    type="button"
                    ref={(el) => {
                      nodeElRefs.current[spec.idx] = el;
                    }}
                    tabIndex={spec.kbFocusable ? 0 : -1}
                    aria-label={`View photo: ${nodeLabel}`}
                    style={nodeStyle}
                    className={cn(
                      "dna-photo-node p-0 text-left",
                      spec.kbFocusable && "is-kb-focusable"
                    )}
                  >
                    {nodeContent}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div
        className={cn(
          "pointer-events-none relative z-[24] mx-auto flex min-h-svh w-full max-w-[1360px] flex-col justify-between px-5 pb-[84px] desktop:px-9 desktop:pb-[118px]",
          activePromo?.enabled
            ? "pt-[122px] desktop:pt-[144px]"
            : "pt-[86px] desktop:pt-[122px]"
        )}
      >
        {activePromo?.enabled ? (
          <aside
            data-slot="promo-option-hero"
            aria-label="Featured chapter announcement"
            className="pointer-events-auto relative ml-auto w-full max-w-[440px] overflow-hidden rounded-xl bg-[#46124f] text-left text-white shadow-[0_24px_54px_rgba(70,18,79,0.28)] ring-1 ring-white/15"
          >
            <div
              aria-hidden="true"
              className="relative z-10 h-1 w-full bg-brand-gold"
            />

            {activePromo.image && (
              <Image
                src={activePromo.image.src}
                alt={activePromo.image.alt}
                fill
                sizes="(max-width: 960px) 92vw, 440px"
                style={
                  activePromo.image.objectPosition
                    ? { objectPosition: activePromo.image.objectPosition }
                    : undefined
                }
                className="object-cover"
              />
            )}

            <div
              aria-hidden="true"
              className="absolute inset-0 bg-[linear-gradient(102deg,#4d1357_0%,#6b1e76_48%,rgba(15,28,46,0.74)_78%,rgba(15,28,46,0.28)_100%)]"
            />

            <div className="relative z-10 p-5 desktop:p-6">
              <p className="max-w-[26ch] font-heading text-lg leading-[1.16] font-extrabold tracking-[-0.025em] text-white desktop:text-[1.3rem]">
                {activePromo.title}
              </p>
              {activePromo.description && (
                <p className="mt-2 max-w-[34ch] text-sm leading-[1.58] text-white/88">
                  {activePromo.description}
                </p>
              )}
              <div className="mt-4">
                {activePromo.external ? (
                  <a
                    href={activePromo.ctaHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-gold px-5 text-sm font-extrabold text-ieee-navy shadow-[0_10px_24px_rgba(255,198,39,0.28)] transition-[background-color,transform] duration-200 hover:-translate-y-px hover:bg-[#ffd24d] motion-reduce:transition-none motion-reduce:hover:translate-y-0"
                  >
                    <span>{activePromo.ctaLabel}</span>
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </a>
                ) : (
                  <Link
                    href={activePromo.ctaHref}
                    className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-gold px-5 text-sm font-extrabold text-ieee-navy shadow-[0_10px_24px_rgba(255,198,39,0.28)] transition-[background-color,transform] duration-200 hover:-translate-y-px hover:bg-[#ffd24d] motion-reduce:transition-none motion-reduce:hover:translate-y-0"
                  >
                    <span>{activePromo.ctaLabel}</span>
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                )}
              </div>
            </div>

            <div
              aria-hidden="true"
              className="relative z-10 h-1 w-full bg-brand-gold"
            />
          </aside>
        ) : (
          <div className="ml-auto max-w-[26ch] text-right desktop:max-w-[460px]">
            <p className="text-[0.92rem] leading-[1.48] font-normal tracking-[-0.01em] text-balance text-muted-foreground desktop:text-[clamp(1.02rem,1.35vw,1.24rem)]">
              {taglineLines.map((line, index) => (
                <span key={index}>
                  {index > 0 && <br />}
                  {line}
                </span>
              ))}
            </p>
          </div>
        )}

        <div className="mt-auto max-w-[720px]">
          <h1 className="text-[clamp(2.55rem,11.2vw,3.45rem)] leading-none font-light tracking-[-0.028em] text-balance text-ieee-navy desktop:text-[clamp(3.35rem,6.4vw,5.9rem)] desktop:leading-[0.99]">
            {headlinePrefix}{" "}
            <span className="block font-extrabold tracking-[-0.04em] text-embs-purple italic">
              {headlineEmphasis}
              <span className="ml-[0.02em] text-ieee-blue not-italic">.</span>
            </span>
          </h1>
        </div>
      </div>

      <a
        href={scrollTargetHref}
        aria-label={scrollAriaLabel}
        className="pointer-events-auto absolute bottom-[18px] left-1/2 z-[26] inline-flex size-11 -translate-x-1/2 items-center justify-center rounded-full border border-[rgba(15,28,46,0.1)] bg-white/78 text-ieee-navy backdrop-blur-sm transition-[transform,border-color,color] duration-200 hover:translate-y-0.5 hover:border-embs-purple hover:text-embs-purple motion-reduce:transition-none motion-reduce:hover:translate-y-0 desktop:bottom-7"
      >
        <ChevronDown className="size-[18px]" aria-hidden="true" />
      </a>

      {nodeClickBehavior === "lightbox" && (
        <ImageLightbox
          photos={lightboxPhotos}
          activeIndex={lightboxIndex}
          onChangeIndex={setLightboxIndex}
        />
      )}
    </section>
  );
}
