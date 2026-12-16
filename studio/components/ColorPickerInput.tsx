import type { CSSProperties } from "react";
import { set, type StringInputProps, unset } from "sanity";

const HEX_PATTERN = /^#[0-9a-fA-F]{6}$/;

const BRAND_SWATCHES: readonly { label: string; hex: string }[] = [
  { label: "IEEE Deep Navy", hex: "#001630" },
  { label: "EMBS Purple", hex: "#4a1454" },
  { label: "EMBS Bright Purple", hex: "#772583" },
  { label: "IEEE Blue", hex: "#003a63" },
  { label: "Biomedical Teal", hex: "#004b52" },
  { label: "Brand Gold", hex: "#ffc627" },
  { label: "Charcoal", hex: "#111827" },
];

export function ColorPickerInput(props: StringInputProps) {
  const { value, onChange, readOnly, elementProps } = props;
  const normalized =
    typeof value === "string" && HEX_PATTERN.test(value.trim())
      ? value.trim().toLowerCase()
      : "#001630";

  const handleTextChange = (next: string) => {
    const trimmed = next.trim();
    if (!trimmed) {
      onChange(unset());
      return;
    }
    onChange(set(trimmed));
  };

  const swatchRowStyle: CSSProperties = {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 8,
    marginTop: 8,
  };

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <label
          style={{
            display: "inline-flex",
            alignItems: "center",
            justifyContent: "center",
            width: 40,
            height: 36,
            borderRadius: 6,
            border: "1px solid var(--card-border-color, #d0d7de)",
            overflow: "hidden",
            cursor: readOnly ? "not-allowed" : "pointer",
            flexShrink: 0,
            background: normalized,
          }}
          title="Pick a color"
        >
          <input
            type="color"
            aria-label="Color picker"
            value={normalized}
            disabled={readOnly}
            onChange={(event) => onChange(set(event.target.value))}
            style={{
              width: 56,
              height: 56,
              padding: 0,
              border: "none",
              background: "transparent",
              cursor: readOnly ? "not-allowed" : "pointer",
            }}
          />
        </label>

        <input
          {...elementProps}
          type="text"
          value={value ?? ""}
          placeholder="#001630"
          disabled={readOnly}
          onChange={(event) => handleTextChange(event.target.value)}
          style={{
            flex: 1,
            height: 36,
            padding: "0 10px",
            borderRadius: 6,
            border: "1px solid var(--card-border-color, #d0d7de)",
            background: "var(--card-bg-color, transparent)",
            color: "inherit",
            fontFamily: "monospace",
            fontSize: 13,
          }}
        />

        {value && !readOnly && (
          <button
            type="button"
            onClick={() => onChange(unset())}
            style={{
              height: 36,
              padding: "0 12px",
              borderRadius: 6,
              border: "1px solid var(--card-border-color, #d0d7de)",
              background: "transparent",
              color: "inherit",
              fontSize: 12,
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Reset
          </button>
        )}
      </div>

      <div style={swatchRowStyle} aria-label="Brand color presets">
        {BRAND_SWATCHES.map((swatch) => {
          const isSelected = value?.toLowerCase() === swatch.hex;
          return (
            <button
              key={swatch.hex}
              type="button"
              disabled={readOnly}
              title={`${swatch.label} (${swatch.hex})`}
              onClick={() => onChange(set(swatch.hex))}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                padding: "4px 8px",
                borderRadius: 999,
                border: isSelected
                  ? "2px solid #772583"
                  : "1px solid var(--card-border-color, #d0d7de)",
                background: "var(--card-bg-color, transparent)",
                color: "inherit",
                fontSize: 11,
                fontWeight: isSelected ? 700 : 500,
                cursor: readOnly ? "not-allowed" : "pointer",
              }}
            >
              <span
                aria-hidden="true"
                style={{
                  width: 12,
                  height: 12,
                  borderRadius: "50%",
                  background: swatch.hex,
                  border: "1px solid rgba(0,0,0,0.2)",
                  flexShrink: 0,
                }}
              />
              <span>{swatch.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
