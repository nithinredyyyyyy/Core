import { teams } from "../data";

export function normalizedName(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]/g, "");
}

export function findKnownTeam(name: string) {
  const normalizedInput = normalizedName(name);
  return teams.find(
    (entry) =>
      entry.name === name ||
      normalizedName(entry.name) === normalizedInput ||
      (entry.id === "8bit" && (name === "iQOO 8Bit" || name === "8Bit")) ||
      (entry.name === "Blitz Esports" && name === "Blitz") ||
      (entry.name === "Team Tamilas" && name === "iQOO Team Tamilas") ||
      (entry.name === "Revenant XSpark" && name === "iQOO Revenant XSpark") ||
      (entry.name === "Orangutan" && name === "iQOO Orangutan"),
  );
}

/** Resolve team routes from canonical ids or legacy name-based links. */
export function findTeamByRoute(value: string) {
  let decoded = value;
  try {
    decoded = decodeURIComponent(value);
  } catch {
    // Keep the original route value if it contains a malformed escape.
  }
  const routeValue = decoded.trim().toLowerCase();
  const normalizedRoute = normalizedName(routeValue);
  return (
    teams.find((team) => team.id.toLowerCase() === routeValue) ??
    teams.find(
      (team) =>
        normalizedName(team.id) === normalizedRoute ||
        normalizedName(team.name) === normalizedRoute,
    )
  );
}

export function playerSlug(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}
