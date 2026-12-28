import {
  type ChangeEvent,
  type DragEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  ImagePlus,
  Images,
  Loader2,
  Search,
  X,
} from "lucide-react";
import {
  type ArrayOfObjectsInputProps,
  insert,
  setIfMissing,
  useClient,
} from "sanity";
import { StudioPortal } from "../lib/StudioPortal";

const UPLOAD_CONCURRENCY = 4;
const LIBRARY_PAGE_SIZE = 120;
const IMAGE_EXTENSION_RE = /\.(avif|bmp|gif|heic|heif|jpe?g|png|svg|webp)$/i;

type BulkItemMode = "imageAsset" | "helixMoment";

interface UploadStatus {
  total: number;
  completed: number;
  succeeded: number;
  errors: string[];
  done: boolean;
}

interface LibraryAsset {
  _id: string;
  url: string;
  originalFilename?: string | null;
  _createdAt?: string;
  metadata?: {
    dimensions?: {
      width?: number;
      height?: number;
    } | null;
  } | null;
}

function createKey(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID().replace(/-/g, "").slice(0, 12);
  }
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}

function isImageFile(file: File): boolean {
  if (file.type.startsWith("image/")) return true;
  if (!file.type && IMAGE_EXTENSION_RE.test(file.name)) return true;
  return false;
}

function buildArrayItem(mode: BulkItemMode, assetId: string) {
  const assetRef = { _type: "reference" as const, _ref: assetId };

  if (mode === "helixMoment") {
    return {
      _type: "helixMoment",
      _key: createKey(),
      image: {
        _type: "imageAsset",
        asset: assetRef,
      },
    };
  }

  return {
    _type: "imageAsset",
    _key: createKey(),
    asset: assetRef,
  };
}

function extractExistingAssetIds(
  value: unknown,
  mode: BulkItemMode
): Set<string> {
  const ids = new Set<string>();
  if (!Array.isArray(value)) return ids;

  for (const item of value) {
    if (!item || typeof item !== "object") continue;
    const record = item as Record<string, unknown>;
    const imageObj =
      mode === "helixMoment"
        ? (record.image as Record<string, unknown> | undefined)
        : record;
    const asset = imageObj?.asset as Record<string, unknown> | undefined;
    if (typeof asset?._ref === "string") {
      ids.add(asset._ref);
    }
  }
  return ids;
}

interface LibraryPickerModalProps {
  open: boolean;
  existingAssetIds: Set<string>;
  onClose: () => void;
  onConfirm: (assetIds: string[]) => void;
}

