/* global process, console, URL, structuredClone */
import Ajv from "ajv";
import { readFile, rename, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const root = resolve(import.meta.dirname, "..");
const schemaPath = resolve(root, "data-entry/tournament.schema.json");
const updatePath = resolve(root, "src/data/tournament-updates.json");
const dataSourcePath = resolve(root, "src/data.ts");
const addRequired = [
  "name",
  "game",
  "date",
  "startDate",
  "endDate",
  "location",
  "prize",
  "status",
  "color",
  "sourceUrl",
  "sourceLabel",
  "dataStatus",
  "description",
  "mark",
  "organizer",
  "format",
  "formatDetail",
  "broadcast",
];
const statuses = ["Live now", "Upcoming", "Completed"];
const dataStatuses = ["verified", "partially_verified", "pending_verification"];
const countFields = ["teams", "stages", "matches", "confirmedTeams", "points"];
const arrayKeys = {
  schedule: (row) => normalized(row.stage),
  standings: (row) => normalized(row.name),
  prizes: (row) => normalized(row.place),
  participants: (row) => normalized(row.name),
  matchResults: (row) => row.id,
  playerStats: (row) =>
    `${normalized(row.playerName)}|${normalized(row.teamName)}`,
  awards: (row) =>
    `${normalized(row.award)}|${normalized(row.player ?? "")}|${normalized(row.team ?? "")}`,
  news: (row) => row.url,
};
const updateableSections = new Set([
  "schedule",
  "standings",
  "prizes",
  "participants",
  "rosters",
  "matchResults",
  "playerStats",
  "awards",
  "news",
]);
const ajv = new Ajv({ allErrors: true, strict: false });
ajv.addFormat("date", (value) => validIsoDate(value));
ajv.addFormat("date-time", (value) => validIsoDateTime(value));
ajv.addFormat("uri", (value) => {
  try {
    return new URL(value).protocol.length > 1;
  } catch {
    return false;
  }
});
let schemaCache;
let schemaValidator;

export class TournamentImportError extends Error {
  constructor(errors) {
    super(errors.join("\n"));
    this.name = "TournamentImportError";
    this.errors = errors;
  }
}

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function normalized(value) {
  return value.trim().toLocaleLowerCase("en");
}

function validIsoDate(value) {
  return (
    typeof value === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    !Number.isNaN(Date.parse(`${value}T00:00:00.000Z`)) &&
    new Date(`${value}T00:00:00.000Z`).toISOString().slice(0, 10) === value
  );
}

function validIsoDateTime(value) {
  return (
    typeof value === "string" &&
    /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/.test(
      value,
    ) &&
    Number.isFinite(Date.parse(value))
  );
}

function addNumberErrors(errors, value, path) {
  if (!Number.isFinite(value) || value < 0) {
    errors.push(`${path} must be a finite non-negative number.`);
  }
}

function duplicateNames(items, getName, path, errors) {
  const seen = new Set();
  for (const [index, item] of items.entries()) {
    const value = getName(item);
    if (typeof value !== "string" || !value.trim()) continue;
    const key = normalized(value);
    if (seen.has(key))
      errors.push(`${path} contains duplicate name "${value}".`);
    seen.add(key);
    if (!value.trim()) errors.push(`${path}[${index}] needs a name.`);
  }
}

function validateRosterAndParticipantLinks(input, errors) {
  const participantNames = new Set(
    (input.participants ?? []).map((row) => normalized(row.name)),
  );
  duplicateNames(
    input.participants ?? [],
    (row) => row.name,
    "participants",
    errors,
  );
  for (const [teamName, roster] of Object.entries(input.rosters ?? {})) {
    if (participantNames.size && !participantNames.has(normalized(teamName))) {
      errors.push(`rosters.${teamName} does not match a listed participant.`);
    }
    duplicateNames(
      roster.players ?? [],
      (name) => name,
      `rosters.${teamName}.players`,
      errors,
    );
    duplicateNames(
      roster.substitutes ?? [],
      (name) => name,
      `rosters.${teamName}.substitutes`,
      errors,
    );
    const starters = new Set((roster.players ?? []).map(normalized));
    for (const substitute of roster.substitutes ?? []) {
      if (starters.has(normalized(substitute))) {
        errors.push(
          `rosters.${teamName} lists ${substitute} as both starter and substitute.`,
        );
      }
    }
  }
  if (
    Number.isInteger(input.tournament.teams) &&
    (input.participants?.length ?? 0) > input.tournament.teams
  ) {
    errors.push("participants contains more teams than tournament.teams.");
  }
}

function aggregateMatches(matches, rules) {
  const totals = new Map();
  for (const match of matches) {
    for (const row of match.teamResults) {
      const total = totals.get(row.teamName) ?? {
        rank: 0,
        name: row.teamName,
        points: 0,
        wins: 0,
        placementPoints: 0,
        eliminations: 0,
        matchesPlayed: 0,
      };
      total.points += row.totalPoints;
      total.wins += Number(row.wwcd);
      total.placementPoints += row.placementPoints;
      total.eliminations += row.eliminations;
      total.matchesPlayed += 1;
      totals.set(row.teamName, total);
    }
  }
  const tieBreakers = rules.tieBreakers ?? [
    "wins",
    "placementPoints",
    "eliminations",
  ];
  const sorted = [...totals.values()].sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    for (const field of tieBreakers) {
      if (b[field] !== a[field]) return b[field] - a[field];
    }
    return a.name.localeCompare(b.name);
  });
  return sorted.map((row, index) => ({ ...row, rank: index + 1 }));
}

