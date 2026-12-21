import { describe, expect, it } from "vitest";
import { mergeCatalog } from "./api";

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