function LibraryPickerModal({
  open,
  existingAssetIds,
  onClose,
  onConfirm,
}: LibraryPickerModalProps) {
  const client = useClient({ apiVersion: "2025-01-01" });
  const [assets, setAssets] = useState<LibraryAsset[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const fetchAssets = useCallback(
    async (offset: number, append: boolean) => {
      if (append) {
        setIsLoadingMore(true);
      } else {
        setIsLoading(true);
      }
      setLoadError(null);
      try {
        const end = offset + LIBRARY_PAGE_SIZE;
        const rows = await client.fetch<LibraryAsset[]>(
          `*[_type == "sanity.imageAsset"] | order(_createdAt desc) [$offset...$end] {
            _id,
            url,
            originalFilename,
            _createdAt,
            metadata { dimensions { width, height } }
          }`,
          { offset, end }
        );
        setAssets((prev) => (append ? [...prev, ...rows] : rows));
        setHasMore(rows.length === LIBRARY_PAGE_SIZE);
      } catch (err) {
        setLoadError(
          err instanceof Error ? err.message : "Could not load media library."
        );
      } finally {
        setIsLoading(false);
        setIsLoadingMore(false);
      }
    },
    [client]
  );

  useEffect(() => {
    if (!open) return;
    setSelectedIds([]);
    setSearchQuery("");
    void fetchAssets(0, false);
  }, [open, fetchAssets]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, onClose]);

  const filteredAssets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return assets;
    return assets.filter((asset) => {
      const name = (asset.originalFilename ?? asset._id).toLowerCase();
      return name.includes(q);
    });
  }, [assets, searchQuery]);

  const toggleAsset = (assetId: string) => {
    setSelectedIds((prev) =>
      prev.includes(assetId)
        ? prev.filter((id) => id !== assetId)
        : [...prev, assetId]
    );
  };

  return (
    <StudioPortal open={open}>
      {open ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Select previously uploaded images"
          onClick={onClose}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 100000,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 20,
            background: "rgba(10, 14, 22, 0.68)",
            backdropFilter: "blur(3px)",
          }}
        >
      <div
        onClick={(event) => event.stopPropagation()}
        style={{
          display: "flex",
          flexDirection: "column",
          width: "100%",
          maxWidth: 920,
          maxHeight: "86vh",
          borderRadius: 10,
          overflow: "hidden",
          background: "var(--card-bg-color, #ffffff)",
          color: "var(--card-fg-color, #111827)",
          border: "1px solid var(--card-border-color, #d1d5db)",
          boxShadow: "0 24px 64px rgba(0, 0, 0, 0.35)",
        }}
      >
        {/* Header */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
            padding: "14px 18px",
            borderBottom: "1px solid var(--card-border-color, #e5e7eb)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <Images size={18} style={{ color: "#772583", flexShrink: 0 }} />
            <div>
              <div style={{ fontSize: 15, fontWeight: 700 }}>
                Select from Media Library
              </div>
              <div
                style={{
                  fontSize: 12,
                  color: "var(--card-muted-fg-color, #6b7280)",
                }}
              >
                Click multiple previously uploaded images to add them in order.
              </div>
            </div>
          </div>
          <button
            type="button"
            aria-label="Close media library"
            onClick={onClose}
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

        {/* Search bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            padding: "10px 18px",
            borderBottom: "1px solid var(--card-border-color, #e5e7eb)",
          }}
        >
          <Search
            size={15}
            style={{
              color: "var(--card-muted-fg-color, #6b7280)",
              flexShrink: 0,
            }}
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Filter by filename…"
            style={{
              flex: 1,
              border: "none",
              outline: "none",
              background: "transparent",
              color: "inherit",
              fontSize: 13,
            }}
          />
          <span
            style={{
              fontSize: 12,
              color: "var(--card-muted-fg-color, #6b7280)",
              whiteSpace: "nowrap",
            }}
          >
            {filteredAssets.length} image
            {filteredAssets.length === 1 ? "" : "s"}
          </span>
        </div>

        {/* Asset Grid */}
        <div
          style={{
            flex: 1,
            overflowY: "auto",
            padding: 16,
          }}
        >
          {isLoading ? (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                padding: "48px 16px",
                fontSize: 13,
                color: "var(--card-muted-fg-color, #6b7280)",
              }}
            >
              <Loader2
                size={18}
                style={{ animation: "spin 1s linear infinite" }}
              />
              Loading uploaded images…
            </div>
          ) : loadError ? (
            <div
              role="alert"
              style={{
                padding: 14,
                borderRadius: 8,
                background: "rgba(220, 38, 38, 0.08)",
                color: "#b91c1c",
                fontSize: 13,
              }}
            >
              {loadError}
            </div>
          ) : filteredAssets.length === 0 ? (
            <div
              style={{
                padding: "48px 16px",
                textAlign: "center",
                fontSize: 13,
                color: "var(--card-muted-fg-color, #6b7280)",
              }}
            >
              No matching images found in the media library.
            </div>
          ) : (
            <>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns:
                    "repeat(auto-fill, minmax(136px, 1fr))",
                  gap: 10,
                }}
              >
                {filteredAssets.map((asset) => {
                  const selectedIdx = selectedIds.indexOf(asset._id);
                  const isSelected = selectedIdx !== -1;
                  const alreadyInList = existingAssetIds.has(asset._id);
                  const thumbUrl = `${asset.url}?w=280&h=280&fit=crop&auto=format&q=80`;
                  const label = asset.originalFilename || asset._id;

                  return (
                    <button
                      key={asset._id}
                      type="button"
                      onClick={() => toggleAsset(asset._id)}
                      aria-pressed={isSelected}
                      title={label}
                      style={{
                        position: "relative",
                        display: "flex",
                        flexDirection: "column",
                        padding: 0,
                        borderRadius: 8,
                        overflow: "hidden",
                        border: isSelected
                          ? "2.5px solid #772583"
                          : "1px solid var(--card-border-color, #d1d5db)",
                        background: "var(--card-bg-color, #f9fafb)",
                        color: "inherit",
                        cursor: "pointer",
                        textAlign: "left",
                        boxShadow: isSelected
                          ? "0 0 0 2px rgba(119, 37, 131, 0.25)"
                          : "none",
                      }}
                    >
                      <div
                        style={{
                          position: "relative",
                          width: "100%",
                          aspectRatio: "1 / 1",
                          background: "rgba(128, 128, 128, 0.12)",
                          overflow: "hidden",
                        }}
                      >
                        <img
                          src={thumbUrl}
                          alt={label}
                          loading="lazy"
                          style={{
                            width: "100%",
                            height: "100%",
                            objectFit: "cover",
                            display: "block",
                          }}
                        />

                        {isSelected && (
                          <span
                            style={{
                              position: "absolute",
                              top: 6,
                              right: 6,
                              display: "inline-flex",
                              alignItems: "center",
                              justifyContent: "center",
                              minWidth: 24,
                              height: 24,
                              padding: "0 6px",
                              borderRadius: 999,
                              background: "#772583",
                              color: "#ffffff",
                              fontSize: 11,
                              fontWeight: 700,
                              boxShadow: "0 2px 6px rgba(0,0,0,0.3)",
                            }}
                          >
                            {selectedIdx + 1}
                          </span>
                        )}

                        {alreadyInList && (
                          <span
                            style={{
                              position: "absolute",
                              bottom: 6,
                              left: 6,
                              display: "inline-flex",
                              alignItems: "center",
                              gap: 3,
                              padding: "2px 6px",
                              borderRadius: 4,
                              background: "rgba(15, 23, 42, 0.78)",
                              color: "#ffffff",
                              fontSize: 10,
                              fontWeight: 600,
                            }}
                          >
                            <Check size={10} />
                            In list
                          </span>
                        )}
                      </div>

                      <div
                        style={{
                          padding: "6px 8px",
                          fontSize: 11,
                          lineHeight: 1.3,
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          width: "100%",
                          boxSizing: "border-box",
                        }}
                      >
                        {label}
                      </div>
                    </button>
                  );
                })}
              </div>

              {hasMore && !searchQuery.trim() && (
                <div
                  style={{
                    display: "flex",
                    justifyContent: "center",
                    marginTop: 16,
                  }}
                >
                  <button
                    type="button"
                    disabled={isLoadingMore}
                    onClick={() => void fetchAssets(assets.length, true)}
                    style={{
                      height: 34,
                      padding: "0 16px",
                      borderRadius: 6,
                      border: "1px solid var(--card-border-color, #d1d5db)",
                      background: "transparent",
                      color: "inherit",
                      fontSize: 12,
                      fontWeight: 600,
                      cursor: isLoadingMore ? "wait" : "pointer",
                    }}
                  >
                    {isLoadingMore ? "Loading more…" : "Load more images"}
                  </button>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 10,
            padding: "12px 18px",
            borderTop: "1px solid var(--card-border-color, #e5e7eb)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ fontSize: 13, fontWeight: 600 }}>
              {selectedIds.length} selected
            </span>
            {selectedIds.length > 0 && (
              <button
                type="button"
                onClick={() => setSelectedIds([])}
                style={{
                  border: "none",
                  background: "transparent",
                  color: "var(--card-muted-fg-color, #6b7280)",
                  fontSize: 12,
                  textDecoration: "underline",
                  cursor: "pointer",
                  padding: 0,
                }}
              >
                Clear
              </button>
            )}
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <button
              type="button"
              onClick={onClose}
              style={{
                height: 34,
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
              disabled={selectedIds.length === 0}
              onClick={() => onConfirm(selectedIds)}
              style={{
                height: 34,
                padding: "0 16px",
                borderRadius: 6,
                border: "none",
                background:
                  selectedIds.length === 0 ? "#9ca3af" : "#772583",
                color: "#ffffff",
                fontSize: 12,
                fontWeight: 600,
                cursor:
                  selectedIds.length === 0 ? "not-allowed" : "pointer",
              }}
            >
              Add {selectedIds.length || ""} photo
              {selectedIds.length === 1 ? "" : "s"}
            </button>
          </div>
        </div>
      </div>
    </div>
      ) : null}
    </StudioPortal>
  );
}