function validateMatchData(input, errors) {
  const matches = input.matchResults;
  if (matches === undefined) {
    if (input.matchCoverage !== undefined || input.scoringRules !== undefined) {
      errors.push("matchCoverage/scoringRules require matchResults.");
    }
    return;
  }
  if (!input.scoringRules)
    errors.push("matchResults require tournament-specific scoringRules.");
  if (!input.matchCoverage)
    errors.push('matchResults require matchCoverage: "partial" or "complete".');
  if (!input.scoringRules) return;

  const ids = new Set();
  const matchKeys = new Set();
  for (const [matchIndex, match] of matches.entries()) {
    if (ids.has(match.id))
      errors.push(`matchResults has duplicate id "${match.id}".`);
    ids.add(match.id);
    const matchKey = `${normalized(match.stage)}|${normalized(match.group ?? "")}|${match.matchNumber}`;
    if (matchKeys.has(matchKey))
      errors.push(
        `matchResults repeats match ${match.matchNumber} for stage/group ${match.stage}${match.group ? `/${match.group}` : ""}.`,
      );
    matchKeys.add(matchKey);
    if (!validIsoDate(match.date))
      errors.push(`matchResults[${matchIndex}].date must be a real ISO date.`);
    duplicateNames(
      match.teamResults,
      (row) => row.teamName,
      `match ${match.id} teamResults`,
      errors,
    );
    const placements = new Set();
    let wwcdCount = 0;
    for (const [rowIndex, row] of match.teamResults.entries()) {
      if (placements.has(row.placement))
        errors.push(`match ${match.id} repeats placement ${row.placement}.`);
      placements.add(row.placement);
      if (row.wwcd) wwcdCount += 1;
      if (row.wwcd !== (row.placement === 1)) {
        errors.push(
          `match ${match.id}: ${row.teamName} WWCD must agree with 1st place.`,
        );
      }
      for (const field of [
        "eliminations",
        "placementPoints",
        "totalPoints",
        "bonusPoints",
      ]) {
        if (row[field] !== undefined)
          addNumberErrors(
            errors,
            row[field],
            `matchResults[${matchIndex}].teamResults[${rowIndex}].${field}`,
          );
      }
      const expectedPlacement =
        input.scoringRules.placementPointsByRank[String(row.placement)];
      if (expectedPlacement === undefined) {
        errors.push(
          `scoringRules has no placement points for rank ${row.placement}.`,
        );
      } else if (row.placementPoints !== expectedPlacement) {
        errors.push(
          `match ${match.id}: ${row.teamName} placementPoints ${row.placementPoints} do not match the scoring rule ${expectedPlacement}.`,
        );
      }
      const expectedTotal =
        row.placementPoints +
        row.eliminations * input.scoringRules.eliminationPointsPerFinish +
        (row.bonusPoints ?? 0);
      if (Math.abs(row.totalPoints - expectedTotal) > 1e-8) {
        errors.push(
          `match ${match.id}: ${row.teamName} totalPoints ${row.totalPoints} should equal placement + eliminations + bonus (${expectedTotal}).`,
        );
      }
      if (row.players) {
        duplicateNames(
          row.players,
          (player) => player.playerName,
          `match ${match.id} ${row.teamName} players`,
          errors,
        );
        const playerFinishes = row.players.reduce(
          (sum, player) => sum + player.finishes,
          0,
        );
        if (playerFinishes > row.eliminations) {
          errors.push(
            `match ${match.id}: ${row.teamName} player finishes exceed team eliminations.`,
          );
        }
      }
    }
    if (wwcdCount > 1)
      errors.push(`match ${match.id} has more than one WWCD team.`);
  }

  const eventMatchCount = input.tournament.matches;
  if (input.matchCoverage === "complete") {
    if (!Number.isInteger(eventMatchCount)) {
      errors.push(
        "Complete match coverage requires tournament.matches to be set.",
      );
    } else if (matches.length !== eventMatchCount) {
      errors.push(
        `Complete match coverage has ${matches.length} records but tournament.matches is ${eventMatchCount}.`,
      );
    }
    const computed = aggregateMatches(matches, input.scoringRules);
    if (!input.standings) {
      input.standings = computed;
    } else {
      const fields = [
        "rank",
        "points",
        "wins",
        "placementPoints",
        "eliminations",
      ];
      const indexed = new Map(
        input.standings.map((row) => [normalized(row.name), row]),
      );
      if (indexed.size !== computed.length) {
        errors.push(
          "Complete match totals and supplied standings have different team counts.",
        );
      }
      for (const row of computed) {
        const supplied = indexed.get(normalized(row.name));
        if (!supplied) {
          errors.push(
            `Complete match totals are missing ${row.name} from supplied standings.`,
          );
          continue;
        }
        for (const field of fields) {
          if (supplied[field] !== row[field]) {
            errors.push(
              `Supplied ${row.name} standings ${field}=${supplied[field]} does not match match-derived value ${row[field]}.`,
            );
          }
        }
      }
    }
  } else if (
    Number.isInteger(eventMatchCount) &&
    matches.length > eventMatchCount
  ) {
    errors.push(
      `Partial match records (${matches.length}) exceed tournament.matches (${eventMatchCount}).`,
    );
  }
}

