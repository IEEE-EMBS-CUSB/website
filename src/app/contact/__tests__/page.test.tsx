import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import ContactPage from "@/app/contact/page";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("Contact page", () => {
  it("renders a single focused contact point, inquiry form, and social links", async () => {
    render(await ContactPage());

    expect(
      screen.getByRole("heading", { level: 1, name: /Contact/i })
    ).toBeInTheDocument();

    expect(
      screen.getByRole("heading", { level: 2, name: /Send a message/i })
    ).toBeInTheDocument();

    const emailLinks = screen.getAllByRole("link", {
      name: /contact@embs\.ieeecusb\.org/i,
    });
    expect(emailLinks.length).toBeGreaterThanOrEqual(1);
    expect(emailLinks[0]).toHaveAttribute(
      "href",
      "mailto:contact@embs.ieeecusb.org"
    );

    for (const social of ["LinkedIn", "Instagram", "YouTube", "Linktree"]) {
      const link = screen.getByRole("link", { name: new RegExp(social, "i") });
      expect(link).toHaveAttribute("target", "_blank");
      expect(link).toHaveAttribute("rel", expect.stringContaining("noreferrer"));
    }
  });

  it("submits the inquiry form to /api/contact and shows confirmation", async () => {
    const user = userEvent.setup();
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ ok: true, destination: "mock" }), {
        status: 200,
      })
    );

    render(await ContactPage());

    await user.type(screen.getByLabelText(/Full name/i), "Nadia Hassan");
    await user.type(
      screen.getByLabelText(/Email address/i),
      "nadia@medtech.eg"
    );
    await user.type(
      screen.getByLabelText(/Message/i),
      "We would love to sponsor a CUBES workshop booth this spring."
    );
    await user.click(screen.getByRole("button", { name: /Send message/i }));

    expect(await screen.findByText(/Message received/i)).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/contact",
      expect.objectContaining({ method: "POST" })
    );
  });
});
