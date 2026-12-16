import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import StubPage, { generateStaticParams } from "@/app/[...slug]/page";
import { NAV_LINKS, FOOTER_CHAPTER_LINKS, STUB_ROUTES } from "@/lib/site";
import { MOMENTS } from "@/lib/moments";
import { POLAROIDS } from "@/lib/polaroids";
import { JOIN_ACTIONS } from "@/lib/site";

afterEach(cleanup);

const IMPLEMENTED_ROUTES = new Set([
  "/",
  "/about",
  "/committees",
  "/events",
  "/events/cubes",
  "/activities",
  "/leaderboards",
  "/contact",
]);
const routable = new Set(generateStaticParams().map((p) => "/" + p.slug.join("/")));

describe("stub routes", () => {
  it("covers every internal link the landing page can emit", () => {
    const hrefs = [
      ...NAV_LINKS.map((l) => l.href),
      ...FOOTER_CHAPTER_LINKS.map((l) => l.href),
      ...MOMENTS.map((m) => m.route),
      ...POLAROIDS.map((p) => p.route),
      ...JOIN_ACTIONS.map((a) => a.href),
    ];
    const missing = hrefs.filter(
      (h) => !IMPLEMENTED_ROUTES.has(h) && !routable.has(h)
    );
    expect(missing).toEqual([]);
  });

  it("only exposes declared routes", () => {
    expect(routable.size).toBe(Object.keys(STUB_ROUTES).length);
  });

  it("renders a titled placeholder with a way home", async () => {
    render(await StubPage({ params: Promise.resolve({ slug: ["join"] }) }));
    expect(
      screen.getByRole("heading", { level: 1, name: "Apply for Season 26/27" })
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Back to home/ })).toHaveAttribute(
      "href",
      "/"
    );
  });

  it("404s on an undeclared path", async () => {
    await expect(StubPage({ params: Promise.resolve({ slug: ["nope"] }) })).rejects.toThrow();
  });
});