export function validateTournamentUpdate(
  input,
  { update = false, today = new Date().toISOString().slice(0, 10) } = {},
) {
  const errors = [];
  if (!isRecord(input))
    throw new TournamentImportError(["Input must be a JSON object."]);
  if (!schemaCache)
    throw new Error(
      "Load data-entry/tournament.schema.json before validation.",
    );
  schemaValidator ??= ajv.compile(schemaCache);
  if (!schemaValidator(input)) {
    throw new TournamentImportError(
      (schemaValidator.errors ?? []).map(
        (error) => `${error.instancePath || "/"} ${error.message}`,
      ),
    );
  }
  const tournament = input.tournament;
  if (!isRecord(tournament)) errors.push("tournament must be an object.");
  if (!isRecord(tournament)) throw new TournamentImportError(errors);
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(tournament.id ?? "")) {
    errors.push(
      "tournament.id must be a lowercase stable URL slug (for example: cegc-2027).",
    );
  }
  if (!update) {
    for (const field of addRequired) {
      if (typeof tournament[field] !== "string" || !tournament[field].trim()) {
        errors.push(`tournament.${field} is required when adding a new event.`);
      }
    }
  }
  if (
    tournament.status !== undefined &&
    !statuses.includes(tournament.status)
  ) {
    errors.push(`tournament.status must be one of: ${statuses.join(", ")}.`);
  }
  if (
    tournament.dataStatus !== undefined &&
    !dataStatuses.includes(tournament.dataStatus)
  ) {
    errors.push(
      `tournament.dataStatus must be one of: ${dataStatuses.join(", ")}.`,
    );
  }
  for (const field of countFields) {
    if (
      tournament[field] !== undefined &&
      (!Number.isFinite(tournament[field]) || tournament[field] < 0)
    ) {
      errors.push(`tournament.${field} must be a non-negative number.`);
    }
  }
  for (const field of ["teams", "stages", "matches", "confirmedTeams"]) {
    if (
      tournament[field] !== undefined &&
      !Number.isInteger(tournament[field])
    ) {
      errors.push(`tournament.${field} must be an integer.`);
    }
  }
  for (const field of ["startDate", "endDate"]) {
    if (tournament[field] !== undefined && !validIsoDate(tournament[field])) {
      errors.push(`tournament.${field} must be a valid YYYY-MM-DD date.`);
    }
  }
  if (update && Boolean(tournament.startDate) !== Boolean(tournament.endDate)) {
    errors.push("Updates must provide both startDate and endDate together.");
  }
  for (const [index, stage] of (input.schedule ?? []).entries()) {
    if (!validIsoDate(stage.startDate))
      errors.push(
        `schedule[${index}].startDate must be a valid YYYY-MM-DD date.`,
      );
    if (stage.endDate && !validIsoDate(stage.endDate))
      errors.push(
        `schedule[${index}].endDate must be a valid YYYY-MM-DD date.`,
      );
    if (stage.endDate && stage.startDate > stage.endDate)
      errors.push(`schedule[${index}].endDate must not be before startDate.`);
  }
  if (!update && (!tournament.startDate || !tournament.endDate)) {
    errors.push(
      "New tournaments require startDate and endDate in YYYY-MM-DD format.",
    );
  }
  if (tournament.startDate && tournament.endDate) {
    if (tournament.startDate > tournament.endDate)
      errors.push("tournament.endDate must not be before startDate.");
    if (tournament.status === "Completed" && tournament.endDate > today)
      errors.push("Completed status conflicts with a future endDate.");
    if (tournament.status === "Upcoming" && tournament.startDate <= today)
      errors.push(
        "Upcoming status conflicts with a startDate that has arrived.",
      );
    if (
      tournament.status === "Live now" &&
      !(tournament.startDate <= today && tournament.endDate >= today)
    )
      errors.push("Live now status must overlap today; check dates or status.");
  }
  if (tournament.sourceUrl !== undefined) {
    try {
      const url = new URL(tournament.sourceUrl);
      const invalidSource =
        !["http:", "https:"].includes(url.protocol) ||
        ["example.com", "localhost"].includes(url.hostname) ||
        url.hostname.endsWith(".example") ||
        url.hostname.endsWith(".invalid");
      if (invalidSource) {
        errors.push(
          "tournament.sourceUrl must be a real HTTP or HTTPS source URL, not an example URL.",
        );
      }
    } catch {
      errors.push("tournament.sourceUrl must be a complete HTTP or HTTPS URL.");
    }
  }
  if (tournament.lastVerifiedAt !== undefined) {
    const time = Date.parse(tournament.lastVerifiedAt);
    if (
      !Number.isFinite(time) ||
      new Date(time).toISOString() !== tournament.lastVerifiedAt
    ) {
      errors.push("tournament.lastVerifiedAt must be a valid ISO timestamp.");
    } else if (time > Date.now()) {
      errors.push("tournament.lastVerifiedAt cannot be in the future.");
    }
  }
  if (
    ["verified", "partially_verified"].includes(tournament.dataStatus) &&
    !tournament.lastVerifiedAt
  ) {
    errors.push(
      "Verified or partially verified data requires tournament.lastVerifiedAt.",
    );
  }

  if (input.standings) {
    const ranks = new Set();
    duplicateNames(input.standings, (row) => row.name, "standings", errors);
    for (const [index, row] of input.standings.entries()) {
      if (ranks.has(row.rank))
        errors.push(`standings repeats rank ${row.rank}.`);
      ranks.add(row.rank);
      if (!Number.isInteger(row.rank) || row.rank < 1)
        errors.push(`standings[${index}].rank must be a positive integer.`);
      for (const field of [
        "points",
        "wins",
        "placementPoints",
        "eliminations",
        "matchesPlayed",
      ]) {
        if (row[field] !== undefined)
          addNumberErrors(errors, row[field], `standings[${index}].${field}`);
      }
    }
  }
  duplicateNames(input.prizes ?? [], (row) => row.place, "prizes", errors);
  validateRosterAndParticipantLinks(input, errors);
  validateMatchData(input, errors);
  for (const [index, url] of (tournament.referenceUrls ?? []).entries()) {
    try {
      if (!["http:", "https:"].includes(new URL(url).protocol))
        throw new Error();
    } catch {
      errors.push(
        `tournament.referenceUrls[${index}] must be a valid HTTP or HTTPS URL.`,
      );
    }
  }
  for (const [index, article] of (input.news ?? []).entries()) {
    try {
      const url = new URL(article.url);
      if (
        !["http:", "https:"].includes(url.protocol) ||
        ["example.com", "localhost"].includes(url.hostname) ||
        url.hostname.endsWith(".example") ||
        url.hostname.endsWith(".invalid")
      )
        throw new Error();
    } catch {
      errors.push(`news[${index}].url must be a real HTTP or HTTPS URL.`);
    }
  }
  const playerStatKeys = new Set();
  for (const [index, row] of (input.playerStats ?? []).entries()) {
    const key = `${normalized(row.playerName)}|${normalized(row.teamName)}`;
    if (playerStatKeys.has(key))
      errors.push(`playerStats repeats ${row.playerName} for ${row.teamName}.`);
    playerStatKeys.add(key);
    for (const field of [
      "matches",
      "finishes",
      "knocks",
      "headshots",
      "grenadeFinishes",
      "averageSurvivalSeconds",
    ]) {
      if (row[field] !== undefined)
        addNumberErrors(errors, row[field], `playerStats[${index}].${field}`);
    }
  }
  const awardKeys = new Set();
  for (const row of input.awards ?? []) {
    const key = `${normalized(row.award)}|${normalized(row.player ?? "")}|${normalized(row.team ?? "")}`;
    if (awardKeys.has(key))
      errors.push(`awards contains a duplicate ${row.award} entry.`);
    awardKeys.add(key);
  }
  if (errors.length) throw new TournamentImportError(errors);
  return input;
}

