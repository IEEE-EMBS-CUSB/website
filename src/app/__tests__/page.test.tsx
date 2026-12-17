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

  it("opens the gallery image viewer on the exact clicked hero DNA node instead of navigating away", async () => {
    const user = userEvent.setup();
    render(await Home());

    const heroNodeButtons = screen.getAllByRole("button", {
      name: /View photo:/i,
    });
    // Node index 1 uses the strided formula `(1 * 3 + 0) % 7 = 3` (Chapter Family),
    // distinct from `1 % 7 = 1`, verifying the lightbox opens the exact clicked node's photo.
    const sampleNode = heroNodeButtons[1];
    expect(sampleNode).toHaveAttribute(
      "aria-label",
      "View photo: Chapter Family (About)"
    );

    await user.click(sampleNode);

    const dialog = screen.getByRole("dialog", { name: "Chapter Family" });
    expect(dialog).toBeInTheDocument();
    expect(within(dialog).getByText("4 / 7")).toBeInTheDocument();
    expect(within(dialog).getByText("Chapter Family")).toBeInTheDocument();

    await user.click(within(dialog).getByRole("button", { name: "Next photo" }));
    expect(within(dialog).getByText("5 / 7")).toBeInTheDocument();

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("supports navigate and non-clickable hero node click modes from Sanity config", async () => {
    const home = await getHomePageData();

    const { unmount } = render(
      <HeroSection
        data={{
          ...home.hero,
          nodeClickBehavior: "navigate",
        }}
      />
    );
    const navLinks = screen.getAllByRole("link", {
      name: /CUBES Summit \(Events\)/i,
    });
    expect(navLinks[0]).toHaveAttribute("href", "/events/cubes-2026");
    unmount();

    render(
      <HeroSection
        data={{
          ...home.hero,
          nodeClickBehavior: "none",
        }}
      />
    );
    expect(
      screen.queryByRole("button", { name: /View photo:/i })
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: /CUBES Summit \(Events\)/i })
    ).not.toBeInTheDocument();
  });

  it("marks the scroll runways so the page helix can pause on them", async () => {
    render(await Home());
    expect(document.querySelectorAll("[data-scroll-runway]")).toHaveLength(2);
  });

  it("renders photo-only DNA helix moments cleanly without empty caption overlays", async () => {
    const user = userEvent.setup();
    const home = await getHomePageData();

    render(
      <HeroSection
        data={{
          ...home.hero,
          moments: [
            {
              img: "/images/polaroid-events.jpg",
              alt: "IEEE EMBS Cairo University moment 1",
            },
          ],
        }}
      />
    );

    expect(document.querySelector(".node-expand-caption")).toBeNull();

    const firstNode = screen.getAllByRole("button", {
      name: "View photo: IEEE EMBS Cairo University moment 1",
    })[0];
    await user.click(firstNode);

    const dialog = screen.getByRole("dialog", {
      name: "IEEE EMBS Cairo University moment 1",
    });
    expect(dialog).toBeInTheDocument();
    expect(
      within(dialog).queryByText("IEEE EMBS Cairo University moment 1")
    ).not.toBeInTheDocument();
  });

  it("provides working Previous and Next navigation buttons in What we do", async () => {
    const user = userEvent.setup();
    render(await Home());

    const whatWeDo = document.getElementById("what-we-do")!;
    const prevButton = within(whatWeDo).getByRole("button", {
      name: "Previous card",
    });
    const nextButton = within(whatWeDo).getByRole("button", {
      name: "Next card",
    });

    expect(prevButton).toBeDisabled();
    expect(nextButton).toBeEnabled();

    await user.click(nextButton);
    expect(prevButton).toBeEnabled();

    await user.click(prevButton);
    expect(prevButton).toBeDisabled();
  });
});
