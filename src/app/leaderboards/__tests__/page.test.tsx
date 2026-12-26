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

  it("renders Workshop Leaders overview for audience=attendees and hides unranked committees", async () => {
    const hrCommittee = {
      id: "human-resources",
      slug: "human-resources",
      name: "Human Resources",
      shortName: "HR",
      track: "non_technical" as const,
      trackSlug: "operations",
      trackName: "Operations",
      trackSortOrder: 3,
      description: "People operations.",
    };

    apiMocks.fetchPublicLeaderboards.mockResolvedValue({
      seasonLabel: "2026/2027",
      month: "2026-11",
      monthLabel: "November 2026",
      publishedAt: "2026-12-05",
      publishedMonths: SAMPLE_MONTHS,
      committees: [SAMPLE_COMMITTEES[0], hrCommittee],
      leaders: [
        {
          committee: SAMPLE_COMMITTEES[0],
          month: "2026-11",
          monthLabel: "November 2026",
          leader: {
            memberName: "Mariam Youssef",
            role: "",
            monthlyScore: 42,
          },
          leaders: [
            {
              memberName: "Mariam Youssef",
              role: "",
              monthlyScore: 42,
            },
          ],
        },
        {
          committee: hrCommittee,
          month: "2026-11",
          monthLabel: "November 2026",
          leader: null,
          leaders: [],
        },
      ],
    });

    const element = await LeaderboardsPage({
      searchParams: Promise.resolve({ audience: "attendees" }),
    });
    render(element);

    expect(apiMocks.fetchPublicLeaderboards).toHaveBeenCalledWith(
      undefined,
      "attendees"
    );
    expect(
      await screen.findByRole("heading", { level: 1, name: "Workshop Leaders" })
    ).toBeInTheDocument();
    expect(screen.getByText("Mariam Youssef")).toBeInTheDocument();
    expect(screen.getByText(/1 workshop ranked/)).toBeInTheDocument();
    expect(screen.queryByText("Human Resources")).not.toBeInTheDocument();
    expect(screen.queryByText("Unranked")).not.toBeInTheDocument();

    const attendeeTab = screen.getByRole("link", {
      name: /workshop attendees/i,
    });
    expect(attendeeTab).toHaveAttribute("aria-current", "page");
  });

  it("renders attendee committee standings and hides Top 0 badge when no attendees are ranked", async () => {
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
          leader: null,
          leaders: [],
        },
      ],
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
        entries: [],
      },
    });

    const element = await CommitteeLeaderboardPage({
      params: Promise.resolve({ slug: "ai-and-machine-learning" }),
      searchParams: Promise.resolve({
        month: "2026-11",
        audience: "attendees",
      }),
    });
    render(element);

    expect(apiMocks.fetchPublicLeaderboards).toHaveBeenCalledWith(
      "2026-11",
      "attendees"
    );
    expect(apiMocks.fetchPublicCommitteeLeaderboard).toHaveBeenCalledWith(
      "ai-and-machine-learning",
      "2026-11",
      "attendees"
    );
    expect(
      screen.getByRole("link", { name: /Back to workshop leaders/ })
    ).toHaveAttribute("href", "/leaderboards?audience=attendees&month=2026-11");
    expect(screen.queryByText(/Top 0/i)).not.toBeInTheDocument();
    expect(
      screen.getByText(/no published rankings available/i)
    ).toBeInTheDocument();
  });

  it("renders attendee history archive with workshop labels and preserved audience links", async () => {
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
          leader: { memberName: "Mariam Youssef", role: "", monthlyScore: 42 },
          leaders: [
            { memberName: "Mariam Youssef", role: "", monthlyScore: 42 },
          ],
        },
      ],
    });
    apiMocks.fetchPublicLeaderboardHistory.mockResolvedValue({
      seasonLabel: "2026/2027",
      months: [
        {
          month: "2026-11",
          monthLabel: "November 2026",
          publishedAt: "2026-12-05",
          totalRankedMembers: 34,
          committeeCount: 4,
        },
      ],
    });

    const element = await LeaderboardHistoryPage({
      searchParams: Promise.resolve({ audience: "attendees" }),
    });
    render(element);

    expect(apiMocks.fetchPublicLeaderboards).toHaveBeenCalledWith(
      undefined,
      "attendees"
    );
    expect(apiMocks.fetchPublicLeaderboardHistory).toHaveBeenCalledWith(
      "attendees"
    );
    expect(screen.getByText(/4 workshops represented/)).toBeInTheDocument();
    expect(screen.getByText(/34 ranked attendees/)).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /View workshop leaders/ })
    ).toHaveAttribute("href", "/leaderboards?audience=attendees&month=2026-11");
  });

  it("normalizes unknown audience query parameter to members", async () => {
    apiMocks.fetchPublicLeaderboards.mockResolvedValue({
      seasonLabel: "2026/2027",
      month: "2026-11",
      monthLabel: "November 2026",
      publishedAt: "2026-12-05",
      publishedMonths: SAMPLE_MONTHS,
      committees: SAMPLE_COMMITTEES,
      leaders: [],
    });

    const element = await LeaderboardsPage({
      searchParams: Promise.resolve({ audience: "unknown-value" }),
    });
    render(element);

    expect(apiMocks.fetchPublicLeaderboards).toHaveBeenCalledWith(
      undefined,
      "members"
    );
    expect(
      screen.getByRole("heading", { level: 1, name: "Committee Leaders" })
    ).toBeInTheDocument();
  });
});
