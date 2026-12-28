import {
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  Crop,
  Eraser,
  Eye,
  Loader2,
  Pipette,
  RotateCw,
  Scissors,
  Sparkles,
  Undo2,
  X,
} from "lucide-react";
import { type ObjectInputProps, set, unset, useClient } from "sanity";
import { isAiBgModelCached, removeBackgroundWithAi } from "../lib/aiBgRemoval";
import { StudioPortal } from "../lib/StudioPortal";
import {
  ASPECT_PRESETS,
  autoSampleCornerColor,
  type BgRemovalMode,
  canvasHasTransparency,
  canvasToBlob,
  computeTrimRect,
  cropCanvas,
  type CropRectNorm,
  fitCropToAspect,
  hexToRgb,
  imageElementToCanvas,
  loadImageElementFromBlob,
  removeBackgroundSmart,
  rgbToHex,
  rotateCanvas90,
} from "../lib/imageStudio";

type StudioTab = "crop" | "bg";
type BgAppliedMode = "none" | "instant" | "ai";
type PreviewBackdrop = "checker" | "white" | "navy";
type QuickPreviewMode = "none" | "ig-4-5" | "square" | "hero-16-9" | "logo-light" | "logo-dark";

interface CanvasSnapshot {
  working: HTMLCanvasElement;
  bgSource: HTMLCanvasElement;
  bgApplied: BgAppliedMode;
}

function renderInstantBgRemoval(
  sourceCanvas: HTMLCanvasElement,
  options: {
    targetHex: string;
    tolerance: number;
    feather: number;
    mode: BgRemovalMode;
  }
): HTMLCanvasElement | null {
  const srcCtx = sourceCanvas.getContext("2d");
  if (!srcCtx) return null;
  const srcData = srcCtx.getImageData(
    0,
    0,
    sourceCanvas.width,
    sourceCanvas.height
  );
  const result = removeBackgroundSmart(srcData, {
    targetRgb: hexToRgb(options.targetHex),
    tolerance: options.tolerance,
    feather: options.feather,
    mode: options.mode,
  });
  const out = document.createElement("canvas");
  out.width = sourceCanvas.width;
  out.height = sourceCanvas.height;
  const outCtx = out.getContext("2d");
  if (!outCtx) return null;
  outCtx.putImageData(result, 0, 0);
  return out;
}

interface AssetMeta {
  _id: string;
  url: string;
  originalFilename?: string | null;
  mimeType?: string | null;
  metadata?: {
    dimensions?: {
      width?: number;
      height?: number;
    } | null;
  } | null;
}

const CHECKER_STYLE = {
  backgroundColor: "#e5e7eb",
  backgroundImage:
    "linear-gradient(45deg, #cbd5e1 25%, transparent 25%), linear-gradient(-45deg, #cbd5e1 25%, transparent 25%), linear-gradient(45deg, transparent 75%, #cbd5e1 75%), linear-gradient(-45deg, transparent 75%, #cbd5e1 75%)",
  backgroundSize: "16px 16px",
  backgroundPosition: "0 0, 0 8px, 8px -8px, -8px 0px",
};