export async function loadTournamentSchema(path = schemaPath) {
  schemaCache = JSON.parse(await readFile(path, "utf8"));
  return schemaCache;
}

export function extractBaseTournamentIds(source) {
  const start = source.indexOf("export const tournaments: Tournament[] = [");
  const end = source.indexOf("export const teams:", start);
  if (start < 0 || end < 0)
    throw new Error(
      "Could not locate the tournament catalogue in src/data.ts.",
    );
  const block = source.slice(start, end);
  return new Set(
    [...block.matchAll(/\bid:\s*["']([^"']+)["']/g)].map((match) => match[1]),
  );
}

export function mergeTournamentUpdate(
  previous,
  incoming,
  { replaceSections = [] } = {},
) {
  if (!previous) return structuredClone(incoming);
  const merged = {
    ...previous,
    ...incoming,
    tournament: { ...previous.tournament, ...incoming.tournament },
  };
  const replacements = new Set(replaceSections);
  for (const [field, keyOf] of Object.entries(arrayKeys)) {
    if (!incoming[field]) continue;
    if (replacements.has(field)) {
      merged[field] = structuredClone(incoming[field]);
      continue;
    }
    const rows = [...(previous[field] ?? [])];
    const indexes = new Map(rows.map((row, index) => [keyOf(row), index]));
    for (const row of incoming[field]) {
      const key = keyOf(row);
      if (indexes.has(key)) {
        const index = indexes.get(key);
        rows[index] = { ...rows[index], ...row };
      } else {
        indexes.set(key, rows.length);
        rows.push(structuredClone(row));
      }
    }
    merged[field] = rows;
  }
  if (incoming.rosters) {
    if (replacements.has("rosters")) {
      merged.rosters = structuredClone(incoming.rosters);
    } else {
      merged.rosters = { ...(previous.rosters ?? {}) };
      for (const [team, roster] of Object.entries(incoming.rosters)) {
        merged.rosters[team] = { ...(merged.rosters[team] ?? {}), ...roster };
      }
    }
  }
  return merged;
}

