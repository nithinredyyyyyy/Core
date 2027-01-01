import { expect, it } from "vitest";
import { skySmashOutcome } from "./smash";
import type { MatchResult } from "./types";

const ids = Array.from({ length: 16 }, (_, i) => `fixture-${i}`);
function round(
  number: number,
  winner: number,
  points: (i: number) => number,
): MatchResult[] {
  const order = [winner, ...ids.map((_, i) => i).filter((i) => i !== winner)];
  return ids.map((team_id, i) => ({
    team_id,
    stage_id: "final",
    group_id: null,
    match_id: `m${number}`,
    match_number: number,
    status: "published",
    placement: order.indexOf(i) + 1,
    placement_points: i === winner ? 10 : 0,
    eliminations: 0,
    total_points: points(i),
  }));
}
const eighteen = Array.from({ length: 18 }, (_, i) =>
  round(i + 1, 0, (team) => (team === 0 ? 10 : team === 1 ? 9 : 0)),
).flat();
it("sets leader plus ten after match 18 and requires winning after becoming eligible", () => {
  const first = skySmashOutcome("final", eighteen, ids);
  expect(first).toMatchObject({
    status: "pending",
    threshold: 190,
    eligible: [],
  });
  const crossing = round(19, 0, (i) => (i === 0 ? 10 : 0));
  expect(
    skySmashOutcome("final", [...eighteen, ...crossing], ids),
  ).toMatchObject({ status: "pending", threshold: 190, eligible: [ids[0]] });
  expect(
    skySmashOutcome(
      "final",
      [...eighteen, ...crossing, ...round(20, 0, (i) => (i === 0 ? 10 : 0))],
      ids,
    ),
  ).toMatchObject({
    status: "champion",
    method: "smash",
    champion: ids[0],
    played: 20,
  });
});
it("selects points leader only after match 24 without an eligible winner", () => {
  const tail = Array.from({ length: 6 }, (_, i) =>
    round(i + 19, 2, (team) => (team === 2 ? 10 : 0)),
  ).flat();
  expect(skySmashOutcome("final", [...eighteen, ...tail], ids)).toMatchObject({
    status: "champion",
    method: "points",
    champion: ids[0],
    played: 24,
  });
});
it("blocks incomplete field or missing match sequence", () => {
  expect(skySmashOutcome("final", eighteen, ids.slice(1)).status).toBe(
    "review",
  );
  expect(skySmashOutcome("final", eighteen.slice(0, -1), ids).status).toBe(
    "review",
  );
  expect(
    skySmashOutcome(
      "final",
      [...eighteen, ...round(20, 0, (i) => (i === 0 ? 10 : 0))],
      ids,
    ).status,
  ).toBe("review");
});
