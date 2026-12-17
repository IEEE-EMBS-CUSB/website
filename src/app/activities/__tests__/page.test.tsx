import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import ActivitiesPage from "@/app/activities/page";

afterEach(cleanup);

describe("Activities page", () => {
  it("showcases timeless chapter activities without season labels, category tabs, or per-card buttons", async () => {
    render(await ActivitiesPage());

    expect(
      screen.getByRole("heading", { level: 1, name: "Activities" })
    ).toBeInTheDocument();

    for (const title of [
      "Workshops",
      "Competitions",
      "Hackathons",
      "Projects",
      "Hospital Visits",
      "Internal Member Meetings",
    ]) {
      expect(
        screen.getByRole("heading", { level: 3, name: title })
      ).toBeInTheDocument();
    }

    // No category filter tabs or prosthetic stepper section
    expect(screen.queryByRole("tablist")).not.toBeInTheDocument();
    expect(
      screen.queryByRole("heading", {
        name: /From raw muscle signals to a moving prosthetic hand/i,
      })
    ).not.toBeInTheDocument();

    // Activity cards showcase activities cleanly with no interactive buttons/links inside them
    const articles = document.querySelectorAll("article");
    expect(articles.length).toBeGreaterThanOrEqual(4);
    for (const article of articles) {
      expect(article.querySelector("a")).toBeNull();
      expect(article.querySelector("button")).toBeNull();
      expect(article.textContent).not.toMatch(/Season \d{2}\/\d{2}/i);
    }
  });
});