export function buildImportSummary(record, { action, dryRun }) {
  const matchCount = record.matchResults?.length ?? 0;
  const sections = [
    record.schedule?.length && `${record.schedule.length} schedule stages`,
    record.standings?.length && `${record.standings.length} standings rows`,
    record.prizes?.length && `${record.prizes.length} prize rows`,
    record.participants?.length && `${record.participants.length} participants`,
    Object.keys(record.rosters ?? {}).length &&
      `${Object.keys(record.rosters).length} rosters`,
    matchCount &&
      `${matchCount} ${record.matchCoverage ?? "unclassified"} matches`,
    record.playerStats?.length &&
      `${record.playerStats.length} player statistics`,
    record.awards?.length && `${record.awards.length} awards`,
    record.news?.length && `${record.news.length} news links`,
  ].filter(Boolean);
  return `${dryRun ? "DRY RUN — would" : "Successfully"} ${action} ${record.tournament.name} (${record.tournament.id})${sections.length ? `\nIncluded: ${sections.join(", ")}` : "\nIncluded: tournament overview only"}`;
}

export async function importTournament({
  inputPath,
  updatesPath = updatePath,
  dataPath = dataSourcePath,
  update = false,
  dryRun = false,
  replaceSections = [],
  today = new Date().toISOString().slice(0, 10),
}) {
  await loadTournamentSchema();
  const input = JSON.parse(await readFile(resolve(inputPath), "utf8"));
  const invalidSections = replaceSections.filter(
    (section) => !updateableSections.has(section),
  );
  if (invalidSections.length) {
    throw new TournamentImportError([
      `Unknown replace section(s): ${invalidSections.join(", ")}.`,
    ]);
  }
  validateTournamentUpdate(input, { update, today });
  const [existing, source] = await Promise.all([
    readFile(updatesPath, "utf8").then(JSON.parse),
    readFile(dataPath, "utf8"),
  ]);
  const baseIds = extractBaseTournamentIds(source);
  const duplicateUpdates = new Set();
  for (const record of existing) {
    if (duplicateUpdates.has(record.tournament.id)) {
      throw new TournamentImportError([
        `The updates file already contains duplicate ID ${record.tournament.id}.`,
      ]);
    }
    duplicateUpdates.add(record.tournament.id);
  }
  const id = input.tournament.id;
  const updateIndex = existing.findIndex((row) => row.tournament.id === id);
  const isExisting = updateIndex >= 0 || baseIds.has(id);
  if (isExisting && !update) {
    throw new TournamentImportError([
      `Tournament ID ${id} already exists. Use --update to intentionally merge changes.`,
    ]);
  }
  if (update && !isExisting) {
    throw new TournamentImportError([
      `Cannot update unknown tournament ID ${id}; omit --update to add a new event.`,
    ]);
  }
  const action = isExisting ? "update" : "add";
  const previous = updateIndex >= 0 ? existing[updateIndex] : undefined;
  const merged = mergeTournamentUpdate(previous, input, { replaceSections });
  if (updateIndex >= 0) existing[updateIndex] = merged;
  else existing.push(merged);
  const summary = `${buildImportSummary(merged, { action, dryRun })}${replaceSections.length ? `\nExplicit full replacements: ${replaceSections.join(", ")}` : "\nArray sections merge by stable IDs; use --replace-section to remove omitted rows."}`;
  if (!dryRun) {
    const temporary = `${updatesPath}.tmp`;
    await writeFile(
      temporary,
      `${JSON.stringify(existing, null, 2)}\n`,
      "utf8",
    );
    await rename(temporary, updatesPath);
  }
  return { action, summary, record: merged, dryRun };
}

