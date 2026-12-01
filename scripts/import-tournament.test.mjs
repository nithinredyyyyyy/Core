import assert from "node:assert/strict";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import os from "node:os";
import { join } from "node:path";
import test from "node:test";
import {
  TournamentImportError,
  importTournament,
  loadTournamentSchema,
  mergeTournamentUpdate,
  validateTournamentUpdate,
} from "./import-tournament.mjs";

function validRecord() {
  return {
    tournament: {
      id: "fixture-cup-2027",
      name: "Fixture Cup 2027",
      game: "BGMI",
      date: "Jan 10–12, 2027",
      startDate: "2027-01-10",
      endDate: "2027-01-12",
      location: "India",
      prize: "Not announced",
      status: "Upcoming",
      color: "rose",
      sourceUrl: "https://esportsamaze.com/bgmi/tournaments/fixture-cup",
      sourceLabel: "Event listing",
      dataStatus: "pending_verification",
      description: "Fixture event used by importer tests.",
      mark: "FC",
      organizer: "Organizer",
      format: "Two-team fixture",
      formatDetail: "One match for validation tests.",
      broadcast: "Not announced",
      matches: 1,
    },
    matchCoverage: "complete",
    scoringRules: {
      eliminationPointsPerFinish: 1,
      placementPointsByRank: { 1: 10, 2: 6 },
    },
    matchResults: [
      {
        id: "fixture-final-m1",
        matchNumber: 1,
        date: "2027-01-10",
        map: "Erangel",
        stage: "Final",
        teamResults: [
          {
            teamName: "Team Alpha",
            placement: 1,
            wwcd: true,
            eliminations: 5,
            placementPoints: 10,
            totalPoints: 15,
          },
          {
            teamName: "Team Beta",
            placement: 2,
            wwcd: false,
            eliminations: 2,
            placementPoints: 6,
            totalPoints: 8,
          },
        ],
      },
    ],
  };
}

async function withTempDir(callback) {
  const directory = await mkdtemp(join(os.tmpdir(), "ludex-import-"));
  try {
    await callback(directory);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
}

test("validates complete match data and derives aggregate standings", async () => {
  await loadTournamentSchema();
  const record = validRecord();
  validateTournamentUpdate(record, { today: "2026-11-10" });
  assert.deepEqual(record.standings, [
    {
      rank: 1,
      name: "Team Alpha",
      points: 15,
      wins: 1,
      placementPoints: 10,
      eliminations: 5,
      matchesPlayed: 1,
    },
    {
      rank: 2,
      name: "Team Beta",
      points: 8,
      wins: 0,
      placementPoints: 6,
      eliminations: 2,
      matchesPlayed: 1,
    },
  ]);
});

test("rejects invalid date/status and standings duplicates", async () => {
  await loadTournamentSchema();
  const badDate = validRecord();
  badDate.tournament.startDate = "2027-02-30";
  assert.throws(
    () => validateTournamentUpdate(badDate, { today: "2026-11-10" }),
    /startDate/,
  );

  const duplicateRanks = validRecord();
  duplicateRanks.matchCoverage = "partial";
  duplicateRanks.standings = [
    { rank: 1, name: "Team Alpha", points: 15 },
    { rank: 1, name: "Team Beta", points: 8 },
  ];
  assert.throws(
    () => validateTournamentUpdate(duplicateRanks, { today: "2026-11-10" }),
    /repeats rank 1/,
  );
});

test("rejects match totals inconsistent with tournament-specific scoring", async () => {
  await loadTournamentSchema();
  const record = validRecord();
  record.matchResults[0].teamResults[0].totalPoints = 14;
  assert.throws(
    () => validateTournamentUpdate(record, { today: "2026-11-10" }),
    /totalPoints 14 should equal/,
  );
});

test("requires explicit update and dry-run does not write", async () => {
  await withTempDir(async (directory) => {
    const inputPath = join(directory, "input.json");
    const updatesPath = join(directory, "updates.json");
    const dataPath = join(directory, "data.ts");
    await writeFile(inputPath, JSON.stringify(validRecord()));
    await writeFile(updatesPath, "[]\n");
    await writeFile(
      dataPath,
      'export const tournaments: Tournament[] = [{ id: "fixture-cup-2027" }];\nexport const teams: Team[] = [];',
    );
    await assert.rejects(
      importTournament({
        inputPath,
        updatesPath,
        dataPath,
        today: "2026-11-10",
      }),
      /already exists.*--update/,
    );
    const before = await readFile(updatesPath, "utf8");
    const dryRun = await importTournament({
      inputPath,
      updatesPath,
      dataPath,
      update: true,
      dryRun: true,
      today: "2026-11-10",
    });
    assert.match(dryRun.summary, /DRY RUN/);
    assert.equal(await readFile(updatesPath, "utf8"), before);
  });
});

test("adds a new record and reports the imported sections", async () => {
  await withTempDir(async (directory) => {
    const inputPath = join(directory, "input.json");
    const updatesPath = join(directory, "updates.json");
    const dataPath = join(directory, "data.ts");
    await writeFile(inputPath, JSON.stringify(validRecord()));
    await writeFile(updatesPath, "[]\n");
    await writeFile(
      dataPath,
      "export const tournaments: Tournament[] = [];\nexport const teams: Team[] = [];\n",
    );
    const result = await importTournament({
      inputPath,
      updatesPath,
      dataPath,
      today: "2026-11-10",
    });
    assert.equal(result.action, "add");
    assert.match(result.summary, /1 complete matches/);
    assert.equal(JSON.parse(await readFile(updatesPath, "utf8")).length, 1);
  });
});

test("updates merge keyed records without dropping omitted rows; replacement is explicit", () => {
  const previous = {
    tournament: { id: "fixture-cup-2027", name: "Fixture Cup", date: "Jan 10" },
    standings: [
      { rank: 1, name: "Team Alpha", points: 15 },
      { rank: 2, name: "Team Beta", points: 8 },
    ],
    rosters: { "Team Alpha": { players: ["A", "B"], captain: "A" } },
  };
  const incoming = {
    tournament: { id: "fixture-cup-2027", name: "Fixture Cup 2027" },
    standings: [{ rank: 1, name: "Team Alpha", points: 18 }],
    rosters: { "Team Alpha": { captain: "B" } },
  };
  const merged = mergeTournamentUpdate(previous, incoming);
  assert.equal(merged.tournament.date, "Jan 10");
  assert.equal(merged.standings.length, 2);
  assert.equal(merged.standings[0].points, 18);
  assert.deepEqual(merged.rosters["Team Alpha"], {
    players: ["A", "B"],
    captain: "B",
  });
  const replaced = mergeTournamentUpdate(previous, incoming, {
    replaceSections: ["standings"],
  });
  assert.equal(replaced.standings.length, 1);
});

test("uses readable typed import failures", () => {
  const error = new TournamentImportError([
    "Invalid source URL",
    "Duplicate rank",
  ]);
  assert.equal(error.name, "TournamentImportError");
  assert.match(error.message, /Invalid source URL\nDuplicate rank/);
});
