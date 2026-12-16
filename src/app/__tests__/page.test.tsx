import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import Home from "@/app/page";
import { HeroSection } from "@/components/home/hero-section";

afterEach(cleanup);

describe("Home page", () => {
  it("renders the hero, all three preview promo banner options, and every prototype section in order", () => {
    render(<Home />);

    expect(
      screen.getByRole("heading", { level: 1, name: "You make us who we are." })
    ).toBeInTheDocument();

    // All three toggleable promo preview placements render for comparison
    expect(
      document.querySelector('[data-slot="promo-option-header"]')
    ).toBeInTheDocument();
    const heroPromo = document.querySelector('[data-slot="promo-option-hero"]');
    expect(heroPromo).toBeInTheDocument();
    expect(heroPromo?.querySelector("img")).toBeInTheDocument();

    const sectionPromo = document.querySelector(
      '[data-slot="promo-option-section"]'
    );
    expect(sectionPromo).toBeInTheDocument();

    // Option 3 sits between Hero (h1) and Trusted by (#trusted-by)
    const heroHeading = screen.getByRole("heading", {
      level: 1,
      name: "You make us who we are.",
    });
    const trustedBy = document.getElementById("trusted-by");
    expect(
      Boolean(
        heroHeading.compareDocumentPosition(sectionPromo as Node) &
          Node.DOCUMENT_POSITION_FOLLOWING
      )
    ).toBe(true);
    expect(
      Boolean(
        (sectionPromo as Node).compareDocumentPosition(trustedBy as Node) &
          Node.DOCUMENT_POSITION_FOLLOWING
      )
    ).toBe(true);

    const headings = screen
      .getAllByRole("heading", { level: 2 })
      .map((h) => h.textContent);
    expect(headings).toEqual([
      "CUBES Summit 2027 registration is open",
      "Trusted by",
      "What is EMBS",
      "What we do",
    ]);
    expect(document.getElementById("join-board")).toBeInTheDocument();
  });

  it("falls back to the default chapter tagline in the hero when the hero promo is toggled off", () => {
    render(<HeroSection promo={null} />);
    expect(
      screen.getByText(/Cairo University's IEEE EMBS chapter/)
    ).toBeInTheDocument();
  });

  it("exposes the join and committees calls to action as real links", () => {
    render(<Home />);
    expect(screen.getByRole("link", { name: /Apply for Season 26\/27/ })).toHaveAttribute("href", "/join");
    expect(screen.getByRole("link", { name: /Explore 12 Committees/ })).toHaveAttribute("href", "/committees");
  });

  it("hangs one polaroid per what-we-do route", () => {
    render(<Home />);
    for (const label of ["Events", "Activities", "Committees", "Our Family", "Top Leaders"]) {
      expect(screen.getByText(label, { selector: "span" })).toBeInTheDocument();
    }
  });

  it("marks the scroll runways so the page helix can pause on them", () => {
    render(<Home />);
    expect(document.querySelectorAll("[data-scroll-runway]")).toHaveLength(2);
  });
});
