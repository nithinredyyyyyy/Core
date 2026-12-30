// Internal contract. An approved feed adapter must map its documented schema to these fields.
export type Score = {
  team_id: string;
  placement: number;
  eliminations: number;
  bonus_points: number;
  total_points?: number;
};
export interface ScoreProvider {
  read(
    matchKey: string,
    signal: AbortSignal,
  ): Promise<{ url: string; observedAt: string; rows: Score[] }>;
}
export const providers: Partial<Record<"lpdb", ScoreProvider>> = {};
export function sourceInfo(url: string, observedAt: string) {
  let link: URL;
  try {
    link = new URL(url);
  } catch {
    throw Error("Enter a source URL");
  }
  if (
    link.protocol !== "https:" ||
    link.username ||
    link.password ||
    link.search ||
    link.hash ||
    url.length > 500
  )
    throw Error(
      "Use an HTTPS source link without credentials, query or fragment",
    );
  const date = Date.parse(observedAt);
  if (
    !Number.isFinite(date) ||
    date > Date.now() + 60000 ||
    !observedAt.endsWith("Z")
  )
    throw Error("Check the source timestamp");
  return {
    provider:
      link.hostname === "liquipedia.net" ? "Liquipedia (manual)" : "Manual",
    url: link.href,
    observedAt: new Date(date).toISOString(),
  };
}
function integer(value: unknown) {
  if (
    (typeof value !== "string" && typeof value !== "number") ||
    !/^\d+$/.test(String(value)) ||
    !Number.isSafeInteger(Number(value))
  )
    throw Error("Expected non-negative whole numbers");
  return Number(value);
}
export function parseBoard(
  text: string,
  ids: Set<string>,
  size: number,
): Score[] {
  if (!text.trim() || text.length > 65536)
    throw Error("Enter a scoreboard up to 64 KiB");
  const fields = [
    "team_id",
    "placement",
    "eliminations",
    "bonus_points",
    "total_points",
  ];
  const data: unknown = text.trim().startsWith("[")
    ? JSON.parse(text)
    : text
        .trim()
        .split(/\r?\n/)
        .map((line, i) => {
          const cells = line.split(/[,\t]/).map((x) => x.trim());
          if (cells.length < 3 || cells.length > 5)
            throw Error("Check columns on line " + (i + 1));
          if (i === 0 && cells.every((x, j) => x === fields[j])) return null;
          return Object.fromEntries(cells.map((x, j) => [fields[j], x]));
        })
        .filter(Boolean);
  if (
    !Array.isArray(data) ||
    !Number.isInteger(size) ||
    size < 1 ||
    size > 90 ||
    data.length !== size
  )
    throw Error("Check expected team count (1–90)");
  const seen = new Set<string>();
  const rows = data
    .map((row) => {
      if (
        !row ||
        typeof row !== "object" ||
        Object.keys(row).some((k) => !fields.includes(k))
      )
        throw Error("Check scoreboard fields");
      const team_id = row.team_id;
      if (!ids.has(team_id) || seen.has(team_id))
        throw Error("Unknown or duplicate team ID: " + String(team_id));
      seen.add(team_id);
      return {
        team_id,
        placement: integer(row.placement),
        eliminations: integer(row.eliminations),
        bonus_points: integer(
          row.bonus_points === undefined ? 0 : row.bonus_points,
        ),
        total_points:
          row.total_points === undefined
            ? undefined
            : integer(row.total_points),
      };
    })
    .sort((a, b) => a.placement - b.placement);
  if (rows.some((row, i) => row.placement !== i + 1))
    throw Error("Use unique finishing positions from 1 through team count");
  return rows;
}
