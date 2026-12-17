import {
  type ChangeEvent,
  type DragEvent,
  useCallback,
  useRef,
  useState,
} from "react";
import { AlertCircle, CheckCircle2, ImagePlus, Loader2 } from "lucide-react";
import {
  type ArrayOfObjectsInputProps,
  insert,
  setIfMissing,
  useClient,
} from "sanity";

const UPLOAD_CONCURRENCY = 4;
const IMAGE_EXTENSION_RE = /\.(avif|bmp|gif|heic|heif|jpe?g|png|svg|webp)$/i;

type BulkItemMode = "imageAsset" | "helixMoment";

interface UploadStatus {
  total: number;
  completed: number;
  succeeded: number;
  errors: string[];
  done: boolean;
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

interface BulkImageArrayInputProps extends ArrayOfObjectsInputProps {
  mode: BulkItemMode;
  helperText: string;
}

function BulkImageArrayInput({
  mode,
  helperText,
  ...arrayProps
}: BulkImageArrayInputProps) {
  const { onChange, readOnly, renderDefault } = arrayProps;
  const client = useClient({ apiVersion: "2025-01-01" });
  const fileInputRef = useRef<HTMLInputElement>(null);
  const dragDepthRef = useRef(0);

  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [status, setStatus] = useState<UploadStatus | null>(null);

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
                      : "Bulk upload photos"}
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

      {renderDefault(arrayProps)}
    </div>
  );
}

export function BulkGalleryImageArrayInput(props: ArrayOfObjectsInputProps) {
  return (
    <BulkImageArrayInput
      {...props}
      mode="imageAsset"
      helperText="Drag & drop a folder of event photos here, or select multiple files at once. Captions and alt text are optional."
    />
  );
}

export function BulkHelixImageArrayInput(props: ArrayOfObjectsInputProps) {
  return (
    <BulkImageArrayInput
      {...props}
      mode="helixMoment"
      helperText="Drag & drop photos straight into the DNA helix, or select multiple files at once. Hover titles and tags are optional."
    />
  );
}
