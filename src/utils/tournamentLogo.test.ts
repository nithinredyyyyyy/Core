import { describe, expect, it } from "vitest";
import type { Tournament } from "../data";
import { getTournamentLogoUrl } from "./tournamentLogo";

describe("getTournamentLogoUrl", () => {
  it("uses the supplied CEGC logo across tournament surfaces", () => {
    const cegc = {
      id: "cegc-2026",
      name: "Chennai Esports Global Championship 2026",
    } as Tournament;

    expect(getTournamentLogoUrl(cegc)).toBe("/images/CEGC.png");
  });
});
