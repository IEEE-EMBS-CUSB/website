import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import Home from "@/app/page";

afterEach(cleanup);

describe("Home page", () => {
  it("renders the hero, and every prototype section in order", () => {
    render(<Home />);

    expect(
      screen.getByRole("heading", { level: 1, name: "You make us who we are." })
    ).toBeInTheDocument();
    expect(screen.getByText(/Cairo University's IEEE EMBS chapter/)).toBeInTheDocument();

    const headings = screen
      .getAllByRole("heading", { level: 2 })
      .map((h) => h.textContent);
    expect(headings).toEqual(["Trusted by", "What is EMBS", "What we do"]);
    expect(document.getElementById("join-board")).toBeInTheDocument();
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