interface BulkImageArrayInputProps extends ArrayOfObjectsInputProps {
  mode: BulkItemMode;
  helperText: string;
}

function BulkImageArrayInput({
  mode,
  helperText,
  ...arrayProps
}: BulkImageArrayInputProps) {
  const { onChange, readOnly, renderDefault, value } = arrayProps;
  const client = useClient({ apiVersion: "2025-01-01" });
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dragDepthRef = useRef(0);

  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isLibraryOpen, setIsLibraryOpen] = useState(false);
  const [status, setStatus] = useState<UploadStatus | null>(null);

  const existingAssetIds = useMemo(
    () => extractExistingAssetIds(value, mode),
    [value, mode]
  );

  const handleConfirmLibrary = useCallback(
    (assetIds: string[]) => {
      if (readOnly || assetIds.length === 0) return;
      const newItems = assetIds.map((assetId) => buildArrayItem(mode, assetId));
      onChange([setIfMissing([]), insert(newItems, "after", [-1])]);
      setIsLibraryOpen(false);
      setStatus({
        total: assetIds.length,
        completed: assetIds.length,
        succeeded: assetIds.length,
        errors: [],
        done: true,
      });
    },
    [mode, onChange, readOnly]
  );

  const uploadFiles = useCallback(
    async (rawFiles: FileList | File[]) => {
      if (readOnly || isUploading) return;

      const allFiles = Array.from(rawFiles);
      if (allFiles.length === 0) return;

      const imageFiles = allFiles.filter(isImageFile);
      const skippedCount = allFiles.length - imageFiles.length;
      const initialErrors =
        skippedCount > 0
          ? [
              `Skipped ${skippedCount} non-image file${skippedCount === 1 ? "" : "s"}.`,
            ]
          : [];

      if (imageFiles.length === 0) {
        setStatus({
          total: 0,
          completed: 0,
          succeeded: 0,
          errors: initialErrors,
          done: true,
        });
        return;
      }

      setIsUploading(true);
      setStatus({
        total: imageFiles.length,
        completed: 0,
        succeeded: 0,
        errors: initialErrors,
        done: false,
      });

      const uploadedAssetIds: Array<string | null> = new Array(
        imageFiles.length
      ).fill(null);
      const errors = [...initialErrors];
      let nextIndex = 0;
      let completed = 0;
      let succeeded = 0;

      async function worker() {
        while (nextIndex < imageFiles.length) {
          const currentIndex = nextIndex;
          nextIndex += 1;
          const file = imageFiles[currentIndex];
          try {
            const asset = await client.assets.upload("image", file, {
              filename: file.name,
              contentType: file.type || undefined,
            });
            uploadedAssetIds[currentIndex] = asset._id;
            succeeded += 1;
          } catch (error) {
            const message =
              error instanceof Error ? error.message : "Upload failed";
            errors.push(`${file.name}: ${message}`);
          } finally {
            completed += 1;
            setStatus({
              total: imageFiles.length,
              completed,
              succeeded,
              errors: [...errors],
              done: false,
            });
          }
        }
      }

      const workerCount = Math.min(UPLOAD_CONCURRENCY, imageFiles.length);
      await Promise.all(Array.from({ length: workerCount }, () => worker()));

      const newItems = uploadedAssetIds
        .filter((assetId): assetId is string => Boolean(assetId))
        .map((assetId) => buildArrayItem(mode, assetId));

      if (newItems.length > 0) {
        onChange([setIfMissing([]), insert(newItems, "after", [-1])]);
      }

      setIsUploading(false);
      setStatus({
        total: imageFiles.length,
        completed,
        succeeded,
        errors,
        done: true,
      });
    },
    [client, isUploading, mode, onChange, readOnly]
  );

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files && files.length > 0) {
      void uploadFiles(files);
    }
    event.target.value = "";
  };

  const handleDragEnter = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    if (readOnly || isUploading) return;
    dragDepthRef.current += 1;
    setIsDragging(true);
  };

  const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    if (readOnly || isUploading) return;
    event.dataTransfer.dropEffect = "copy";
  };

  const handleDragLeave = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    dragDepthRef.current = Math.max(0, dragDepthRef.current - 1);
    if (dragDepthRef.current === 0) {
      setIsDragging(false);
    }
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    dragDepthRef.current = 0;
    setIsDragging(false);
    if (readOnly || isUploading) return;
    const files = event.dataTransfer.files;
    if (files && files.length > 0) {
      void uploadFiles(files);
    }
  };

  const progressPct =
    status && status.total > 0
      ? Math.round((status.completed / status.total) * 100)
      : 0;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      {!readOnly && (
        <div
          onDragEnter={handleDragEnter}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          style={{
            display: "flex",
            flexDirection: "column",
            gap: 10,
            padding: "14px 16px",
            borderRadius: 8,
            border: isDragging
              ? "2px dashed #772583"
              : "1.5px dashed var(--card-border-color, #c4cdd5)",
            background: isDragging
              ? "rgba(119, 37, 131, 0.08)"
              : "var(--card-bg-color, transparent)",
            transition: "border-color 140ms ease, background-color 140ms ease",
          }}
        >
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 12,
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span
                aria-hidden="true"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: 34,
                  height: 34,
                  borderRadius: 8,
                  background: "rgba(119, 37, 131, 0.12)",
                  color: "#772583",
                  flexShrink: 0,
                }}
              >
                {isUploading ? (
                  <Loader2
                    size={18}
                    style={{ animation: "spin 1s linear infinite" }}
                  />
                ) : (
                  <ImagePlus size={18} />
                )}
              </span>

              <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                <span style={{ fontSize: 13, fontWeight: 600 }}>
                  {isUploading && status
                    ? `Uploading ${status.completed} of ${status.total} photo${status.total === 1 ? "" : "s"}…`
                    : isDragging
                      ? "Drop photos here to upload"
                      : "Bulk add photos"}
                </span>
                <span
                  style={{
                    fontSize: 12,
                    color: "var(--card-muted-fg-color, #6b7280)",
                  }}
                >
                  {helperText}
                </span>
              </div>
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              <button
                type="button"
                disabled={isUploading}
                onClick={() => setIsLibraryOpen(true)}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  height: 34,
                  padding: "0 13px",
                  borderRadius: 6,
                  border: "1px solid var(--card-border-color, #c4cdd5)",
                  background: "var(--card-bg-color, transparent)",
                  color: "inherit",
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: isUploading ? "wait" : "pointer",
                  flexShrink: 0,
                }}
              >
                <Images size={14} />
                Select from library
              </button>

              <button
                type="button"
                disabled={isUploading}
                onClick={() => fileInputRef.current?.click()}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  height: 34,
                  padding: "0 14px",
                  borderRadius: 6,
                  border: "none",
                  background: isUploading ? "#9ca3af" : "#772583",
                  color: "#ffffff",
                  fontSize: 12,
                  fontWeight: 600,
                  cursor: isUploading ? "wait" : "pointer",
                  flexShrink: 0,
                }}
              >
                {isUploading ? "Uploading…" : "Choose multiple photos"}
              </button>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              disabled={isUploading}
              onChange={handleFileChange}
              style={{ display: "none" }}
            />
          </div>

          {isUploading && status && status.total > 0 && (
            <div
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={status.total}
              aria-valuenow={status.completed}
              style={{
                width: "100%",
                height: 6,
                borderRadius: 999,
                overflow: "hidden",
                background: "var(--card-border-color, #e5e7eb)",
              }}
            >
              <div
                style={{
                  width: `${progressPct}%`,
                  height: "100%",
                  background: "#772583",
                  transition: "width 160ms ease",
                }}
              />
            </div>
          )}

          {status?.done && status.succeeded > 0 && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 6,
                fontSize: 12,
                color: "#15803d",
              }}
            >
              <CheckCircle2 size={14} style={{ flexShrink: 0 }} />
              <span>
                Added {status.succeeded} photo
                {status.succeeded === 1 ? "" : "s"}. You can reorder them or
                publish right away.
              </span>
            </div>
          )}

          {status && status.errors.length > 0 && (
            <div
              role="alert"
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 4,
                padding: "8px 10px",
                borderRadius: 6,
                background: "rgba(220, 38, 38, 0.08)",
                border: "1px solid rgba(220, 38, 38, 0.25)",
                fontSize: 12,
                color: "#b91c1c",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <AlertCircle size={14} style={{ flexShrink: 0 }} />
                <strong>Some files could not be uploaded:</strong>
              </div>
              <ul style={{ margin: 0, paddingLeft: 18 }}>
                {status.errors.slice(0, 5).map((err) => (
                  <li key={err}>{err}</li>
                ))}
                {status.errors.length > 5 && (
                  <li>…and {status.errors.length - 5} more.</li>
                )}
              </ul>
            </div>
          )}
        </div>
      )}

      <LibraryPickerModal
        open={isLibraryOpen}
        existingAssetIds={existingAssetIds}
        onClose={() => setIsLibraryOpen(false)}
        onConfirm={handleConfirmLibrary}
      />

      {renderDefault(arrayProps)}
    </div>
  );
}

export function BulkGalleryImageArrayInput(props: ArrayOfObjectsInputProps) {
  return (
    <BulkImageArrayInput
      {...props}
      mode="imageAsset"
      helperText="Drag & drop event photos, upload multiple files, or pick previously uploaded images from the library."
    />
  );
}

export function BulkHelixImageArrayInput(props: ArrayOfObjectsInputProps) {
  return (
    <BulkImageArrayInput
      {...props}
      mode="helixMoment"
      helperText="Drag & drop photos into the DNA helix, upload multiple files, or pick previously uploaded images from the library."
    />
  );
}
