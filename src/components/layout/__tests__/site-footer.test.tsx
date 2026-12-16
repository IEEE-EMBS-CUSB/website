import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { SiteFooter } from "@/components/layout/site-footer";
import { PORTAL_URL } from "@/lib/site";

afterEach(cleanup);

describe("SiteFooter", () => {
  it("renders chapter links, portal link and external IEEE links safely", () => {
    render(<SiteFooter />);
    expect(screen.getByRole("link", { name: "Committees" })).toHaveAttribute("href", "/committees");
    expect(screen.getByRole("link", { name: "Leaderboards" })).toHaveAttribute("href", "/leaderboards");
    expect(screen.getByRole("link", { name: /Member & HR Portal/ })).toHaveAttribute("href", PORTAL_URL);
    const ieee = screen.getByRole("link", { name: "IEEE.org" });
    expect(ieee).toHaveAttribute("href", "https://www.ieee.org");
    expect(ieee).toHaveAttribute("target", "_blank");
    expect(ieee).toHaveAttribute("rel", expect.stringContaining("noreferrer"));
  });

  it("renders the footer logo inverted white without a white pill container", () => {
    render(<SiteFooter />);
    const logo = screen.getByAltText("IEEE Cairo University EMBS");
    expect(logo.className).toContain("brightness-0");
    expect(logo.className).toContain("invert");
    expect(logo.closest(".bg-white")).toBeNull();
  });
});
