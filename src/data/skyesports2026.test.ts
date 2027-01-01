import { describe, expect, it } from "vitest";
import { championshipId, entrantTeam } from "./skyesports2026";

describe("verified Vanguard identities", () => {
  it("maps all twelve directly invited tags to canonical names", () => {
    const names = {
      NAQSH: "Naqsh Esports",
      MYTH: "Myth Official",
      VR1: "VR1 Esports",
      VLTK: "Veltrik",
      GOSOLORC: "Rapid Chaos Esports",
      ZA: "Zero Ark Official",
      AX: "Team Aryan",
      LEFP: "Learn From Past",
      TA: "Team Areeb",
      GOSOLOHB: "Higgboson Esports",
      GG: "GG Esports",
      CRQ: "Crux Requiem",
    };
    for (const [tag, name] of Object.entries(names)) {
      expect(entrantTeam(championshipId, tag)).toBe(name);
    }
    expect(entrantTeam(championshipId, "GOSOLO RC")).toBe(
      "Rapid Chaos Esports",
    );
    expect(entrantTeam("other-tournament", "CRQ")).toBe("CRQ");
  });
});
