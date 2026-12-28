import {
  type CSSProperties,
  type ReactNode,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";

interface StudioPortalProps {
  open: boolean;
  children: ReactNode;
}

const THEME_CSS_VARS = [
  "--card-bg-color",
  "--card-fg-color",
  "--card-border-color",
  "--card-muted-fg-color",
] as const;

export function StudioPortal({ open, children }: StudioPortalProps) {
  const anchorRef = useRef<HTMLSpanElement>(null);
  const [themeStyle, setThemeStyle] = useState<CSSProperties | undefined>(
    undefined
  );

  useLayoutEffect(() => {
    if (!open || typeof document === "undefined") return;
    const sourceEl = anchorRef.current?.parentElement ?? document.documentElement;
    const computed = window.getComputedStyle(sourceEl);
    const nextStyle: CSSProperties & Record<string, string> = {};

    for (const varName of THEME_CSS_VARS) {
      const value = computed.getPropertyValue(varName).trim();
      if (value) nextStyle[varName] = value;
    }

    if (computed.fontFamily) nextStyle.fontFamily = computed.fontFamily;
    if (computed.colorScheme) nextStyle.colorScheme = computed.colorScheme;

    setThemeStyle(nextStyle);
  }, [open]);

  return (
    <>
      <span ref={anchorRef} style={{ display: "none" }} />
      {open && typeof document !== "undefined"
        ? createPortal(<div style={themeStyle}>{children}</div>, document.body)
        : null}
    </>
  );
}
