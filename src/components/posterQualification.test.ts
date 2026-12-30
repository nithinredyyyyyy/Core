import { describe, expect, it } from "vitest";
import { posterQualification } from "./posterQualification";
const field = (count: number, matchesPlayed = 16) =>
  Array.from({ length: count }, (_, i) => ({
    rank: i + 1,
    points: count * 10 - i * 2,
    matchesPlayed,
  }));
describe("poster qualification criteria", () => {
  it("shows the Gauntlet's 12 Conquest and 4 Vanguard zones, never elimination", () => {
    const info = posterQualification(
      "skyesports-championship-2026",
      "The Gauntlet",
      field(16),
    )!;
    expect(info.caption).toContain("provisional");
    expect(
      info.markers.slice(0, 12).every((x) => x.label === "The Conquest"),
    ).toBe(true);
    expect(
      info.markers.slice(12).every((x) => x.label === "The Vanguard"),
    ).toBe(true);
    expect(info.legend.map((x) => x.label)).toEqual([
      "1–12 · The Conquest",
      "13–16 · The Vanguard",
    ]);
    expect(
      posterQualification(
        "skyesports-championship-2026",
        "The Gauntlet",
        field(16, 24),
      )!.caption,
    ).toBe("Qualification criteria");
  });
  it("uses the stage-specific rule and does not mark grand finals as qualification", () => {
    expect(
      posterQualification(
        "skyesports-championship-2026",
        "The Vanguard",
        field(16),
      )!.markers[4].label,
    ).toBe("Final Survival");
    expect(
      posterQualification(
        "skyesports-championship-2026",
        "The Conquest",
        field(16),
      )!.markers[12].label,
    ).toBe("Final Survival");
    expect(
      posterQualification(
        "skyesports-championship-2026",
        "The Final Survival",
        field(16),
      )!.markers[4].label,
    ).toBe("Eliminated");
    expect(
      posterQualification(
        "skyesports-championship-2026",
        "Grand Finals",
        field(16),
      ),
    ).toBeUndefined();
    expect(
      posterQualification("unknown-tournament", "The Gauntlet", field(16)),
    ).toBeUndefined();
    expect(
      posterQualification(
        "skyesports-championship-2026",
        "Overall standings",
        field(16),
      ),
    ).toBeUndefined();
    expect(
      posterQualification(
        "skyesports-championship-2026",
        "The Gauntlet",
        field(15),
      ),
    ).toBeUndefined();
  });
  it("marks cutoff ties neutrally and handles multi-page overall stages", () => {
    const rows = field(16);
    rows[12].points = rows[11].points;
    const info = posterQualification(
      "skyesports-championship-2026",
      "The Gauntlet",
      rows,
    )!;
    expect(info.markers[11].tone).toBe("tie");
    expect(info.markers[12].tone).toBe("tie");
    const quarters = posterQualification(
      "bgis-2026",
      "Quarter Finals",
      field(64, 6),
    )!;
    expect(quarters.markers[16].label).toBe("Wildcard");
    expect(quarters.markers[40].label).toBe("Eliminated");
    expect(
      posterQualification("bgis-2026", "Quarter Finals", field(16)),
    ).toBeUndefined();
  });
});
