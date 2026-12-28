import { describe, expect, it } from "vitest";
import {
  isPosterDimensions,
  resolveEventHeroLayout,
} from "@/lib/event-media";

describe("event-media helpers", () => {
  it("classifies 4:5, 3:4, and 1:1 Instagram dimensions as poster and wide photos as non-poster", () => {
    expect(isPosterDimensions(819, 1024)).toBe(true);
    expect(isPosterDimensions(1080, 1350)).toBe(true);
    expect(isPosterDimensions(1080, 1080)).toBe(true);
    expect(isPosterDimensions(1080, 1440)).toBe(true);

    expect(isPosterDimensions(1920, 1080)).toBe(false);
    expect(isPosterDimensions(1600, 1066)).toBe(false);
    expect(isPosterDimensions(1200, 400)).toBe(false);
    expect(isPosterDimensions(undefined, undefined)).toBe(false);
    expect(isPosterDimensions(0, 1024)).toBe(false);
    expect(isPosterDimensions(819, 0)).toBe(false);
  });

  it("resolves event hero layout respecting explicit overrides and auto dimension detection", () => {
    expect(
      resolveEventHeroLayout({ layout: "auto", width: 819, height: 1024 })
    ).toBe("poster");
    expect(
      resolveEventHeroLayout({ layout: undefined, width: 1920, height: 1080 })
    ).toBe("full-bleed");
    expect(
      resolveEventHeroLayout({ layout: "poster", width: 1920, height: 1080 })
    ).toBe("poster");
    expect(
      resolveEventHeroLayout({ layout: "full-bleed", width: 819, height: 1024 })
    ).toBe("full-bleed");
    expect(
      resolveEventHeroLayout({ layout: "auto", width: undefined, height: undefined })
    ).toBe("full-bleed");
  });
});
