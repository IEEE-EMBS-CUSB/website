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
import {
  ASPECT_PRESETS,
  autoSampleCornerColor,
  type BgRemovalMode,
  canvasHasTransparency,
  canvasToBlob,
  cropCanvas,
  type CropRectNorm,
  fitCropToAspect,
  hexToRgb,
  imageElementToCanvas,
  loadImageElementFromBlob,
  removeBackgroundSmart,
  rgbToHex,
  rotateCanvas90,
  trimTransparentMargins,
} from "../lib/imageStudio";

type StudioTab = "crop" | "bg";
type PreviewBackdrop = "checker" | "white" | "navy";
type QuickPreviewMode = "none" | "ig-4-5" | "square" | "hero-16-9" | "logo-light" | "logo-dark";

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

  const [assetMeta, setAssetMeta] = useState<AssetMeta | null>(null);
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
  const [workingCanvas, setWorkingCanvas] = useState<HTMLCanvasElement | null>(
    null
  );
  const [history, setHistory] = useState<HTMLCanvasElement[]>([]);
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
    if (!assetRef) {
      setAssetMeta(null);
      return;
    }
    void client
      .fetch<AssetMeta | null>(
        `*[_id == $id][0]{ _id, url, originalFilename, mimeType, metadata { dimensions { width, height } } }`,
        { id: assetRef }
      )
      .then((meta) => {
        if (active) setAssetMeta(meta);
      })
      .catch(() => {
        if (active) setAssetMeta(null);
      });
    return () => {
      active = false;
    };
  }, [assetRef, client]);

  useEffect(() => {
    if (!workingCanvas) {
      setPreviewDataUrl(null);
      return;
    }
    setPreviewDataUrl(workingCanvas.toDataURL("image/png"));
  }, [workingCanvas]);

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
      const response = await fetch(assetMeta.url);
      if (!response.ok) {
        throw new Error(`Failed to fetch image (HTTP ${response.status}).`);
      }
      const blob = await response.blob();
      const img = await loadImageElementFromBlob(blob);
      const canvas = imageElementToCanvas(img);
      const ctx = canvas.getContext("2d");
      if (ctx) {
        const sampled = autoSampleCornerColor(
          ctx.getImageData(0, 0, canvas.width, canvas.height)
        );
        setTargetHex(rgbToHex(sampled));
      }
      setOriginalCanvas(canvas);
      setWorkingCanvas(canvas);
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
  }, [assetMeta?.url, readOnly]);

  const pushWorkingCanvas = useCallback(
    (next: HTMLCanvasElement) => {
      if (workingCanvas) {
        setHistory((prev) => [...prev.slice(-9), workingCanvas]);
      }
      setWorkingCanvas(next);
      setCropRect({ x: 0, y: 0, width: 1, height: 1 });
    },
    [workingCanvas]
  );

  const handleUndo = () => {
    setHistory((prev) => {
      if (prev.length === 0) return prev;
      const previous = prev[prev.length - 1];
      setWorkingCanvas(previous);
      setCropRect({ x: 0, y: 0, width: 1, height: 1 });
      return prev.slice(0, -1);
    });
  };

  const handleReset = () => {
    if (!originalCanvas) return;
    setWorkingCanvas(originalCanvas);
    setHistory([]);
    setAspectId("free");
    setCropRect({ x: 0, y: 0, width: 1, height: 1 });
    setModalError(null);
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
    if (!workingCanvas) return;
    const rotated = rotateCanvas90(workingCanvas);
    pushWorkingCanvas(rotated);
    if (activeAspectRatio) {
      setCropRect(
        fitCropToAspect(rotated.width, rotated.height, activeAspectRatio)
      );
    }
  };

  const handleApplyCrop = () => {
    if (!workingCanvas) return;
    const cropped = cropCanvas(workingCanvas, cropRect);
    pushWorkingCanvas(cropped);
    setAspectId("free");
  };

  const handleSampleCorners = () => {
    if (!workingCanvas) return;
    const ctx = workingCanvas.getContext("2d");
    if (!ctx) return;
    const rgb = autoSampleCornerColor(
      ctx.getImageData(0, 0, workingCanvas.width, workingCanvas.height)
    );
    setTargetHex(rgbToHex(rgb));
  };

  const handleEyedropperClick = (event: ReactMouseEvent<HTMLImageElement>) => {
    if (!eyedropperActive || !workingCanvas) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const nx = clamp((event.clientX - rect.left) / rect.width, 0, 1);
    const ny = clamp((event.clientY - rect.top) / rect.height, 0, 1);
    const px = Math.min(
      workingCanvas.width - 1,
      Math.floor(nx * workingCanvas.width)
    );
    const py = Math.min(
      workingCanvas.height - 1,
      Math.floor(ny * workingCanvas.height)
    );
    const ctx = workingCanvas.getContext("2d");
    if (!ctx) return;
    const pixel = ctx.getImageData(px, py, 1, 1).data;
    setTargetHex(rgbToHex({ r: pixel[0], g: pixel[1], b: pixel[2] }));
    setEyedropperActive(false);
  };

  const handleInstantRemoveBg = () => {
    if (!workingCanvas) return;
    const srcCtx = workingCanvas.getContext("2d");
    if (!srcCtx) return;
    const srcData = srcCtx.getImageData(
      0,
      0,
      workingCanvas.width,
      workingCanvas.height
    );
    const result = removeBackgroundSmart(srcData, {
      targetRgb: hexToRgb(targetHex),
      tolerance,
      feather,
      mode: bgMode,
    });
    const out = document.createElement("canvas");
    out.width = workingCanvas.width;
    out.height = workingCanvas.height;
    const outCtx = out.getContext("2d");
    if (!outCtx) return;
    outCtx.putImageData(result, 0, 0);
    pushWorkingCanvas(out);
  };

  const handleTrimMargins = () => {
    if (!workingCanvas) return;
    pushWorkingCanvas(trimTransparentMargins(workingCanvas, 8));
  };

  const handleAiCutout = async () => {
    if (!workingCanvas || aiBusy) return;
    setAiBusy(true);
    setModalError(null);
    setAiProgress(
      aiCached
        ? "Removing background with cached AI model…"
        : "Preparing AI model (downloads once, cached permanently)…"
    );
    try {
      const inputBlob = await canvasToBlob(workingCanvas, "image/png");
      const resultBlob = await removeBackgroundWithAi(
        inputBlob,
        ({ key, current, total }) => {
          setAiProgress(formatProgressLabel(key, current, total));
        }
      );
      const img = await loadImageElementFromBlob(resultBlob);
      const out = imageElementToCanvas(img);
      pushWorkingCanvas(out);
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
      const finalCanvas = isCropped
        ? cropCanvas(workingCanvas, cropRect)
        : workingCanvas;

      const hasAlpha = canvasHasTransparency(finalCanvas);
      const mimeType = hasAlpha ? "image/png" : "image/jpeg";
      const ext = hasAlpha ? "png" : "jpg";
      const blob = await canvasToBlob(finalCanvas, mimeType, hasAlpha ? 1 : 0.92);

      const baseName = (assetMeta?.originalFilename || "edited-image").replace(
        /\.[^/.]+$/,
        ""
      );
      const fileName = `${baseName}-edited.${ext}`;

      const uploaded = await client.assets.upload("image", blob, {
        filename: fileName,
        contentType: mimeType,
      });

      onChange([
        set({ _type: "reference", _ref: uploaded._id }, ["asset"]),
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
      {renderDefault(props)}

      {assetMeta?.url && (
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
                    cursor: "pointer",
                  }}
                >
                  <Crop size={14} />
                  <span>Edit / Crop / Remove BG</span>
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

          {quickPreview !== "none" && (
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

      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Image and logo studio editor"
          onClick={() => !saving && !aiBusy && setModalOpen(false)}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 10000,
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
                          Remove BG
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
                        disabled={aiBusy || !workingCanvas}
                        onClick={() => void handleAiCutout()}
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          justifyContent: "center",
                          gap: 6,
                          height: 36,
                          borderRadius: 6,
                          border: "none",
                          background: "#772583",
                          color: "#ffffff",
                          fontSize: 12,
                          fontWeight: 600,
                          cursor: aiBusy ? "wait" : "pointer",
                        }}
                      >
                        {aiBusy ? (
                          <Loader2 size={14} style={{ animation: "spin 1s linear infinite" }} />
                        ) : (
                          <Sparkles size={14} />
                        )}
                        <span>{aiBusy ? "Processing…" : "Run AI Cutout"}</span>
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
                    Reset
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
    </div>
  );
}
