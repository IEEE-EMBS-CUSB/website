import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Home from "@/app/page";
import { HeaderPromoBar } from "@/components/home/header-promo-bar";
import { HeroSection } from "@/components/home/hero-section";
import { PromoSpotlightSection } from "@/components/home/promo-spotlight-section";
import { getHomePageData } from "@/lib/cms/home";

afterEach(cleanup);

describe("Home page", () => {
  it("renders the hero and every landing section in order with default clean copy", async () => {
    render(await Home());

    expect(
      screen.getByRole("heading", { level: 1, name: "You make us who we are." })
    ).toBeInTheDocument();
    expect(
      screen.getByText(/Cairo University's IEEE EMBS chapter/)
    ).toBeInTheDocument();
    expect(screen.queryByText(/Placeholder|Mock|Option \d/i)).not.toBeInTheDocument();

    const headings = screen
      .getAllByRole("heading", { level: 2 })
      .map((h) => h.textContent);
    expect(headings).toEqual(["Trusted by", "What is EMBS", "What we do"]);
    expect(document.getElementById("join-board")).toBeInTheDocument();
  });

  it("supports all three toggleable promo placements when enabled via Sanity config", async () => {
    const home = await getHomePageData();

    render(
      <>
        <HeaderPromoBar
          promo={{
            enabled: true,
            title: "Spring Summit registration is open",
            ctaLabel: "Register now",
            ctaHref: "/events/cubes",
          }}
        />
        <HeroSection
          data={{
            ...home.hero,
            cornerPromo: {
              ...home.hero.cornerPromo!,
              enabled: true,
            },
          }}
        />
        <PromoSpotlightSection
          promo={{
            ...home.belowHeroPromo!,
            enabled: true,
          }}
        />
      </>
    );

    expect(
      document.querySelector('[data-slot="promo-option-header"]')
    ).toBeInTheDocument();
    const heroPromo = document.querySelector('[data-slot="promo-option-hero"]');
    expect(heroPromo).toBeInTheDocument();
    expect(heroPromo?.querySelector("img")).toBeInTheDocument();
    expect(
      document.querySelector('[data-slot="promo-option-section"]')
    ).toBeInTheDocument();
  });

  it("exposes the join and committees calls to action as real links", async () => {
    render(await Home());
    expect(
      screen.getByRole("link", { name: /Join the chapter/i })
    ).toHaveAttribute("href", "/join");
    expect(
      screen.getByRole("link", { name: /Explore committees/i })
    ).toHaveAttribute("href", "/committees");
  });

  it("hangs one polaroid per what-we-do route", async () => {
    render(await Home());
    const whatWeDo = document.getElementById("what-we-do")!;
    for (const label of [
      "Events",
      "Activities",
      "Committees",
      "Our Family",
      "Top Leaders",
    ]) {
      expect(
        within(whatWeDo).getByText(label, { selector: "span" })
      ).toBeInTheDocument();
    }
  });

  it("opens the gallery image viewer when a hero DNA node is clicked instead of navigating away", async () => {
    const user = userEvent.setup();
    render(await Home());

    const heroNodeButton = screen.getAllByRole("button", {
      name: /View photo:/i,
    })[0];
    expect(heroNodeButton).toBeInTheDocument();

    await user.click(heroNodeButton);

    const dialog = screen.getByRole("dialog");
    expect(dialog).toBeInTheDocument();
    expect(within(dialog).getByText("1 / 7")).toBeInTheDocument();

    await user.click(within(dialog).getByRole("button", { name: "Next photo" }));
    expect(within(dialog).getByText("2 / 7")).toBeInTheDocument();

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("marks the scroll runways so the page helix can pause on them", async () => {
    render(await Home());
    expect(document.querySelectorAll("[data-scroll-runway]")).toHaveLength(2);
  });
});
