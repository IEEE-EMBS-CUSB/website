import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SiteHeader } from "@/components/layout/site-header";
import { NAV_LINKS, PORTAL_URL } from "@/lib/site";

let mockPathname = "/";

vi.mock("next/navigation", async (importOriginal) => {
  const actual = await importOriginal<typeof import("next/navigation")>();
  return {
    ...actual,
    usePathname: () => mockPathname,
  };
});

beforeEach(() => {
  mockPathname = "/";
});

afterEach(cleanup);

describe("SiteHeader", () => {
  it("links every nav item including Home to its real route and marks Home active on /", () => {
    render(<SiteHeader />);
    const primary = screen.getByRole("navigation", { name: "Primary" });
    for (const link of NAV_LINKS) {
      const anchors = Array.from(primary.querySelectorAll(`a[href="${link.href}"]`));
      expect(anchors.length, link.label).toBeGreaterThan(0);
    }

    const homeLink = screen.getByRole("link", { name: "Home" });
    expect(homeLink).toHaveAttribute("href", "/");
    expect(homeLink).toHaveAttribute("aria-current", "page");
    expect(
      screen.getByRole("link", { name: "About" })
    ).not.toHaveAttribute("aria-current");
  });

  it("opens the member portal in a new tab", () => {
    render(<SiteHeader />);
    const portal = screen.getByRole("link", { name: /Member Portal/ });
    expect(portal).toHaveAttribute("href", PORTAL_URL);
    expect(portal).toHaveAttribute("target", "_blank");
    expect(portal).toHaveAttribute("rel", expect.stringContaining("noreferrer"));
  });

  it("toggles the mobile drawer and closes it on Escape, returning focus", async () => {
    const user = userEvent.setup();
    render(<SiteHeader />);
    const button = screen.getByRole("button", { name: "Open menu" });
    const drawer = document.getElementById("mobile-nav-drawer")!;
    expect(drawer).toBeInTheDocument();
    expect(drawer.hidden).toBe(true);
    expect(button).toHaveAttribute("aria-expanded", "false");

    await user.click(button);
    expect(drawer.hidden).toBe(false);
    expect(screen.getByRole("button", { name: "Close menu" })).toHaveAttribute(
      "aria-expanded",
      "true"
    );

    await user.keyboard("{Escape}");
    expect(drawer.hidden).toBe(true);
    expect(screen.getByRole("button", { name: "Open menu" })).toHaveFocus();
  });

  it("closes the drawer after choosing a link", async () => {
    const user = userEvent.setup();
    render(<SiteHeader />);
    await user.click(screen.getByRole("button", { name: "Open menu" }));
    const drawer = document.getElementById("mobile-nav-drawer")!;
    await user.click(drawer.querySelector('a[href="/events"]')!);
    expect(drawer.hidden).toBe(true);
  });

  it("centers the mobile navigation bar symmetrically inside the viewport", () => {
    render(<SiteHeader />);
    const primary = screen.getByRole("navigation", { name: "Primary" });
    expect(primary.className).toContain("w-full");
    expect(primary.className).toContain("px-3");
  });

  it("hides itself on event detail routes unless forceVisible is true", () => {
    mockPathname = "/events/cubes-2027";
    const { container, rerender } = render(<SiteHeader />);
    expect(container.firstChild).toBeNull();

    rerender(<SiteHeader forceVisible />);
    expect(
      screen.getByRole("navigation", { name: "Primary" })
    ).toBeInTheDocument();

    mockPathname = "/events";
    rerender(<SiteHeader />);
    expect(
      screen.getByRole("navigation", { name: "Primary" })
    ).toBeInTheDocument();
  });
});
