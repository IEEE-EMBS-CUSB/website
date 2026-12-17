import { afterEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TrackJumpNav } from "@/components/committees/track-jump-nav";
import { HeaderPromoBar } from "@/components/home/header-promo-bar";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  document.documentElement.style.removeProperty("--header-promo-offset");
});

const TRACKS = [
  { id: "technical", label: "Technical" },
  { id: "creative", label: "Creative" },
  { id: "operations", label: "Operations" },
] as const;

describe("TrackJumpNav", () => {
  it("links each track to its section anchor and marks the first track active by default", () => {
    render(<TrackJumpNav tracks={TRACKS} />);

    const nav = screen.getByRole("navigation", { name: "Committee tracks" });
    expect(nav).toBeInTheDocument();

    const techLink = screen.getByRole("link", { name: "Technical" });
    const creativeLink = screen.getByRole("link", { name: "Creative" });
    const opsLink = screen.getByRole("link", { name: "Operations" });

    expect(techLink).toHaveAttribute("href", "#technical");
    expect(creativeLink).toHaveAttribute("href", "#creative");
    expect(opsLink).toHaveAttribute("href", "#operations");

    expect(techLink).toHaveAttribute("aria-current", "location");
    expect(creativeLink).not.toHaveAttribute("aria-current");
  });

  it("updates the active track when a user selects another track", async () => {
    const user = userEvent.setup();
    render(<TrackJumpNav tracks={TRACKS} />);

    const creativeLink = screen.getByRole("link", { name: /Creative/ });
    await user.click(creativeLink);

    expect(creativeLink).toHaveAttribute("aria-current", "location");
    expect(
      screen.getByRole("link", { name: /Technical/ })
    ).not.toHaveAttribute("aria-current");
  });

  it("activates the track whose section has reached the top reading offset", () => {
    vi.spyOn(window, "requestAnimationFrame").mockImplementation((cb) => {
      cb(0);
      return 1;
    });

    render(
      <div>
        <TrackJumpNav tracks={TRACKS} />
        <section id="technical" />
        <section id="creative" />
        <section id="operations" />
      </div>
    );

    const tech = document.getElementById("technical")!;
    const creative = document.getElementById("creative")!;
    const operations = document.getElementById("operations")!;

    vi.spyOn(tech, "getBoundingClientRect").mockReturnValue({
      top: -1200,
    } as DOMRect);
    vi.spyOn(creative, "getBoundingClientRect").mockReturnValue({
      top: -400,
    } as DOMRect);
    vi.spyOn(operations, "getBoundingClientRect").mockReturnValue({
      top: 128,
    } as DOMRect);

    act(() => {
      window.dispatchEvent(new Event("scroll"));
    });

    expect(
      screen.getByRole("link", { name: /Operations/ })
    ).toHaveAttribute("aria-current", "location");
  });

  it("offsets sticky positioning using --header-promo-offset and clears cleanly when the announcement banner is dismissed", async () => {
    const user = userEvent.setup();
    render(
      <div>
        <HeaderPromoBar
          promo={{
            enabled: true,
            scope: "sitewide",
            title: "Member recruitment is open",
            ctaLabel: "Apply now",
            ctaHref: "/join",
          }}
        />
        <TrackJumpNav tracks={TRACKS} />
      </div>
    );

    const stickyContainer = screen
      .getByRole("navigation", { name: "Committee tracks" })
      .closest("div.sticky");
    expect(stickyContainer?.className).toContain(
      "top-[calc(74px+var(--header-promo-offset,0px))]"
    );
    expect(stickyContainer?.className).toContain(
      "desktop:top-[calc(88px+var(--header-promo-offset,0px))]"
    );

    // Dismissing the header promo resets the CSS custom property to 0px
    const dismissButton = screen.getByRole("button", {
      name: /Dismiss announcement/i,
    });
    await user.click(dismissButton);

    expect(
      document.documentElement.style.getPropertyValue("--header-promo-offset")
    ).toBe("0px");
  });
});
