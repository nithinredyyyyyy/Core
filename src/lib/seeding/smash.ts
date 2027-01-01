import { computeTeamStats, rankTeams } from "./advancement";
import { BGMI_STAGE_TIES } from "./formatProgression";
import type { MatchResult } from "./types";

export type SmashOutcome = {
  status: "pending" | "champion" | "review";
  played: number;
  threshold?: number;
  eligible: string[];
  champion?: string;
  method?: "smash" | "points";
  message: string;
};

// This exact threshold is specific to Skyesports Championship 2026.
// Future tournaments must have independent, verified trigger/threshold rules.
export function skySmashOutcome(
  stageId: string,
  rows: MatchResult[],
  seedIds: string[],
): SmashOutcome {
  const expected = new Set(seedIds);
  const review = (played: number, message: string): SmashOutcome => ({
    status: "review",
    played,
    eligible: [],
    message,
  });
  if (expected.size !== 16 || seedIds.length !== 16)
    return review(0, "Verify the 16 Grand Finals seeds first.");
  const byMatch = new Map<string, MatchResult[]>();
  for (const row of rows) {
    if (
      row.status !== "published" ||
      row.stage_id !== stageId ||
      !expected.has(row.team_id) ||
      !Number.isFinite(row.total_points) ||
      !Number.isInteger(row.match_number) ||
      row.match_number! < 1 ||
      !Number.isInteger(row.placement) ||
      row.placement < 1 ||
      row.placement > 16
    )
      return review(0, "Unexpected or invalid Grand Finals result.");
    byMatch.set(row.match_id, [...(byMatch.get(row.match_id) ?? []), row]);
  }
  const matches = [...byMatch.values()].sort(
    (a, b) =>
      (a[0].match_date ?? "").localeCompare(b[0].match_date ?? "") ||
      a[0].match_number! - b[0].match_number!,
  );
  if (matches.length > 24)
    return review(
      0,
      "More than 24 scored matches; review the official result.",
    );
  const totals = new Map<string, number>(seedIds.map((id) => [id, 0]));
  let threshold: number | undefined;
  let eligible: string[] = [];
  for (const [index, match] of matches.entries()) {
    if (
      match.length !== 16 ||
      new Set(match.map((row) => row.team_id)).size !== 16 ||
      new Set(match.map((row) => row.placement)).size !== 16 ||
      match.some(
        (row) =>
          row.match_number !== match[0].match_number ||
          row.match_date !== match[0].match_date,
      )
    )
      return review(index, "Wait for a complete 16-team published scorecard.");
    if (
      index > 0 &&
      match[0].match_number !== matches[0][0].match_number! + index
    )
      return review(index, "Match sequence is incomplete or ambiguous.");
    const winner = match.find((row) => row.placement === 1)!.team_id;
    // Eligibility is determined BEFORE this match. Crossing the mark with
    // this chicken dinner is not enough to win the championship.
    const won = index >= 18 && eligible.includes(winner);
    for (const row of match)
      totals.set(
        row.team_id,
        (totals.get(row.team_id) ?? 0) + row.total_points,
      );
    if (index === 17) threshold = Math.max(...totals.values()) + 10;
    if (won) {
      if (matches.length !== index + 1)
        return review(
          index + 1,
          "Published matches appear after a match-point winner; review with organizer.",
        );
      return {
        status: "champion",
        played: index + 1,
        threshold,
        eligible,
        champion: winner,
        method: "smash",
        message: "Eligible team won a subsequent match.",
      };
    }
    if (threshold !== undefined)
      eligible = [...totals.entries()]
        .filter(([, points]) => points >= threshold!)
        .map(([id]) => id);
  }
  if (matches.length === 24) {
    const stats = rankTeams(
      computeTeamStats({ results: rows, teams: [], stageId }),
      BGMI_STAGE_TIES,
    );
    const [a, b] = stats;
    if (
      a.total_points === b.total_points &&
      a.wwcd_count === b.wwcd_count &&
      a.placement_points_total === b.placement_points_total &&
      a.eliminations_total === b.eliminations_total &&
      a.last_match_placement === b.last_match_placement
    )
      return review(
        24,
        "Final points tie remains unresolved; confirm the official champion.",
      );
    return {
      status: "champion",
      played: 24,
      threshold,
      eligible,
      champion: a.team_id,
      method: "points",
      message:
        "No eligible chicken dinner by Match 24; points ranking decides.",
    };
  }
  return {
    status: "pending",
    played: matches.length,
    threshold,
    eligible,
    message:
      threshold === undefined
        ? "Smash Point will be set after Match 18."
        : "Waiting for an eligible team to win a subsequent match.",
  };
}
