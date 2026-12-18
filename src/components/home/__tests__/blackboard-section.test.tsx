import { afterEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { BlackboardSection } from "@/components/home/blackboard-section";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe("BlackboardSection mobile wipe button", () => {
  it("plays the full wipe animation from a single button tap on mobile without waiting for scroll", async () => {
    const user = userEvent.setup();
    Object.defineProperty(window, "innerWidth", {
      configurable: true,
      writable: true,
      value: 390,
    });

    const rafCallbacks: FrameRequestCallback[] = [];
    vi.spyOn(window, "requestAnimationFrame").mockImplementation((cb) => {
      rafCallbacks.push(cb);
      return rafCallbacks.length;
    });
    vi.spyOn(performance, "now").mockReturnValue(1000);

    render(<BlackboardSection />);

    const wipeButton = screen.getByRole("button", { name: /Wipe the board/i });
    expect(wipeButton).toBeInTheDocument();

    await user.click(wipeButton);

    // No "Wiping..." text while wiping
    expect(screen.queryByText(/Wiping/i)).not.toBeInTheDocument();

    // Advance animation past full wipe duration (1350ms)
    act(() => {
      const cb = rafCallbacks.shift();
      cb?.(2500);
    });

    // Once wiped, the wipe button is replaced by the 2 CTA links under the board
    expect(
      screen.queryByRole("button", { name: /Wipe the board/i })
    ).not.toBeInTheDocument();
    const mobileActionsSlot = document.querySelector(
      '[data-slot="mobile-board-actions"]'
    );
    expect(mobileActionsSlot?.querySelectorAll("a")).toHaveLength(2);
  });
});