async function main(args) {
  let update = false;
  let dryRun = false;
  let inputPath;
  const replaceSections = [];
  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index];
    if (arg === "--update") update = true;
    else if (arg === "--dry-run") dryRun = true;
    else if (arg === "--replace-section") {
      const section = args[++index];
      if (!section)
        throw new Error("--replace-section requires a section name.");
      replaceSections.push(section);
    } else if (arg.startsWith("--replace-section=")) {
      replaceSections.push(arg.slice("--replace-section=".length));
    } else if (arg.startsWith("-")) throw new Error(`Unknown option: ${arg}`);
    else if (inputPath)
      throw new Error("Provide only one tournament JSON file.");
    else inputPath = arg;
  }
  if (!inputPath) {
    throw new Error(
      "Usage: npm run data:import -- [--dry-run] [--update] [--replace-section <section>] <tournament.json>",
    );
  }
  const result = await importTournament({
    inputPath,
    update,
    dryRun,
    replaceSections,
  });
  console.log(result.summary);
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(resolve(process.argv[1])).href
) {
  main(process.argv.slice(2)).catch((error) => {
    const details =
      error instanceof TournamentImportError ? error.errors : [error.message];
    console.error(`Tournament import failed:\n- ${details.join("\n- ")}`);
    process.exitCode = 1;
  });
}
