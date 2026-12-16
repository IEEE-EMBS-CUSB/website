import { afterEach, describe, expect, it, vi } from "vitest";
import {
  fetchPublicCommitteeLeaderboard,
  fetchPublicLeaderboardHistory,
  fetchPublicLeaderboards,
  isValidMonthKey,
} from "@/lib/leaderboards-api";
import { PORTAL_URL } from "@/lib/site";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("leaderboards-api", () => {
  it("validates YYYY-MM month keys strictly", () => {
    expect(isValidMonthKey("2026-11")).toBe(true);
    expect(isValidMonthKey("2026-01")).toBe(true);
    expect(isValidMonthKey("2026-12")).toBe(true);
    expect(isValidMonthKey("2026-00")).toBe(false);
    expect(isValidMonthKey("2026-13")).toBe(false);
    expect(isValidMonthKey("invalid")).toBe(false);
  });

  it("fetches and maps public committee leaders from the portal endpoint", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(
        JSON.stringify({
          seasonLabel: "2026/2027",
          month: "2026-11",
          monthLabel: "November 2026",
          publishedAt: "2026-12-05",
          publishedMonths: [
            {
              month: "2026-11",
              monthLabel: "November 2026",
              publishedAt: "2026-12-05",
            },
          ],
          leaders: [
            {
              committee: {
                slug: "ai-and-machine-learning",
                name: "AI and Machine Learning",
                shortName: "AI & ML",
                track: "technical",
                trackSlug: "technical",
                trackName: "Technical",
                trackSortOrder: 1,
                description: "Applied ML workshops.",
              },
              month: "2026-11",
              monthLabel: "November 2026",
              leader: { memberName: "Yasmin Elsoud", monthlyScore: 26 },
              leaders: [{ memberName: "Yasmin Elsoud", monthlyScore: 26 }],
            },
          ],
          committees: [
            {
              slug: "ai-and-machine-learning",
              name: "AI and Machine Learning",
              shortName: "AI & ML",
              track: "technical",
              trackSlug: "technical",
              trackName: "Technical",
              trackSortOrder: 1,
              description: "Applied ML workshops.",
            },
          ],
        }),
        { status: 200 }
      )
    );

    const result = await fetchPublicLeaderboards("2026-11");

    expect(fetchMock).toHaveBeenCalledWith(
      `${PORTAL_URL}/api/public/leaderboards?month=2026-11`,
      expect.objectContaining({ next: { revalidate: 60 } })
    );
    expect(result.month).toBe("2026-11");
    expect(result.committees[0].id).toBe("ai-and-machine-learning");
    expect(result.leaders[0].leader).toEqual({
      memberName: "Yasmin Elsoud",
      role: "",
      monthlyScore: 26,
    });
  });

  it("returns null leaderboard on 404 committee standings", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ error: "Not found" }), { status: 404 })
    );

    const result = await fetchPublicCommitteeLeaderboard("unknown-slug");
    expect(result).toBeNull();
  });

  it("throws when the portal API responds with a server error", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response("Server error", { status: 500 })
    );

    await expect(fetchPublicLeaderboardHistory()).rejects.toThrow(/500/);
  });
});
