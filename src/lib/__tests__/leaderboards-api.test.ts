import { afterEach, describe, expect, it, vi } from "vitest";
import {
  buildLeaderboardHref,
  fetchPublicCommitteeLeaderboard,
  fetchPublicLeaderboardHistory,
  fetchPublicLeaderboards,
  isValidMonthKey,
  parseLeaderboardAudience,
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

  it("normalizes audience values and builds clean leaderboard hrefs", () => {
    expect(parseLeaderboardAudience(undefined)).toBe("members");
    expect(parseLeaderboardAudience("members")).toBe("members");
    expect(parseLeaderboardAudience("attendees")).toBe("attendees");
    expect(parseLeaderboardAudience("invalid")).toBe("members");
    expect(parseLeaderboardAudience(["attendees", "members"])).toBe(
      "attendees"
    );

    expect(buildLeaderboardHref("/leaderboards")).toBe("/leaderboards");
    expect(
      buildLeaderboardHref("/leaderboards", {
        audience: "members",
        month: "2026-11",
      })
    ).toBe("/leaderboards?month=2026-11");
    expect(
      buildLeaderboardHref("/leaderboards", {
        audience: "attendees",
      })
    ).toBe("/leaderboards?audience=attendees");
    expect(
      buildLeaderboardHref("/leaderboards/committees/ai-and-machine-learning", {
        audience: "attendees",
        month: "2026-11",
      })
    ).toBe(
      "/leaderboards/committees/ai-and-machine-learning?audience=attendees&month=2026-11"
    );
  });

  it("forwards audience=attendees to all three portal leaderboard endpoints", async () => {
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            seasonLabel: "2026/2027",
            month: "2026-11",
            monthLabel: "November 2026",
            publishedAt: "2026-12-05",
            publishedMonths: [],
            leaders: [],
            committees: [],
          }),
          { status: 200 }
        )
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            seasonLabel: "2026/2027",
            month: "2026-11",
            monthLabel: "November 2026",
            publishedAt: "2026-12-05",
            publishedMonths: [],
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
            entries: [],
          }),
          { status: 200 }
        )
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            seasonLabel: "2026/2027",
            months: [],
          }),
          { status: 200 }
        )
      );

    await fetchPublicLeaderboards("2026-11", "attendees");
    await fetchPublicCommitteeLeaderboard(
      "ai-and-machine-learning",
      "2026-11",
      "attendees"
    );
    await fetchPublicLeaderboardHistory("attendees");

    expect(fetchMock).toHaveBeenNthCalledWith(
      1,
      `${PORTAL_URL}/api/public/leaderboards?audience=attendees&month=2026-11`,
      expect.objectContaining({ next: { revalidate: 60 } })
    );
    expect(fetchMock).toHaveBeenNthCalledWith(
      2,
      `${PORTAL_URL}/api/public/leaderboards/committees/ai-and-machine-learning?audience=attendees&month=2026-11`,
      expect.objectContaining({ next: { revalidate: 60 } })
    );
    expect(fetchMock).toHaveBeenNthCalledWith(
      3,
      `${PORTAL_URL}/api/public/leaderboards/history?audience=attendees`,
      expect.objectContaining({ next: { revalidate: 60 } })
    );
  });
});
