import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { LeaderboardAudienceSwitcher } from "@/components/data-display/leaderboard-audience-switcher";

describe("LeaderboardAudienceSwitcher", () => {
  afterEach(() => {
    cleanup();
  });

  it("marks Chapter Members active on overview and links to Workshop Attendees", () => {
    render(
      <LeaderboardAudienceSwitcher audience="members" target="overview" />
    );

    const membersLink = screen.getByRole("link", { name: /chapter members/i });
    const attendeesLink = screen.getByRole("link", {
      name: /workshop attendees/i,
    });

    expect(membersLink).toHaveAttribute("href", "/leaderboards");
    expect(membersLink).toHaveAttribute("aria-current", "page");
    expect(attendeesLink).toHaveAttribute(
      "href",
      "/leaderboards?audience=attendees"
    );
    expect(attendeesLink).not.toHaveAttribute("aria-current");
  });

  it("keeps history route when switching audiences on the history page", () => {
    render(
      <LeaderboardAudienceSwitcher audience="attendees" target="history" />
    );

    const membersLink = screen.getByRole("link", { name: /chapter members/i });
    const attendeesLink = screen.getByRole("link", {
      name: /workshop attendees/i,
    });

    expect(membersLink).toHaveAttribute("href", "/leaderboards/history");
    expect(membersLink).not.toHaveAttribute("aria-current");
    expect(attendeesLink).toHaveAttribute(
      "href",
      "/leaderboards/history?audience=attendees"
    );
    expect(attendeesLink).toHaveAttribute("aria-current", "page");
  });
});