function getBackdropStyle(backdrop: PreviewBackdrop) {
  if (backdrop === "white") return { backgroundColor: "#ffffff" };
  if (backdrop === "navy") return { backgroundColor: "#002855" };
  return CHECKER_STYLE;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

function formatProgressLabel(key: string, current: number, total: number): string {
  const pct = total > 0 ? Math.min(100, Math.round((current / total) * 100)) : 0;
  if (key.includes("fetch")) {
    return `Downloading AI model once (cached for future use)… ${pct}%`;
  }
  return `Removing background with AI… ${pct}%`;
}

interface DragState {
  kind: "move" | "nw" | "ne" | "sw" | "se";
  startX: number;
  startY: number;
  startRect: CropRectNorm;
}

export function ImageStudioInput(props: ObjectInputProps) {
  const { value, onChange, readOnly, renderDefault } = props;
  const client = useClient({ apiVersion: "2025-02-19" });

  const assetRef =
    (value as { asset?: { _ref?: string } } | undefined)?.asset?._ref ?? null;
  const originalAssetRef =
    (value as { originalAssetRef?: string } | undefined)?.originalAssetRef ??
    null;
  const editedAssetRef =
    (value as { editedAssetRef?: string } | undefined)?.editedAssetRef ?? null;
  const effectiveOriginalRef =
    originalAssetRef &&
    assetRef &&
    assetRef === editedAssetRef &&
    originalAssetRef !== assetRef
      ? originalAssetRef
      : null;

  const knownAssetsRef = useRef<Map<string, AssetMeta>>(new Map());
  const [assetMeta, setAssetMeta] = useState<AssetMeta | null>(null);
  const [originalAssetMeta, setOriginalAssetMeta] = useState<AssetMeta | null>(
    null
  );
  const [quickPreview, setQuickPreview] = useState<QuickPreviewMode>("none");
  const [modalOpen, setModalOpen] = useState(false);

  // Modal state
  const [activeTab, setActiveTab] = useState<StudioTab>("crop");
  const [backdrop, setBackdrop] = useState<PreviewBackdrop>("checker");
  const [loadingImage, setLoadingImage] = useState(false);
  const [saving, setSaving] = useState(false);
  const [modalError, setModalError] = useState<string | null>(null);

  const [originalCanvas, setOriginalCanvas] = useState<HTMLCanvasElement | null>(
    null
  );
  const [bgSourceCanvas, setBgSourceCanvas] = useState<HTMLCanvasElement | null>(
    null
  );
  const [workingCanvas, setWorkingCanvas] = useState<HTMLCanvasElement | null>(
    null
  );
  const [bgApplied, setBgApplied] = useState<BgAppliedMode>("none");
  const [history, setHistory] = useState<CanvasSnapshot[]>([]);
  const [previewDataUrl, setPreviewDataUrl] = useState<string | null>(null);

  // Crop state
  const [aspectId, setAspectId] = useState<string>("free");
  const [cropRect, setCropRect] = useState<CropRectNorm>({
    x: 0,
    y: 0,
    width: 1,
    height: 1,
  });
  const cropStageRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<DragState | null>(null);

  // Background remover state
  const [bgMode, setBgMode] = useState<BgRemovalMode>("edge");
  const [targetHex, setTargetHex] = useState<string>("#ffffff");
  const [tolerance, setTolerance] = useState<number>(18);
  const [feather, setFeather] = useState<number>(4);
  const [eyedropperActive, setEyedropperActive] = useState(false);
  const [aiCached, setAiCached] = useState(false);
  const [aiBusy, setAiBusy] = useState(false);
  const [aiProgress, setAiProgress] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    let timerId: number | null = null;
    if (!assetRef) {
      setAssetMeta(null);
      return;
    }

    const cached = knownAssetsRef.current.get(assetRef);
    if (cached) {
      setAssetMeta(cached);
      return;
    }

    const delays = [400, 1000, 2000];
    const fetchWithRetry = (attempt: number) => {
      void client
        .fetch<AssetMeta | null>(
          `*[_id == $id][0]{ _id, url, originalFilename, mimeType, metadata { dimensions { width, height } } }`,
          { id: assetRef }
        )
        .then((meta) => {
          if (!active) return;
          if (meta?.url) {
            knownAssetsRef.current.set(meta._id, meta);
            setAssetMeta(meta);
            return;
          }
          if (attempt < delays.length) {
            timerId = window.setTimeout(
              () => fetchWithRetry(attempt + 1),
              delays[attempt]
            );
          } else if (!knownAssetsRef.current.has(assetRef)) {
            setAssetMeta(null);
          }
        })
        .catch(() => {
          if (!active) return;
          if (attempt < delays.length) {
            timerId = window.setTimeout(
              () => fetchWithRetry(attempt + 1),
              delays[attempt]
            );
          } else if (!knownAssetsRef.current.has(assetRef)) {
            setAssetMeta(null);
          }
        });
    };

    fetchWithRetry(0);
    return () => {
      active = false;
      if (timerId !== null) window.clearTimeout(timerId);
    };
  }, [assetRef, client]);

  useEffect(() => {
    let active = true;
    let timerId: number | null = null;
    if (!effectiveOriginalRef) {
      setOriginalAssetMeta(null);
      return;
    }

    const cached = knownAssetsRef.current.get(effectiveOriginalRef);
    if (cached) {
      setOriginalAssetMeta(cached);
      return;
    }

    const delays = [400, 1000, 2000];
    const fetchWithRetry = (attempt: number) => {
      void client
        .fetch<AssetMeta | null>(
          `*[_id == $id][0]{ _id, url, originalFilename, mimeType, metadata { dimensions { width, height } } }`,
          { id: effectiveOriginalRef }
        )
        .then((meta) => {
          if (!active) return;
          if (meta?.url) {
            knownAssetsRef.current.set(meta._id, meta);
            setOriginalAssetMeta(meta);
            return;
          }
          if (attempt < delays.length) {
            timerId = window.setTimeout(
              () => fetchWithRetry(attempt + 1),
              delays[attempt]
            );
          } else if (!knownAssetsRef.current.has(effectiveOriginalRef)) {
            setOriginalAssetMeta(null);
          }
        })
        .catch(() => {
          if (!active) return;
          if (attempt < delays.length) {
            timerId = window.setTimeout(
              () => fetchWithRetry(attempt + 1),
              delays[attempt]
            );
          } else if (!knownAssetsRef.current.has(effectiveOriginalRef)) {
            setOriginalAssetMeta(null);
          }
        });
    };

    fetchWithRetry(0);
    return () => {
      active = false;
      if (timerId !== null) window.clearTimeout(timerId);
    };
  }, [effectiveOriginalRef, client]);

  useEffect(() => {
    if (!workingCanvas) {
      setPreviewDataUrl(null);
      return;
    }
    setPreviewDataUrl(workingCanvas.toDataURL("image/png"));
  }, [workingCanvas]);

  useEffect(() => {
    if (!modalOpen || bgApplied !== "instant" || !bgSourceCanvas) return;
    const timer = window.setTimeout(() => {
      const out = renderInstantBgRemoval(bgSourceCanvas, {
        targetHex,
        tolerance,
        feather,
        mode: bgMode,
      });
      if (out) setWorkingCanvas(out);
    }, 60);
    return () => window.clearTimeout(timer);
  }, [modalOpen, bgApplied, bgSourceCanvas, bgMode, targetHex, tolerance, feather]);

  useEffect(() => {
    if (!modalOpen) return;
    void isAiBgModelCached().then(setAiCached);
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !saving && !aiBusy) {
        setModalOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [modalOpen, saving, aiBusy]);

  const activeAspectRatio = useMemo(
    () => ASPECT_PRESETS.find((preset) => preset.id === aspectId)?.ratio ?? null,
    [aspectId]
  );

  const openEditor = useCallback(async () => {
    if (!assetMeta?.url || readOnly) return;
    setModalOpen(true);
    setModalError(null);
    setActiveTab("crop");
    setEyedropperActive(false);
    setLoadingImage(true);
    try {
      const currentRes = await fetch(assetMeta.url);
      if (!currentRes.ok) {
        throw new Error(`Failed to fetch image (HTTP ${currentRes.status}).`);
      }
      const currentBlob = await currentRes.blob();
      const currentImg = await loadImageElementFromBlob(currentBlob);
      const currentCanvas = imageElementToCanvas(currentImg);

      let savedOriginalCanvas: HTMLCanvasElement | null = null;
      if (effectiveOriginalRef && originalAssetMeta?.url) {
        try {
          const origRes = await fetch(originalAssetMeta.url);
          if (origRes.ok) {
            const origBlob = await origRes.blob();
            const origImg = await loadImageElementFromBlob(origBlob);
            savedOriginalCanvas = imageElementToCanvas(origImg);
          }
        } catch {
          savedOriginalCanvas = null;
        }
      }

      const trueOriginal = savedOriginalCanvas ?? currentCanvas;
      const useSavedAsBgSource =
        Boolean(savedOriginalCanvas) && canvasHasTransparency(currentCanvas);
      const initialBgSource = useSavedAsBgSource
        ? savedOriginalCanvas!
        : currentCanvas;

      const sampleCtx = initialBgSource.getContext("2d");
      if (sampleCtx) {
        const sampled = autoSampleCornerColor(
          sampleCtx.getImageData(
            0,
            0,
            initialBgSource.width,
            initialBgSource.height
          )
        );
        setTargetHex(rgbToHex(sampled));
      }
      setOriginalCanvas(trueOriginal);
      setBgSourceCanvas(initialBgSource);
      setWorkingCanvas(currentCanvas);
      setBgApplied("none");
      setHistory([]);
      setAspectId("free");
      setCropRect({ x: 0, y: 0, width: 1, height: 1 });
    } catch (err) {
      setModalError(
        err instanceof Error ? err.message : "Could not load image for editing."
      );
    } finally {
      setLoadingImage(false);
    }
  }, [assetMeta?.url, effectiveOriginalRef, originalAssetMeta?.url, readOnly]);

  const handleDefaultClickCapture = useCallback(
    (event: ReactMouseEvent<HTMLDivElement>) => {
      if (readOnly || !assetMeta?.url || event.shiftKey) return;
      const target = event.target as HTMLElement | null;
      if (target?.closest?.('[data-testid="options-menu-edit-details"]')) {
        event.preventDefault();
        event.stopPropagation();
        void openEditor();
      }
    },
    [assetMeta?.url, openEditor, readOnly]
  );

  const pushSnapshot = useCallback(
    (
      nextWorking: HTMLCanvasElement,
      nextBgSource: HTMLCanvasElement,
      nextBgApplied: BgAppliedMode
    ) => {
      if (workingCanvas && bgSourceCanvas) {
        setHistory((prev) => [
          ...prev.slice(-9),
          { working: workingCanvas, bgSource: bgSourceCanvas, bgApplied },
        ]);
      }
      setWorkingCanvas(nextWorking);
      setBgSourceCanvas(nextBgSource);
      setBgApplied(nextBgApplied);
      setCropRect({ x: 0, y: 0, width: 1, height: 1 });
    },
    [workingCanvas, bgSourceCanvas, bgApplied]
  );

  const handleUndo = () => {
    setHistory((prev) => {
      if (prev.length === 0) return prev;
      const previous = prev[prev.length - 1];
      setWorkingCanvas(previous.working);
      setBgSourceCanvas(previous.bgSource);
      setBgApplied(previous.bgApplied);
      setCropRect({ x: 0, y: 0, width: 1, height: 1 });
      return prev.slice(0, -1);
    });
  };

  const handleReset = () => {
    if (!originalCanvas) return;
    setWorkingCanvas(originalCanvas);
    setBgSourceCanvas(originalCanvas);
    setBgApplied("none");
    setHistory([]);
    setAspectId("free");
    setCropRect({ x: 0, y: 0, width: 1, height: 1 });
    setModalError(null);
  };

  const handleRevertToOriginalAsset = () => {
    if (!effectiveOriginalRef || readOnly) return;
    const cachedOrig =
      knownAssetsRef.current.get(effectiveOriginalRef) ?? originalAssetMeta;
    if (cachedOrig?.url) {
      knownAssetsRef.current.set(cachedOrig._id, cachedOrig);
      setAssetMeta(cachedOrig);
    }
    onChange([
      set({ _type: "reference", _ref: effectiveOriginalRef }, ["asset"]),
      unset(["editedAssetRef"]),
      unset(["crop"]),
      unset(["hotspot"]),
    ]);
  };

  const handleSelectAspect = (nextId: string) => {
    setAspectId(nextId);
    if (!workingCanvas) return;
    const preset = ASPECT_PRESETS.find((p) => p.id === nextId);
    setCropRect(
      fitCropToAspect(
        workingCanvas.width,
        workingCanvas.height,
        preset?.ratio ?? null
      )
    );
  };

  const handleRotate = () => {
    if (!workingCanvas || !bgSourceCanvas) return;
    const rotatedWorking = rotateCanvas90(workingCanvas);
    const rotatedSource =
      bgSourceCanvas === workingCanvas
        ? rotatedWorking
        : rotateCanvas90(bgSourceCanvas);
    pushSnapshot(rotatedWorking, rotatedSource, bgApplied);
    if (activeAspectRatio) {
      setCropRect(
        fitCropToAspect(
          rotatedWorking.width,
          rotatedWorking.height,
          activeAspectRatio
        )
      );
    }
  };

  const handleApplyCrop = () => {
    if (!workingCanvas || !bgSourceCanvas) return;
    const croppedWorking = cropCanvas(workingCanvas, cropRect);
    const croppedSource =
      bgSourceCanvas === workingCanvas
        ? croppedWorking
        : cropCanvas(bgSourceCanvas, cropRect);
    pushSnapshot(croppedWorking, croppedSource, bgApplied);
    setAspectId("free");
  };

  const handleSampleCorners = () => {
    const sampleCanvas = bgSourceCanvas ?? workingCanvas;
    if (!sampleCanvas) return;
    const ctx = sampleCanvas.getContext("2d");
    if (!ctx) return;
    const rgb = autoSampleCornerColor(
      ctx.getImageData(0, 0, sampleCanvas.width, sampleCanvas.height)
    );
    setTargetHex(rgbToHex(rgb));
  };

  const handleEyedropperClick = (event: ReactMouseEvent<HTMLImageElement>) => {
    const sampleCanvas = bgSourceCanvas ?? workingCanvas;
    if (!eyedropperActive || !sampleCanvas) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const nx = clamp((event.clientX - rect.left) / rect.width, 0, 1);
    const ny = clamp((event.clientY - rect.top) / rect.height, 0, 1);
    const px = Math.min(
      sampleCanvas.width - 1,
      Math.floor(nx * sampleCanvas.width)
    );
    const py = Math.min(
      sampleCanvas.height - 1,
      Math.floor(ny * sampleCanvas.height)
    );
    const ctx = sampleCanvas.getContext("2d");
    if (!ctx) return;
    const pixel = ctx.getImageData(px, py, 1, 1).data;
    setTargetHex(rgbToHex({ r: pixel[0], g: pixel[1], b: pixel[2] }));
    setEyedropperActive(false);
  };

  const handleInstantRemoveBg = () => {
    if (!bgSourceCanvas || !workingCanvas) return;
    const out = renderInstantBgRemoval(bgSourceCanvas, {
      targetHex,
      tolerance,
      feather,
      mode: bgMode,
    });
    if (!out) return;
    if (bgApplied !== "instant") {
      pushSnapshot(out, bgSourceCanvas, "instant");
    } else {
      setWorkingCanvas(out);
    }
  };

  const handleRestoreBg = () => {
    if (!bgSourceCanvas || bgApplied === "none") return;
    pushSnapshot(bgSourceCanvas, bgSourceCanvas, "none");
  };

  const handleTrimMargins = () => {
    if (!workingCanvas || !bgSourceCanvas) return;
    const trimRect = computeTrimRect(workingCanvas, 8);
    if (!trimRect) return;
    const trimmedWorking = cropCanvas(workingCanvas, trimRect);
    const trimmedSource =
      bgSourceCanvas === workingCanvas
        ? trimmedWorking
        : cropCanvas(bgSourceCanvas, trimRect);
    pushSnapshot(trimmedWorking, trimmedSource, bgApplied);
  };

  const handleAiCutout = async () => {
    if (!bgSourceCanvas || aiBusy || bgApplied === "ai") return;
    setAiBusy(true);
    setModalError(null);
    setAiProgress(
      aiCached
        ? "Removing background with cached AI model…"
        : "Preparing AI model (downloads once, cached permanently)…"
    );
    try {
      const inputBlob = await canvasToBlob(bgSourceCanvas, "image/png");
      const resultBlob = await removeBackgroundWithAi(
        inputBlob,
        ({ key, current, total }) => {
          setAiProgress(formatProgressLabel(key, current, total));
        }
      );
      const img = await loadImageElementFromBlob(resultBlob);
      const out = imageElementToCanvas(img);
      pushSnapshot(out, bgSourceCanvas, "ai");
      setAiCached(true);
      setAiProgress(null);
    } catch (err) {
      setModalError(
        err instanceof Error
          ? err.message
          : "AI background removal failed. Try the instant remover instead."
      );
      setAiProgress(null);
    } finally {
      setAiBusy(false);
    }
  };

  const startCropDrag = (
    kind: DragState["kind"],
    event: ReactPointerEvent<HTMLElement>
  ) => {
    event.preventDefault();
    event.stopPropagation();
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = {
      kind,
      startX: event.clientX,
      startY: event.clientY,
      startRect: cropRect,
    };
  };

  const moveCropDrag = (event: ReactPointerEvent<HTMLElement>) => {
    const drag = dragRef.current;
    const stage = cropStageRef.current;
    if (!drag || !stage || !workingCanvas) return;

    const bounds = stage.getBoundingClientRect();
    if (bounds.width <= 0 || bounds.height <= 0) return;

    const dx = (event.clientX - drag.startX) / bounds.width;
    const dy = (event.clientY - drag.startY) / bounds.height;
    const sr = drag.startRect;
    const minSize = 0.08;

    if (drag.kind === "move") {
      setCropRect({
        ...sr,
        x: clamp(sr.x + dx, 0, 1 - sr.width),
        y: clamp(sr.y + dy, 0, 1 - sr.height),
      });
      return;
    }

    let left = sr.x;
    let top = sr.y;
    let right = sr.x + sr.width;
    let bottom = sr.y + sr.height;

    if (drag.kind.includes("w")) left = clamp(sr.x + dx, 0, right - minSize);
    if (drag.kind.includes("e")) right = clamp(sr.x + sr.width + dx, left + minSize, 1);
    if (drag.kind.includes("n")) top = clamp(sr.y + dy, 0, bottom - minSize);
    if (drag.kind.includes("s")) bottom = clamp(sr.y + sr.height + dy, top + minSize, 1);

    let width = right - left;
    let height = bottom - top;

    if (activeAspectRatio) {
      const imgAspect = workingCanvas.width / workingCanvas.height;
      const normAspect = activeAspectRatio / imgAspect;
      height = width / normAspect;
      if (top + height > 1) {
        height = 1 - top;
        width = height * normAspect;
      }
      if (left + width > 1) {
        width = 1 - left;
        height = width / normAspect;
      }
      if (width < minSize) {
        width = minSize;
        height = width / normAspect;
      }
    }

    setCropRect({
      x: clamp(left, 0, 1 - width),
      y: clamp(top, 0, 1 - height),
      width: clamp(width, minSize, 1),
      height: clamp(height, minSize, 1),
    });
  };

  const endCropDrag = () => {
    dragRef.current = null;
  };

  const handleSaveToSanity = async () => {
    if (!workingCanvas || saving) return;
    setSaving(true);
    setModalError(null);
    try {
      // Auto-apply unapplied crop box if user dragged it.
      const isCropped =
        cropRect.x > 0.002 ||
        cropRect.y > 0.002 ||
        cropRect.width < 0.998 ||
        cropRect.height < 0.998;
      if (!isCropped && effectiveOriginalRef && workingCanvas === originalCanvas) {
        const cachedOrig =
          knownAssetsRef.current.get(effectiveOriginalRef) ?? originalAssetMeta;
        if (cachedOrig?.url) {
          knownAssetsRef.current.set(cachedOrig._id, cachedOrig);
          setAssetMeta(cachedOrig);
        }
        onChange([
          set({ _type: "reference", _ref: effectiveOriginalRef }, ["asset"]),
          unset(["editedAssetRef"]),
          unset(["crop"]),
          unset(["hotspot"]),
        ]);
        setModalOpen(false);
        return;
      }

      const finalCanvas = isCropped
        ? cropCanvas(workingCanvas, cropRect)
        : workingCanvas;

      const hasAlpha = canvasHasTransparency(finalCanvas);
      const mimeType = hasAlpha ? "image/png" : "image/jpeg";
      const ext = hasAlpha ? "png" : "jpg";
      const blob = await canvasToBlob(finalCanvas, mimeType, hasAlpha ? 1 : 0.92);

      const baseName = (
        originalAssetMeta?.originalFilename ||
        assetMeta?.originalFilename ||
        "edited-image"
      ).replace(/\.[^/.]+$/, "");
      const fileName = `${baseName}-edited.${ext}`;

      const uploaded = await client.assets.upload("image", blob, {
        filename: fileName,
        contentType: mimeType,
      });

      const uploadedMeta: AssetMeta = {
        _id: uploaded._id,
        url: uploaded.url,
        originalFilename: uploaded.originalFilename ?? fileName,
        mimeType: uploaded.mimeType ?? mimeType,
        metadata: uploaded.metadata ?? {
          dimensions: {
            width: finalCanvas.width,
            height: finalCanvas.height,
          },
        },
      };
      knownAssetsRef.current.set(uploaded._id, uploadedMeta);

      const originalRefToKeep = effectiveOriginalRef ?? assetRef;
      if (assetMeta?._id) {
        knownAssetsRef.current.set(assetMeta._id, assetMeta);
        if (originalRefToKeep === assetMeta._id) {
          setOriginalAssetMeta(assetMeta);
        }
      }

      setAssetMeta(uploadedMeta);
      onChange([
        set({ _type: "reference", _ref: uploaded._id }, ["asset"]),
        ...(originalRefToKeep
          ? [set(originalRefToKeep, ["originalAssetRef"])]
          : []),
        set(uploaded._id, ["editedAssetRef"]),
        unset(["crop"]),
        unset(["hotspot"]),
      ]);
      setModalOpen(false);
    } catch (err) {
      setModalError(
        err instanceof Error ? err.message : "Failed to save edited image."
      );
    } finally {
      setSaving(false);
    }
  };

  const dims = assetMeta?.metadata?.dimensions;
  const isPoster =
    typeof dims?.width === "number" &&
    typeof dims?.height === "number" &&
    dims.height > 0 &&
    dims.width / dims.height <= 1.15;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <div onClickCapture={handleDefaultClickCapture}>{renderDefault(props)}</div>

      {Boolean(assetRef) && (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 8,
            padding: 10,
            borderRadius: 8,
            border: "1px solid var(--card-border-color, #d1d5db)",
            background: "var(--card-bg-color, #f9fafb)",
          }}
        >
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 8,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
              {!readOnly && (
                <button
                  type="button"
                  disabled={!assetMeta?.url}
                  onClick={() => void openEditor()}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                    height: 30,
                    padding: "0 12px",
                    borderRadius: 6,
                    border: "none",
                    background: "#772583",
                    color: "#ffffff",
                    fontSize: 12,
                    fontWeight: 600,
                    opacity: assetMeta?.url ? 1 : 0.6,
                    cursor: assetMeta?.url ? "pointer" : "wait",
                  }}
                >
                  <Crop size={14} />
                  <span>Edit / Crop / Remove BG</span>
                </button>
              )}
              {!readOnly && effectiveOriginalRef && originalAssetMeta?.url && (
                <button
                  type="button"
                  onClick={handleRevertToOriginalAsset}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 5,
                    height: 30,
                    padding: "0 10px",
                    borderRadius: 6,
                    border: "1px solid var(--card-border-color, #d1d5db)",
                    background: "var(--card-bg-color, #ffffff)",
                    color: "inherit",
                    fontSize: 12,
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  <Undo2 size={13} />
                  <span>Revert to original</span>
                </button>
              )}

              <select
                aria-label="Preview image crop"
                value={quickPreview}
                onChange={(e) => setQuickPreview(e.target.value as QuickPreviewMode)}
                style={{
                  height: 30,
                  padding: "0 8px",
                  borderRadius: 6,
                  border: "1px solid var(--card-border-color, #d1d5db)",
                  background: "var(--card-bg-color, #ffffff)",
                  color: "inherit",
                  fontSize: 12,
                }}
              >
                <option value="none">Preview as…</option>
                <option value="ig-4-5">4:5 Instagram Poster</option>
                <option value="square">1:1 Square</option>
                <option value="hero-16-9">16:9 Wide Hero</option>
                <option value="logo-light">Logo on White</option>
                <option value="logo-dark">Logo on Dark Navy</option>
              </select>
            </div>

            {dims?.width && dims?.height && (
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 600,
                  color: isPoster ? "#772583" : "var(--card-muted-fg-color, #6b7280)",
                }}
              >
                {dims.width}×{dims.height}px · {isPoster ? "Poster layout" : "Wide layout"}
              </span>
            )}
          </div>

          {quickPreview !== "none" && assetMeta?.url && (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 6,
                padding: 10,
                borderRadius: 6,
                background:
                  quickPreview === "logo-dark"
                    ? "#002855"
                    : quickPreview === "logo-light"
                      ? "#ffffff"
                      : "#111827",
                border: "1px solid var(--card-border-color, #d1d5db)",
                alignItems: "center",
              }}
            >
              <div
                style={{
                  width:
                    quickPreview === "ig-4-5"
                      ? 160
                      : quickPreview === "square"
                        ? 170
                        : "100%",
                  maxWidth: 320,
                  aspectRatio:
                    quickPreview === "ig-4-5"
                      ? "4 / 5"
                      : quickPreview === "square"
                        ? "1 / 1"
                        : quickPreview === "hero-16-9"
                          ? "16 / 9"
                          : undefined,
                  height:
                    quickPreview === "logo-light" || quickPreview === "logo-dark"
                      ? 72
                      : undefined,
                  overflow: "hidden",
                  borderRadius: 6,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <img
                  src={assetMeta.url}
                  alt="Quick crop preview"
                  style={{
                    width:
                      quickPreview === "logo-light" || quickPreview === "logo-dark"
                        ? "auto"
                        : "100%",
                    height:
                      quickPreview === "logo-light" || quickPreview === "logo-dark"
                        ? "100%"
                        : "100%",
                    maxWidth: "100%",
                    objectFit:
                      quickPreview === "logo-light" || quickPreview === "logo-dark"
                        ? "contain"
                        : "cover",
                    display: "block",
                  }}
                />
              </div>
              <span
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 4,
                  fontSize: 11,
                  color:
                    quickPreview === "logo-light" ? "#4b5563" : "rgba(255,255,255,0.8)",
                }}
              >
                <Eye size={12} />
                Live preview only — does not modify the stored asset.
              </span>
            </div>
          )}
        </div>
      )}

      <StudioPortal open={modalOpen}>
        {modalOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Image and logo studio editor"
            onClick={() => !saving && !aiBusy && setModalOpen(false)}
            style={{
              position: "fixed",
              inset: 0,
              zIndex: 100000,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: 16,
              background: "rgba(10, 14, 22, 0.72)",
            }}
          >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              display: "flex",
              flexDirection: "column",
              width: "100%",
              maxWidth: 960,
              maxHeight: "90vh",
              borderRadius: 12,
              overflow: "hidden",
              background: "var(--card-bg-color, #ffffff)",
              color: "var(--card-fg-color, #111827)",
              border: "1px solid var(--card-border-color, #d1d5db)",
              boxShadow: "0 24px 64px rgba(0,0,0,0.4)",
            }}
          >
            {/* Header */}
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 12,
                padding: "12px 18px",
                borderBottom: "1px solid var(--card-border-color, #e5e7eb)",
              }}
            >
              <div>
                <div style={{ fontSize: 15, fontWeight: 700 }}>
                  Image &amp; Logo Studio
                </div>
                <div style={{ fontSize: 12, color: "var(--card-muted-fg-color, #6b7280)" }}>
                  {workingCanvas
                    ? `${workingCanvas.width}×${workingCanvas.height}px`
                    : "Loading image…"}
                </div>
              </div>
              <button
                type="button"
                aria-label="Close image studio"
                disabled={saving || aiBusy}
                onClick={() => setModalOpen(false)}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: 32,
                  height: 32,
                  borderRadius: 6,
                  border: "1px solid var(--card-border-color, #d1d5db)",
                  background: "transparent",
                  color: "inherit",
                  cursor: "pointer",
                }}
              >
                <X size={16} />
              </button>
            </div>

            {/* Body */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "minmax(0, 1fr) 290px",
                flex: 1,
                minHeight: 0,
                overflow: "auto",
              }}
            >
              {/* Stage */}
              <div
                style={{
                  position: "relative",
                  overflow: "hidden",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 12,
                  padding: 20,
                  minHeight: 360,
                  ...getBackdropStyle(backdrop),
                }}
              >
                {loadingImage ? (
                  <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 13 }}>
                    <Loader2 size={18} style={{ animation: "spin 1s linear infinite" }} />
                    Loading image…
                  </div>
                ) : previewDataUrl && workingCanvas ? (
                  <div
                    ref={cropStageRef}
                    style={{
                      position: "relative",
                      maxWidth: "100%",
                      maxHeight: "60vh",
                      display: "inline-block",
                      lineHeight: 0,
                      userSelect: "none",
                      touchAction: "none",
                    }}
                  >
                    <img
                      src={previewDataUrl}
                      alt="Image studio preview"
                      draggable={false}
                      onClick={handleEyedropperClick}
                      style={{
                        display: "block",
                        maxWidth: "100%",
                        maxHeight: "60vh",
                        cursor: eyedropperActive ? "crosshair" : "default",
                      }}
                    />

                    {activeTab === "crop" && (
                      <>
                        <div
                          aria-hidden="true"
                          style={{
                            position: "absolute",
                            inset: 0,
                            overflow: "hidden",
                            pointerEvents: "none",
                          }}
                        >
                          <div
                            style={{
                              position: "absolute",
                              left: `${cropRect.x * 100}%`,
                              top: `${cropRect.y * 100}%`,
                              width: `${cropRect.width * 100}%`,
                              height: `${cropRect.height * 100}%`,
                              boxShadow: "0 0 0 9999px rgba(0, 0, 0, 0.45)",
                            }}
                          />
                        </div>
                        <div
                          onPointerDown={(e) => startCropDrag("move", e)}
                          onPointerMove={moveCropDrag}
                          onPointerUp={endCropDrag}
                          onPointerCancel={endCropDrag}
                          style={{
                            position: "absolute",
                            left: `${cropRect.x * 100}%`,
                            top: `${cropRect.y * 100}%`,
                            width: `${cropRect.width * 100}%`,
                            height: `${cropRect.height * 100}%`,
                            border: "2px solid #ffc627",
                            cursor: "move",
                            boxSizing: "border-box",
                          }}
                        >
                          {(["nw", "ne", "sw", "se"] as const).map((corner) => (
                            <span
                              key={corner}
                              onPointerDown={(e) => startCropDrag(corner, e)}
                              onPointerMove={moveCropDrag}
                              onPointerUp={endCropDrag}
                              onPointerCancel={endCropDrag}
                              style={{
                                position: "absolute",
                                width: 14,
                                height: 14,
                                borderRadius: "50%",
                                background: "#ffc627",
                                border: "2px solid #002855",
                                top: corner.includes("n") ? -7 : undefined,
                                bottom: corner.includes("s") ? -7 : undefined,
                                left: corner.includes("w") ? -7 : undefined,
                                right: corner.includes("e") ? -7 : undefined,
                                cursor:
                                  corner === "nw" || corner === "se"
                                    ? "nwse-resize"
                                    : "nesw-resize",
                              }}
                            />
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                ) : (
                  <span style={{ fontSize: 13 }}>No image loaded.</span>
                )}

                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  {(
                    [
                      ["checker", "Checkerboard"],
                      ["white", "White"],
                      ["navy", "Dark Navy"],
                    ] as const
                  ).map(([id, label]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setBackdrop(id)}
                      style={{
                        height: 26,
                        padding: "0 10px",
                        borderRadius: 999,
                        border:
                          backdrop === id
                            ? "2px solid #772583"
                            : "1px solid rgba(15,23,42,0.25)",
                        background: "#ffffff",
                        color: "#002855",
                        fontSize: 11,
                        fontWeight: 600,
                        cursor: "pointer",
                      }}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Sidebar Controls */}
              <div
                style={{
                  position: "relative",
                  zIndex: 2,
                  background: "var(--card-bg-color, #ffffff)",
                  display: "flex",
                  flexDirection: "column",
                  gap: 14,
                  padding: 16,
                  borderLeft: "1px solid var(--card-border-color, #e5e7eb)",
                  overflowY: "auto",
                }}
              >
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
                  <button
                    type="button"
                    onClick={() => setActiveTab("crop")}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 5,
                      height: 34,
                      borderRadius: 6,
                      border:
                        activeTab === "crop"
                          ? "none"
                          : "1px solid var(--card-border-color, #d1d5db)",
                      background: activeTab === "crop" ? "#772583" : "transparent",
                      color: activeTab === "crop" ? "#ffffff" : "inherit",
                      fontSize: 12,
                      fontWeight: 600,
                      cursor: "pointer",
                    }}
                  >
                    <Crop size={14} /> Crop
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab("bg")}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 5,
                      height: 34,
                      borderRadius: 6,
                      border:
                        activeTab === "bg"
                          ? "none"
                          : "1px solid var(--card-border-color, #d1d5db)",
                      background: activeTab === "bg" ? "#772583" : "transparent",
                      color: activeTab === "bg" ? "#ffffff" : "inherit",
                      fontSize: 12,
                      fontWeight: 600,
                      cursor: "pointer",
                    }}
                  >
                    <Eraser size={14} /> Remove BG
                  </button>
                </div>

                {activeTab === "crop" ? (
                  <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                    <div style={{ fontSize: 12, fontWeight: 700 }}>Aspect Ratio</div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                      {ASPECT_PRESETS.map((preset) => (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => handleSelectAspect(preset.id)}
                          style={{
                            textAlign: "left",
                            padding: "7px 10px",
                            borderRadius: 6,
                            border:
                              aspectId === preset.id
                                ? "2px solid #772583"
                                : "1px solid var(--card-border-color, #d1d5db)",
                            background: "transparent",
                            color: "inherit",
                            fontSize: 12,
                            fontWeight: aspectId === preset.id ? 700 : 500,
                            cursor: "pointer",
                          }}
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>

                    <div style={{ display: "flex", gap: 8, marginTop: 4 }}>
                      <button
                        type="button"
                        onClick={handleRotate}
                        style={{
                          flex: 1,
                          display: "inline-flex",
                          alignItems: "center",
                          justifyContent: "center",
                          gap: 5,
                          height: 34,
                          borderRadius: 6,
                          border: "1px solid var(--card-border-color, #d1d5db)",
                          background: "transparent",
                          color: "inherit",
                          fontSize: 12,
                          fontWeight: 600,
                          cursor: "pointer",
                        }}
                      >
                        <RotateCw size={14} /> Rotate 90°
                      </button>
                      <button
                        type="button"
                        onClick={handleApplyCrop}
                        style={{
                          flex: 1,
                          height: 34,
                          borderRadius: 6,
                          border: "none",
                          background: "#002855",
                          color: "#ffffff",
                          fontSize: 12,
                          fontWeight: 600,
                          cursor: "pointer",
                        }}
                      >
                        Apply Crop
                      </button>
                    </div>
                  </div>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                    <div
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: 8,
                        paddingBottom: 12,
                        borderBottom: "1px solid var(--card-border-color, #e5e7eb)",
                      }}
                    >
                      <div style={{ fontSize: 12, fontWeight: 700 }}>
                        Instant Logo Remover
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <input
                          type="color"
                          aria-label="Target background color"
                          value={targetHex}
                          onChange={(e) => setTargetHex(e.target.value)}
                          style={{ width: 34, height: 30, padding: 0, border: "none" }}
                        />
                        <button
                          type="button"
                          onClick={handleSampleCorners}
                          style={{
                            flex: 1,
                            height: 30,
                            borderRadius: 6,
                            border: "1px solid var(--card-border-color, #d1d5db)",
                            background: "transparent",
                            color: "inherit",
                            fontSize: 11,
                            fontWeight: 600,
                            cursor: "pointer",
                          }}
                        >
                          Auto Corners
                        </button>
                        <button
                          type="button"
                          onClick={() => setEyedropperActive((prev) => !prev)}
                          title="Click image to pick background color"
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            justifyContent: "center",
                            width: 32,
                            height: 30,
                            borderRadius: 6,
                            border: eyedropperActive
                              ? "2px solid #772583"
                              : "1px solid var(--card-border-color, #d1d5db)",
                            background: "transparent",
                            color: "inherit",
                            cursor: "pointer",
                          }}
                        >
                          <Pipette size={14} />
                        </button>
                      </div>

                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
                        {(
                          [
                            ["edge", "Edges only"],
                            ["global", "All matching"],
                          ] as const
                        ).map(([mode, label]) => (
                          <button
                            key={mode}
                            type="button"
                            onClick={() => setBgMode(mode)}
                            style={{
                              height: 28,
                              borderRadius: 6,
                              border:
                                bgMode === mode
                                  ? "2px solid #772583"
                                  : "1px solid var(--card-border-color, #d1d5db)",
                              background: "transparent",
                              color: "inherit",
                              fontSize: 11,
                              fontWeight: 600,
                              cursor: "pointer",
                            }}
                          >
                            {label}
                          </button>
                        ))}
                      </div>

                      <label style={{ fontSize: 11, display: "flex", flexDirection: "column", gap: 2 }}>
                        <span>Tolerance: {tolerance}</span>
                        <input
                          type="range"
                          min={0}
                          max={100}
                          value={tolerance}
                          onChange={(e) => setTolerance(Number(e.target.value))}
                        />
                      </label>

                      <label style={{ fontSize: 11, display: "flex", flexDirection: "column", gap: 2 }}>
                        <span>Edge softness: {feather}</span>
                        <input
                          type="range"
                          min={0}
                          max={30}
                          value={feather}
                          onChange={(e) => setFeather(Number(e.target.value))}
                        />
                      </label>

                      {bgApplied !== "none" && (
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            gap: 6,
                            padding: "6px 8px",
                            borderRadius: 6,
                            background: "#f5edf7",
                            color: "#5a1b63",
                            fontSize: 11,
                            fontWeight: 600,
                          }}
                        >
                          <span>
                            {bgApplied === "instant"
                              ? "Applied from original · adjust sliders live"
                              : "AI cutout applied from original"}
                          </span>
                          <button
                            type="button"
                            onClick={handleRestoreBg}
                            style={{
                              border: "none",
                              background: "transparent",
                              color: "#772583",
                              fontSize: 11,
                              fontWeight: 700,
                              textDecoration: "underline",
                              cursor: "pointer",
                              padding: 0,
                              flexShrink: 0,
                            }}
                          >
                            Restore BG
                          </button>
                        </div>
                      )}

                      <div style={{ display: "flex", gap: 6 }}>
                        <button
                          type="button"
                          onClick={handleInstantRemoveBg}
                          style={{
                            flex: 1,
                            height: 34,
                            borderRadius: 6,
                            border: "none",
                            background: "#002855",
                            color: "#ffffff",
                            fontSize: 12,
                            fontWeight: 600,
                            cursor: "pointer",
                          }}
                        >
                          {bgApplied === "instant" ? "Re-run from Original" : "Remove BG"}
                        </button>
                        <button
                          type="button"
                          onClick={handleTrimMargins}
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 4,
                            height: 34,
                            padding: "0 10px",
                            borderRadius: 6,
                            border: "1px solid var(--card-border-color, #d1d5db)",
                            background: "transparent",
                            color: "inherit",
                            fontSize: 11,
                            fontWeight: 600,
                            cursor: "pointer",
                          }}
                        >
                          <Scissors size={13} /> Trim
                        </button>
                      </div>
                    </div>

                    {/* AI Cutout */}
                    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                        <span style={{ fontSize: 12, fontWeight: 700 }}>AI Cutout</span>
                        <span
                          style={{
                            fontSize: 10,
                            fontWeight: 700,
                            padding: "2px 6px",
                            borderRadius: 999,
                            background: aiCached ? "#ebf3f8" : "#f5edf7",
                            color: aiCached ? "#00629b" : "#772583",
                          }}
                        >
                          {aiCached ? "Model Cached" : "~40 MB once"}
                        </span>
                      </div>
                      <button
                        type="button"
                        disabled={aiBusy || !bgSourceCanvas || bgApplied === "ai"}
                        onClick={() => void handleAiCutout()}
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          justifyContent: "center",
                          gap: 6,
                          height: 36,
                          borderRadius: 6,
                          border: "none",
                          background: bgApplied === "ai" ? "#00629b" : "#772583",
                          color: "#ffffff",
                          fontSize: 12,
                          fontWeight: 600,
                          opacity: bgApplied === "ai" ? 0.75 : 1,
                          cursor: aiBusy
                            ? "wait"
                            : bgApplied === "ai"
                              ? "not-allowed"
                              : "pointer",
                        }}
                      >
                        {aiBusy ? (
                          <Loader2 size={14} style={{ animation: "spin 1s linear infinite" }} />
                        ) : (
                          <Sparkles size={14} />
                        )}
                        <span>
                          {aiBusy
                            ? "Processing…"
                            : bgApplied === "ai"
                              ? "AI Cutout Applied"
                              : "Run AI Cutout"}
                        </span>
                      </button>
                      {aiProgress && (
                        <div style={{ fontSize: 11, color: "var(--card-muted-fg-color, #6b7280)" }}>
                          {aiProgress}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                <div style={{ display: "flex", gap: 6, marginTop: "auto" }}>
                  <button
                    type="button"
                    disabled={history.length === 0}
                    onClick={handleUndo}
                    style={{
                      flex: 1,
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 4,
                      height: 32,
                      borderRadius: 6,
                      border: "1px solid var(--card-border-color, #d1d5db)",
                      background: "transparent",
                      color: "inherit",
                      fontSize: 11,
                      fontWeight: 600,
                      cursor: history.length === 0 ? "not-allowed" : "pointer",
                      opacity: history.length === 0 ? 0.5 : 1,
                    }}
                  >
                    <Undo2 size={13} /> Undo
                  </button>
                  <button
                    type="button"
                    onClick={handleReset}
                    style={{
                      flex: 1,
                      height: 32,
                      borderRadius: 6,
                      border: "1px solid var(--card-border-color, #d1d5db)",
                      background: "transparent",
                      color: "inherit",
                      fontSize: 11,
                      fontWeight: 600,
                      cursor: "pointer",
                    }}
                  >
                    {effectiveOriginalRef ? "Reset to Original" : "Reset"}
                  </button>
                </div>

                {modalError && (
                  <div
                    role="alert"
                    style={{
                      padding: 8,
                      borderRadius: 6,
                      background: "rgba(186,12,47,0.1)",
                      color: "#ba0c2f",
                      fontSize: 11,
                    }}
                  >
                    {modalError}
                  </div>
                )}
              </div>
            </div>

            {/* Footer */}
            <div
              style={{
                display: "flex",
                justifyContent: "flex-end",
                gap: 8,
                padding: "12px 18px",
                borderTop: "1px solid var(--card-border-color, #e5e7eb)",
              }}
            >
              <button
                type="button"
                disabled={saving || aiBusy}
                onClick={() => setModalOpen(false)}
                style={{
                  height: 36,
                  padding: "0 14px",
                  borderRadius: 6,
                  border: "1px solid var(--card-border-color, #d1d5db)",
                  background: "transparent",
                  color: "inherit",
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={saving || aiBusy || !workingCanvas}
                onClick={() => void handleSaveToSanity()}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  height: 36,
                  padding: "0 16px",
                  borderRadius: 6,
                  border: "none",
                  background: "#772583",
                  color: "#ffffff",
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: saving ? "wait" : "pointer",
                }}
              >
                {saving && (
                  <Loader2 size={14} style={{ animation: "spin 1s linear infinite" }} />
                )}
                <span>{saving ? "Saving…" : "Apply & Save to Sanity"}</span>
              </button>
            </div>
          </div>
        </div>
        )}
      </StudioPortal>
    </div>
  );
}
