import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import CommitteesPage from "@/app/committees/page";

afterEach(cleanup);

const EXPECTED_TRACKS = [
  {
    id: "technical",
    label: "Technical",
    committees: [
      "AI and Machine Learning",
      "Web Development",
      "Robotics and Automation",
      "Medical Equipment and Planning",
      "R&D",
      "Game Development",
    ],
  },
  {
    id: "creative",
    label: "Creative",
    committees: [
      "Marketing and Content Creation",
      "Graphic Design",
      "Multimedia",
    ],
  },
  {
    id: "operations",
    label: "Operations",
    committees: [
      "Human Resources",
      "Public Relations and Fund Raising",
      "Organizing and Logistics",
    ],
  },
] as const;

describe("Committees page", () => {
  it("renders the page heading and top jump links for all three tracks", async () => {
    render(await CommitteesPage());

    expect(
      screen.getByRole("heading", { level: 1, name: "Committees" })
    ).toBeInTheDocument();

    const trackNav = screen.getByRole("navigation", {
      name: "Committee tracks",
    });

    for (const track of EXPECTED_TRACKS) {
      const link = within(trackNav).getByRole("link", {
        name: track.label,
      });
      expect(link).toHaveAttribute("href", `#${track.id}`);
    }

    expect(screen.queryByText(/\d+\s+committees/i)).not.toBeInTheDocument();
  });

  it("renders all 12 committees grouped under Technical, Creative, and Operations", async () => {
    render(await CommitteesPage());

    const trackHeadings = EXPECTED_TRACKS.map((track) => {
      const section = document.getElementById(track.id);
      expect(section, `section #${track.id}`).toBeInTheDocument();
      return within(section!).getByRole("heading", { level: 2 }).textContent;
    });
    expect(trackHeadings).toEqual(["Technical", "Creative", "Operations"]);

    for (const track of EXPECTED_TRACKS) {
      const section = document.getElementById(track.id)!;

      const committeeHeadings = within(section)
        .getAllByRole("heading", { level: 3 })
        .map((heading) => heading.textContent);
      expect(committeeHeadings).toEqual([...track.committees]);
    }
  });

  it("alternates media placement left and right down each track", async () => {
    render(await CommitteesPage());

    for (const track of EXPECTED_TRACKS) {
      const section = document.getElementById(track.id)!;
      const rows = section.querySelectorAll("article[data-image-position]");
      expect(rows).toHaveLength(track.committees.length);

      rows.forEach((row, index) => {
        const expected = index % 2 === 0 ? "right" : "left";
        expect(row).toHaveAttribute("data-image-position", expected);
        const img = row.querySelector("img");
        expect(img).toBeInTheDocument();
        expect(img?.getAttribute("alt")?.trim().length).toBeGreaterThan(0);
      });
    }
  });

  it("exposes recruitment and portal actions at the end of the page", async () => {
    render(await CommitteesPage());

    expect(
      screen.getByRole("link", { name: /Apply for Season 26\/27/ })
    ).toHaveAttribute("href", "/join");
    expect(
      screen.getByRole("link", { name: /Open Member Portal/ })
    ).toHaveAttribute("target", "_blank");
  });
});
