import { describe, expect, it } from "vitest";
import { mapTournamentRow, mergeCatalog } from "./api";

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
