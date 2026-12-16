import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";

const apiMocks = vi.hoisted(() => ({
  fetchPublicLeaderboards: vi.fn(),
  fetchPublicCommitteeLeaderboard: vi.fn(),
  fetchPublicLeaderboardHistory: vi.fn(),
}));

vi.mock("@/lib/leaderboards-api", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/lib/leaderboards-api")>();
  return {
    ...actual,
    ...apiMocks,
  };
});

import LeaderboardsPage from "@/app/leaderboards/page";
import LeaderboardHistoryPage from "@/app/leaderboards/history/page";
import CommitteeLeaderboardPage from "@/app/leaderboards/committees/[slug]/page";

const SAMPLE_COMMITTEES = [
  {
    id: "ai-and-machine-learning",
    slug: "ai-and-machine-learning",
    name: "AI and Machine Learning",
    shortName: "AI & ML",
    track: "technical" as const,
    trackSlug: "technical",
    trackName: "Technical",
    trackSortOrder: 1,
    description: "Biomedical signal analysis and medical imaging models.",
  },
];

const SAMPLE_MONTHS = [
  {
    month: "2026-11" as const,
    monthLabel: "November 2026",
    publishedAt: "2026-12-05",
  },
];

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("Leaderboards routes", () => {
  it("renders Committee Leaders overview with published badges and spotlights", async () => {
    apiMocks.fetchPublicLeaderboards.mockResolvedValue({
      seasonLabel: "2026/2027",
      month: "2026-11",
      monthLabel: "November 2026",
      publishedAt: "2026-12-05",
      publishedMonths: SAMPLE_MONTHS,
      committees: SAMPLE_COMMITTEES,
      leaders: [
        {
          committee: SAMPLE_COMMITTEES[0],
          month: "2026-11",
          monthLabel: "November 2026",
          leader: {
            memberName: "Yasmin Elsoud",
            role: "",
            monthlyScore: 26,
          },
          leaders: [
            {
              memberName: "Yasmin Elsoud",
              role: "",
              monthlyScore: 26,
            },
          ],
        },
      ],
    });

    const element = await LeaderboardsPage({
      searchParams: Promise.resolve({}),
    });
    render(element);

    expect(
      await screen.findByRole("heading", { level: 1, name: "Committee Leaders" })
    ).toBeInTheDocument();
    expect(screen.getByText("Yasmin Elsoud")).toBeInTheDocument();
    expect(screen.getByText(/1 committees ranked/)).toBeInTheDocument();
  });

  it("renders per-committee standings table and back link", async () => {
    apiMocks.fetchPublicLeaderboards.mockResolvedValue({
      seasonLabel: "2026/2027",
      month: "2026-11",
      monthLabel: "November 2026",
      publishedAt: "2026-12-05",
      publishedMonths: SAMPLE_MONTHS,
      committees: SAMPLE_COMMITTEES,
      leaders: [],
    });
    apiMocks.fetchPublicCommitteeLeaderboard.mockResolvedValue({
      seasonLabel: "2026/2027",
      publishedMonths: SAMPLE_MONTHS,
      leaderboard: {
        month: "2026-11",
        monthLabel: "November 2026",
        status: "published",
        publishedAt: "2026-12-05",
        scope: "committee",
        committee: SAMPLE_COMMITTEES[0],
        entries: [
          {
            rank: 1,
            previousRank: null,
            memberId: "ai-and-machine-learning-1-0-Yasmin Elsoud",
            memberName: "Yasmin Elsoud",
            committeeSlug: "ai-and-machine-learning",
            committeeName: "AI and Machine Learning",
            role: "",
            monthlyScore: 26,
          },
        ],
      },
    });

    const element = await CommitteeLeaderboardPage({
      params: Promise.resolve({ slug: "ai-and-machine-learning" }),
      searchParams: Promise.resolve({ month: "2026-11" }),
    });
    render(element);

    expect(
      await screen.findByRole("heading", {
        level: 1,
        name: "AI and Machine Learning",
      })
    ).toBeInTheDocument();
    expect(screen.getAllByText("Yasmin Elsoud").length).toBeGreaterThanOrEqual(
      1
    );
    expect(
      screen.getByRole("link", { name: /Back to committee leaders/ })
    ).toHaveAttribute("href", "/leaderboards?month=2026-11");
  });

  it("renders published leaderboard history archive", async () => {
    apiMocks.fetchPublicLeaderboards.mockResolvedValue({
      seasonLabel: "2026/2027",
      month: "2026-11",
      monthLabel: "November 2026",
      publishedAt: "2026-12-05",
      publishedMonths: SAMPLE_MONTHS,
      committees: SAMPLE_COMMITTEES,
      leaders: [],
    });
    apiMocks.fetchPublicLeaderboardHistory.mockResolvedValue({
      seasonLabel: "2026/2027",
      months: [
        {
          month: "2026-11",
          monthLabel: "November 2026",
          publishedAt: "2026-12-05",
          totalRankedMembers: 111,
          committeeCount: 12,
        },
      ],
    });

    const element = await LeaderboardHistoryPage();
    render(element);

    expect(
      screen.getByRole("heading", { level: 1, name: "Previous months" })
    ).toBeInTheDocument();
    expect(screen.getByText(/12 committees represented/)).toBeInTheDocument();
    expect(screen.getByText(/111 ranked members/)).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /View committee leaders/ })
    ).toHaveAttribute("href", "/leaderboards?month=2026-11");
  });
});
