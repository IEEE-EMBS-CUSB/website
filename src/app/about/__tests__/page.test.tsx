import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import AboutPage from "@/app/about/page";

afterEach(cleanup);

describe("About page", () => {
  it("renders the chapter hero, mission, and vision without the redundant season chronicle", async () => {
    render(await AboutPage());

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: /Built by Cairo University biomedical engineers/i,
      })
    ).toBeInTheDocument();

    const heroLogo = screen.getByAltText("IEEE EMBS Cairo University");
    expect(heroLogo.className).toContain("brightness-0");
    expect(heroLogo.className).toContain("invert");
    expect(
      document.querySelector('[data-slot="page-banner"]')
    ).toContainElement(heroLogo);

    expect(
      screen.getByRole("heading", { level: 2, name: /Our Mission/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { level: 2, name: /Our Vision/i })
    ).toBeInTheDocument();

    expect(
      screen.queryByRole("heading", { name: /How a season unfolds/i })
    ).not.toBeInTheDocument();
  });

  it("renders the Season 26/27 board grid followed by a bright closing section", async () => {
    render(await AboutPage());

    expect(
      screen.getByRole("heading", { level: 2, name: /Season 26\/27 board/i })
    ).toBeInTheDocument();

    const portraitFrames = document.querySelectorAll(
      '[data-slot="board-portrait"]'
    );
    expect(portraitFrames.length).toBeGreaterThanOrEqual(7);

    for (const director of [
      "Ahmed Anan",
      "Mazen Mohamed Ali",
      "Noureldin Islam",
      "Hend Aboelouon",
      "Mahmoud Zahran",
    ]) {
      expect(screen.getByText(director)).toBeInTheDocument();
    }

    expect(
      screen.getByRole("heading", {
        level: 2,
        name: /Follow us/i,
      })
    ).toBeInTheDocument();

    for (const social of ["LinkedIn", "Instagram", "YouTube", "Linktree"]) {
      const link = screen.getByRole("link", {
        name: new RegExp(`^${social}`, "i"),
      });
      expect(link).toHaveAttribute("target", "_blank");
      expect(link).toHaveAttribute("rel", expect.stringContaining("noreferrer"));
    }
  });
});
