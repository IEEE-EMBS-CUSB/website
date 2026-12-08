import { afterEach, describe, expect, it } from "vitest";
import { act, cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { EmbsAccordion } from "@/components/home/embs-accordion";

afterEach(cleanup);

const expanded = () =>
  screen.getAllByRole("button").filter((b) => b.getAttribute("aria-expanded") === "true");

describe("EmbsAccordion", () => {
  it("starts with Society open and exactly one panel expanded", () => {
    render(<EmbsAccordion />);
    expect(screen.getAllByRole("button")).toHaveLength(4);
    expect(expanded()).toHaveLength(1);
    expect(expanded()[0]).toHaveTextContent("Society");
  });

  it("activates a panel on hover, click and keyboard", async () => {
    const user = userEvent.setup();
    render(<EmbsAccordion />);
    const [eng, med, bio] = screen.getAllByRole("button");
    await user.hover(eng);
    expect(expanded()).toEqual([eng]);
    await user.click(med);
    expect(expanded()).toEqual([med]);
    act(() => bio.focus());
    expect(expanded()).toEqual([bio]);
    act(() => eng.focus());
    await user.keyboard("{Enter}");
    expect(expanded()).toEqual([eng]);
  });

  it("keeps the full word readable for assistive tech", () => {
    render(<EmbsAccordion />);
    expect(screen.getByRole("heading", { name: "Engineering" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Biology" })).toBeInTheDocument();
  });
});
