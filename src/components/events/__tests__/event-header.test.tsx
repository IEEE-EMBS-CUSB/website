import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { EventHeader } from "@/components/events/event-header";

afterEach(cleanup);

const EMBS_LOGO = {
  src: "/ieee-embs-logo.png",
  alt: "IEEE EMBS Cairo University",
  width: 102,
  height: 40,
};

const EXTRA_LOGOS = [
  {
    id: "cubes",
    name: "CUBES",
    src: "/images/cubes-logo.png",
    alt: "CUBES",
    width: 140,
    height: 56,
    href: "#top",
  },
  {
    id: "sbme",
    name: "SBME Department",
    src: "/images/sbme-logo-2.png",
    alt: "SBME Department",
    width: 140,
    height: 82,
    href: "https://eng.cu.edu.eg",
  },
];

const NAV_ITEMS = [
  { id: "overview", label: "Overview" },
  { id: "agenda", label: "Agenda" },
  { id: "sponsors", label: "Sponsors" },
];

describe("EventHeader", () => {
  it("renders IEEE EMBS logo linking to / alongside extra logos separated by dividers", () => {
    render(
      <EventHeader
        eventTitle="CUBES 2027"
        embsLogo={EMBS_LOGO}
        siteTitle="IEEE EMBS CUSB"
        extraLogos={EXTRA_LOGOS}
        navItems={NAV_ITEMS}
        accentColor="#ffc627"
      />
    );

    const logoStrip = document.querySelector('[data-slot="event-header-logos"]');
    expect(logoStrip).toBeInTheDocument();

    const homeLink = screen.getByRole("link", { name: "IEEE EMBS CUSB Home" });
    expect(homeLink).toHaveAttribute("href", "/");
    expect(logoStrip).toContainElement(homeLink);

    const cubesLink = screen.getByRole("link", { name: "CUBES" });
    expect(cubesLink).toHaveAttribute("href", "#top");

    const sbmeLink = screen.getByRole("link", { name: "SBME Department" });
    expect(sbmeLink).toHaveAttribute("href", "https://eng.cu.edu.eg");
    expect(sbmeLink).toHaveAttribute("target", "_blank");
    expect(sbmeLink).toHaveAttribute("rel", expect.stringContaining("noreferrer"));
  });

  it("hides the IEEE EMBS logo when embsLogo is null so custom logos replace it", () => {
    render(
      <EventHeader
        eventTitle="CUBES 2027"
        embsLogo={null}
        siteTitle="IEEE EMBS CUSB"
        extraLogos={EXTRA_LOGOS}
        navItems={NAV_ITEMS}
        accentColor="#ffc627"
      />
    );

    expect(
      screen.queryByRole("link", { name: "IEEE EMBS CUSB Home" })
    ).not.toBeInTheDocument();
    expect(screen.getByRole("link", { name: "CUBES" })).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: "SBME Department" })
    ).toBeInTheDocument();
  });

  it("falls back to an event title #top link when both embsLogo and extraLogos are empty", () => {
    render(
      <EventHeader
        eventTitle="SMARTX"
        embsLogo={null}
        siteTitle="IEEE EMBS CUSB"
        extraLogos={[]}
        navItems={NAV_ITEMS}
        accentColor="#009ca6"
      />
    );

    const titleLink = screen.getByRole("link", { name: "SMARTX" });
    expect(titleLink).toHaveAttribute("href", "#top");
  });

  it("renders section anchor links and marks the clicked link active", async () => {
    const user = userEvent.setup();
    render(
      <EventHeader
        eventTitle="CUBES 2027"
        embsLogo={EMBS_LOGO}
        siteTitle="IEEE EMBS CUSB"
        extraLogos={[]}
        navItems={NAV_ITEMS}
        accentColor="#ffc627"
      />
    );

    const nav = screen.getByRole("navigation", {
      name: "CUBES 2027 navigation",
    });
    const agendaLink = nav.querySelector('a[href="#agenda"]')!;
    expect(agendaLink).toBeInTheDocument();
    await user.click(agendaLink);
    expect(agendaLink).toHaveAttribute("aria-current", "location");
  });

  it("shows Register CTA when registerUrl is provided and falls back to All events when absent", () => {
    const { rerender } = render(
      <EventHeader
        eventTitle="CUBES 2027"
        embsLogo={EMBS_LOGO}
        siteTitle="IEEE EMBS CUSB"
        extraLogos={[]}
        navItems={NAV_ITEMS}
        accentColor="#ffc627"
        registerUrl="https://portal.embs.ieeecusb.org/e/cubes-2027/register"
      />
    );

    const register = screen.getByRole("link", { name: /Register/i });
    expect(register).toHaveAttribute(
      "href",
      "https://portal.embs.ieeecusb.org/e/cubes-2027/register"
    );
    expect(register).toHaveAttribute("target", "_blank");
    expect(register).toHaveAttribute("rel", expect.stringContaining("noreferrer"));
    expect(
      screen.queryByRole("link", { name: /All events/i })
    ).not.toBeInTheDocument();

    rerender(
      <EventHeader
        eventTitle="CUBES 2027"
        embsLogo={EMBS_LOGO}
        siteTitle="IEEE EMBS CUSB"
        extraLogos={[]}
        navItems={NAV_ITEMS}
        accentColor="#ffc627"
        registerUrl={null}
      />
    );

    expect(
      screen.queryByRole("link", { name: /Register/i })
    ).not.toBeInTheDocument();
    const allEventsLinks = screen.getAllByRole("link", { name: /All events/i });
    expect(allEventsLinks.length).toBeGreaterThanOrEqual(1);
    expect(allEventsLinks[0]).toHaveAttribute("href", "/events");
  });

  it("toggles the mobile menu drawer, closes on Escape returning focus, and closes on link click", async () => {
    const user = userEvent.setup();
    render(
      <EventHeader
        eventTitle="CUBES 2027"
        embsLogo={EMBS_LOGO}
        siteTitle="IEEE EMBS CUSB"
        extraLogos={[]}
        navItems={NAV_ITEMS}
        accentColor="#ffc627"
      />
    );

    const toggle = screen.getByRole("button", { name: "Open event menu" });
    const drawer = document.getElementById("event-mobile-nav-drawer")!;
    expect(drawer).toBeInTheDocument();
    expect(drawer.hidden).toBe(true);

    await user.click(toggle);
    expect(drawer.hidden).toBe(false);
    expect(
      screen.getByRole("button", { name: "Close event menu" })
    ).toHaveAttribute("aria-expanded", "true");

    await user.keyboard("{Escape}");
    expect(drawer.hidden).toBe(true);
    expect(screen.getByRole("button", { name: "Open event menu" })).toHaveFocus();

    await user.click(screen.getByRole("button", { name: "Open event menu" }));
    await user.click(drawer.querySelector('a[href="#agenda"]')!);
    expect(drawer.hidden).toBe(true);
  });

  it("omits the mobile menu button and drawer when navItems is empty", () => {
    render(
      <EventHeader
        eventTitle="CUBES 2027"
        embsLogo={EMBS_LOGO}
        siteTitle="IEEE EMBS CUSB"
        extraLogos={[]}
        navItems={[]}
        accentColor="#ffc627"
      />
    );

    expect(
      screen.queryByRole("button", { name: /event menu/i })
    ).not.toBeInTheDocument();
    expect(document.getElementById("event-mobile-nav-drawer")).toBeNull();
  });

  it("uses a symmetric 3-column desktop grid to truly center nav links even without a Register button", () => {
    render(
      <EventHeader
        eventTitle="SMARTX"
        embsLogo={EMBS_LOGO}
        siteTitle="IEEE EMBS CUSB"
        extraLogos={[]}
        navItems={NAV_ITEMS}
        accentColor="#009ca6"
      />
    );

    const nav = screen.getByRole("navigation", {
      name: "SMARTX navigation",
    });
    expect(nav.className).toContain(
      "desktop:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)]"
    );

    const list = nav.querySelector("ul");
    expect(list?.className).toContain("desktop:justify-self-center");
  });
});
