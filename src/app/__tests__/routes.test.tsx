import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import JoinPage from "@/app/join/page";
import { getHomePageData } from "@/lib/cms/home";
import { getSiteSettings } from "@/lib/cms/site-settings";

afterEach(cleanup);

const IMPLEMENTED_ROUTES = new Set([
  "/",
  "/about",
  "/committees",
  "/events",
  "/events/cubes-2026",
  "/events/cubes-2027",
  "/activities",
  "/leaderboards",
  "/contact",
  "/join",
]);

describe("site routes and recruitment page", () => {
  it("resolves every internal navigation and landing-page link to an implemented route", async () => {
    const [settings, home] = await Promise.all([
      getSiteSettings(),
      getHomePageData(),
    ]);

    const hrefs = [
      ...settings.navLinks.map((l) => l.href),
      ...settings.footerChapterLinks.map((l) => l.href),
      ...home.hero.moments.map((m) => m.route ?? ""),
      ...home.whatWeDo.cards.map((p) => p.route),
      ...home.blackboard.actions.map((a) => a.href),
    ].filter((href) => href.startsWith("/"));

    const missing = hrefs.filter((href) => !IMPLEMENTED_ROUTES.has(href));
    expect(missing).toEqual([]);
  });

  it("renders the closed recruitment state cleanly on /join when recruitment is not open", async () => {
    render(await JoinPage());

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: /Recruitment is currently closed/i,
      })
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Back to home/i })).toHaveAttribute(
      "href",
      "/"
    );
    expect(
      screen.getByRole("link", { name: /Explore committees/i })
    ).toHaveAttribute("href", "/committees");
  });
});
