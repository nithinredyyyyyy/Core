import { describe, expect, it } from "vitest";
import {
  tournamentMatchResults,
  tournamentMatchStandings,
  tournamentMatches,
  tournamentParticipants,
  tournamentRosters,
  tournamentStageStandings,
  tournamentStandings,
} from "../data.ts";
import teamCountries from "./team-countries.json" with { type: "json" };
import {
  getCountryFlag,
  resolveTeamCountry,
} from "../features/ui/TeamLogo.tsx";

const tournamentTeamNames = new Set<string>();
const collectTeamNames = (value: unknown) => {
  if (!value || typeof value !== "object") return;
  if (Array.isArray(value)) {
    value.forEach(collectTeamNames);
    return;
  }
  const row = value as Record<string, unknown>;
  for (const key of ["name", "teamName"]) {
    if (typeof row[key] === "string") tournamentTeamNames.add(row[key]);
  }
  Object.values(row).forEach(collectTeamNames);
};

for (const data of [
  tournamentParticipants,
  tournamentStandings,
  tournamentStageStandings,
  tournamentRosters,
  tournamentMatchStandings,
  tournamentMatchResults,
  tournamentMatches,
]) {
  collectTeamNames(data);
}

describe("tournament country flags", () => {
  it("uses the requested country for known team aliases", () => {
    expect(resolveTeamCountry("Mahi Clutchers")).toBe("India");
    expect(resolveTeamCountry("Team OK")).toBe("India");
    expect(resolveTeamCountry("Dplus KIA")).toBe("South Korea");
    expect(resolveTeamCountry("Dplus")).toBe("South Korea");
    expect(resolveTeamCountry("iQOORNTX")).toBe("India");
    expect(resolveTeamCountry("Indonesia")).toBe("Indonesia");
  });

  it("provides a country and visible flag for every tournament team", () => {
    const unresolved = [...tournamentTeamNames].filter((name) => {
      const country = resolveTeamCountry(name);
      return !country || !getCountryFlag(country);
    });

    expect(unresolved).toEqual([]);
  });

  it("has a flag glyph for every country in the curated directory", () => {
    const missing = [...new Set(Object.values(teamCountries))].filter(
      (country) => !getCountryFlag(country),
    );
    expect(missing).toEqual([]);
  });
});
