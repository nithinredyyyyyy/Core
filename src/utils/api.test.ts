import { describe, expect, it, vi } from "vitest";
import {
  fetchTournamentResults,
  mapArticleRow,
  mapTournamentRow,
  mapTournamentResults,
  mergeCatalog,
} from "./api";

describe("mergeCatalog", () => {
  it("replaces seed records with fresh API fields while preserving catalog order", () => {
    const seed = [
      {
        id: "pmgc-2026",
        name: "PMGC 2026",
        status: "Upcoming",
        logo: "/old.png",
      },
      { id: "bgis-2026", name: "BGIS 2026", status: "Upcoming" },
    ];
    const live = [
      {
        id: "pmgc-2026",
        name: "PMGC 2026",
        status: "Completed",
        logo: "/new.png",
      },
    ];

    expect(mergeCatalog(seed, live)).toEqual([
      {
        id: "pmgc-2026",
        name: "PMGC 2026",
        status: "Completed",
        logo: "/new.png",
      },
      { id: "bgis-2026", name: "BGIS 2026", status: "Upcoming" },
    ]);
  });

  it("uses a same-name API record when its identifier differs", () => {
    const merged = mergeCatalog(
      [{ id: "seed-id", name: "Team Alpha", points: 12 }],
      [{ id: "api-id", name: "Team Alpha", points: 28 }],
    );

    expect(merged).toEqual([{ id: "api-id", name: "Team Alpha", points: 28 }]);
  });

  it("keeps seed records and appends genuinely new API records", () => {
    const merged = mergeCatalog(
      [{ id: "seed-id", name: "Seed event" }],
      [{ id: "new-id", name: "New event" }],
    );

    expect(merged.map(({ id }) => id)).toEqual(["seed-id", "new-id"]);
  });
});

describe("tournament counts", () => {
  it("preserves published totals on sparse updates and accepts a real zero", () => {
    const published = mapTournamentRow({
      id: "cup",
      teams: 28,
      stages: 5,
      matches: 84,
    });
    const sparse = mapTournamentRow({
      id: "cup",
      teams: null,
      stages: "",
      matches: "TBA",
    });
    expect(
      mapTournamentRow({ teams_count: 12, stages_count: 2, matches_count: 0 }),
    ).toMatchObject({ teams: 12, stages: 2, matches: 0 });
    expect(sparse.matches).toBeUndefined();
    expect(mergeCatalog([published], [sparse])[0]).toMatchObject({
      teams: 28,
      stages: 5,
      matches: 84,
    });
    expect(mapTournamentRow({ max_teams: "16", matches: "0" })).toMatchObject({
      teams: 16,
      matches: 0,
    });
  });
});

it.each(["Live now", " LIVE NOW ", "ongoing", "live"])(
  "recognizes %s as live",
  (status) => {
    expect(mapTournamentRow({ status }).status).toBe("Live now");
  },
);

describe("live stage standings", () => {
  it("keeps each actual stage and group separate from overall standings", () => {
    const unsigned = {
      rank: 1,
      team_name: "Unsigned Esports",
      total_points: 137,
      matches_played: 16,
    };
    const another = {
      rank: 1,
      team_name: "Another Team",
      total_points: 40,
      matches_played: 8,
    };
    const result = mapTournamentResults({
      standings: [unsigned],
      stage_standings: [
        { ...unsigned, stage_id: "stage1", stage_name: "The Gauntlet" },
        {
          ...another,
          stage_id: "stage2",
          stage_name: "The Vanguard",
          group_id: "A",
          group_name: "Group A",
        },
        {
          ...unsigned,
          stage_id: "stage2",
          stage_name: "The Vanguard",
          group_id: "B",
          group_name: "Group B",
        },
      ],
    });
    expect(result.rows).toHaveLength(1);
    expect(
      result.stages.map((s) => [s.stage, s.group, s.rows[0].points]),
    ).toEqual([
      ["The Gauntlet", "", 137],
      ["The Vanguard", "Group A", 40],
      ["The Vanguard", "Group B", 137],
    ]);
  });
  it("retains the overall result when stage data is unavailable", () => {
    expect(
      mapTournamentResults({
        standings: [
          { rank: 1, team_name: "Unsigned Esports", total_points: 137 },
        ],
      }),
    ).toMatchObject({
      rows: [{ rank: 1, name: "Unsigned Esports", points: 137 }],
      stages: [],
    });
  });
});

describe("article source attribution", () => {
  it("uses the D1 source_label and preserves legacy source_name", () => {
    expect(
      mapArticleRow({
        source_label: "KRAFTON India Esports",
        source_name: "Legacy label",
        source_url: "https://kraftonindiaesports.com/",
      }),
    ).toMatchObject({
      sourceLabel: "KRAFTON India Esports",
      sourceUrl: "https://kraftonindiaesports.com/",
    });
    expect(mapArticleRow({ source_name: "Legacy" }).sourceLabel).toBe("Legacy");
    expect(
      mapArticleRow({
        source_label: "",
        sourceUrl: "https://example.com/",
        sourceLabel: "Native source",
        readTime: "2 min read",
      }),
    ).toMatchObject({
      sourceUrl: "https://example.com/",
      sourceLabel: "Native source",
      readTime: "2 min read",
    });
  });
});

describe("tournament result request coalescing", () => {
  it("shares simultaneous reads only for the same tournament, then refreshes normally", async () => {
    const fetchMock = vi.spyOn(globalThis, "fetch").mockImplementation(
      async () =>
        new Response(
          JSON.stringify({
            standings: [],
            stage_standings: [],
            stage_feed_complete: true,
          }),
          {
            headers: { "Content-Type": "application/json" },
          },
        ),
    );
    const first = fetchTournamentResults("cup-a");
    const second = fetchTournamentResults("cup-a");
    const other = fetchTournamentResults("cup-b");
    expect(first).toBe(second);
    expect(other).not.toBe(first);
    await Promise.all([first, second, other]);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    await fetchTournamentResults("cup-a");
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it("does not retain a failed public result request", async () => {
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockRejectedValueOnce(new Error("offline"))
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ standings: [] }), {
          headers: { "Content-Type": "application/json" },
        }),
      );
    await expect(fetchTournamentResults("retry-cup")).rejects.toThrow();
    await expect(fetchTournamentResults("retry-cup")).resolves.toMatchObject({
      rows: [],
    });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
