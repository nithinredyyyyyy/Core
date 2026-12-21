import seed from "./current-seed.json" with { type: "json" };
import teamCountries from "./team-countries.json" with { type: "json" };
import pubgmOfficialAssets from "./pubgm-official-assets.json" with { type: "json" };
import type {
  Tournament,
  TournamentAward,
  TournamentPlayerStat,
  TournamentScoringRules,
  TournamentScheduleStage,
  TournamentStanding,
  TournamentPrize,
  TournamentMatchRecord,
  TournamentMatchTeamResult,
} from "./tournament-types.ts";

type Row = Record<string, unknown>;
type Seed = {
  tournaments: Row[];
  teams: Row[];
  players: Row[];
  news_articles: Row[];
};

const source = seed as unknown as Seed;
const countryByTeamName = new Map(
  Object.entries(teamCountries as Record<string, string>),
);
const normalizeExactTeamCountryName = (name: string) =>
  name
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
const normalizeTeamCountryName = (name: string) =>
  name
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\b(?:iqoo|gosolo|team|esports?|gaming|official)\b/g, "")
    .replace(/[^a-z0-9]/g, "");
const exactTeamCountriesByName = new Map<string, Set<string>>();
for (const [teamName, country] of countryByTeamName) {
  const key = normalizeExactTeamCountryName(teamName);
  const countries = exactTeamCountriesByName.get(key) ?? new Set<string>();
  countries.add(country);
  exactTeamCountriesByName.set(key, countries);
}
const normalizedTeamCountries = new Map<string, Set<string>>();
for (const [teamName, country] of countryByTeamName) {
  const key = normalizeTeamCountryName(teamName);
  const countries = normalizedTeamCountries.get(key) ?? new Set<string>();
  countries.add(country);
  normalizedTeamCountries.set(key, countries);
}
const pubgmOfficialCountryByTeamName = new Map<string, Set<string>>();
for (const team of (
  pubgmOfficialAssets as { teams: { name: string; country: string }[] }
).teams) {
  if (!team.name || !team.country) continue;
  const key = normalizeTeamCountryName(team.name);
  const countries =
    pubgmOfficialCountryByTeamName.get(key) ?? new Set<string>();
  countries.add(team.country);
  pubgmOfficialCountryByTeamName.set(key, countries);
}

export function getTeamCountry(
  name?: string,
  fallback?: string,
): string | undefined {
  if (!name) return fallback || undefined;
  const exactCountries = exactTeamCountriesByName.get(
    normalizeExactTeamCountryName(name),
  );
  if (exactCountries?.size === 1) return [...exactCountries][0];
  const normalizedCountries = normalizedTeamCountries.get(
    normalizeTeamCountryName(name),
  );
  if (normalizedCountries?.size === 1) return [...normalizedCountries][0];
  const officialCountries = pubgmOfficialCountryByTeamName.get(
    normalizeTeamCountryName(name),
  );
  if (officialCountries?.size === 1) return [...officialCountries][0];
  return fallback || undefined;
}
const text = (value: unknown, fallback = "") =>
  typeof value === "string" ? value : fallback;
const number = (value: unknown, fallback = 0) =>
  typeof value === "number" ? value : fallback;
const json = (value: unknown): Row[] => {
  if (Array.isArray(value)) return value as Row[];
  if (typeof value !== "string") return [] as Row[];
  try {
    const parsed: unknown = JSON.parse(value);
    return Array.isArray(parsed) ? (parsed as Row[]) : [];
  } catch {
    return [] as Row[];
  }
};
const label = (value: unknown) =>
  text(value)
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
const mark = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 3)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

const MONTHS: Record<string, number> = {
  jan: 0,
  feb: 1,
  mar: 2,
  apr: 3,
  may: 4,
  jun: 5,
  jul: 6,
  aug: 7,
  sep: 8,
  oct: 9,
  nov: 10,
  dec: 11,
};

const parseWeekRange = (
  week: string,
  year: number,
): { start: string; end: string } | null => {
  const m = week.match(/(\w{3,})\s+(\d{1,2})\s*[–-]\s*(\w{3,})\s+(\d{1,2})/);
  if (!m) return null;
  const [, sm, sd, em, ed] = m;
  const sMonth = MONTHS[sm.toLowerCase().slice(0, 3)];
  const eMonth = MONTHS[em.toLowerCase().slice(0, 3)];
  if (sMonth === undefined || eMonth === undefined) return null;
  const start = new Date(Date.UTC(year, sMonth, Number(sd)));
  const end = new Date(Date.UTC(year, eMonth, Number(ed)));
  return {
    start: start.toISOString().slice(0, 10),
    end: end.toISOString().slice(0, 10),
  };
};

const formatDateLabel = (start: string, end?: string): string => {
  const fmt = (v: string, withYear: boolean) => {
    const d = new Date(`${v}T00:00:00Z`);
    if (!Number.isFinite(d.getTime())) return v;
    return new Intl.DateTimeFormat("en", {
      month: "short",
      day: "numeric",
      ...(withYear ? { year: "numeric" } : {}),
      timeZone: "UTC",
    }).format(d);
  };
  if (!end) return fmt(start, true);
  const sd = new Date(`${start}T00:00:00Z`);
  const ed = new Date(`${end}T00:00:00Z`);
  if (!Number.isFinite(sd.getTime()) || !Number.isFinite(ed.getTime()))
    return `${start} – ${end}`;
  return `${fmt(start, false)}–${fmt(end, true)}`;
};

export const currentTournaments: Tournament[] = source.tournaments
  .filter((row) => text(row.source_url))
  .map((row) => {
    const status = text(row.status);
    const stages = json(row.stages);
    const endDate = text(row.end_date);
    const startDate = text(row.start_date);
    const formatDate = (d: string) => {
      const date = new Date(d);
      return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      });
    };
    return {
      id: text(row.id),
      name: text(row.name, "Untitled tournament"),
      game: text(row.game, "BGMI"),
      date: `${formatDate(startDate)}${endDate ? ` – ${formatDate(endDate)}` : ""}`,
      startDate,
      endDate,
      location: text(row.location, "India"),
      prize: text(row.prize_pool, "Not announced"),
      status:
        status === "ongoing" || status === "live"
          ? "Live now"
          : status === "upcoming"
            ? "Upcoming"
            : "Completed",
      asOf:
        status === "ongoing" || status === "live"
          ? `Live · ${formatDate(endDate || startDate)}`
          : `Completed · ${formatDate(endDate || startDate)}`,
      lastVerifiedAt: text(row.updated_date) || text(row.created_date),
      dataStatus:
        status === "ongoing" || status === "live"
          ? "partially_verified"
          : "verified",
      dataNotes: text(row.dataNotes, text(row.description)),
      color: "rose",
      sourceUrl: text(row.source_url),
      sourceLabel: text(row.source_name, "CORE Esports archive"),
      description: text(row.description, text(row.name)),
      mark: mark(text(row.name)),
      logoUrl: text(row.logo_url) || undefined,
      organizer: text(row.organizer, "CORE Esports"),
      format: text(row.format_overview, text(row.format, "Tournament")),
      formatDetail: text(row.format_overview, text(row.description)),
      broadcast: text(row.broadcast, "Details to be announced"),
      teams: number(row.max_teams),
      stages: stages.length,
      matches: number(row.matches) || undefined,
      tier: text(row.tier, "A-Tier"),
      season: text(row.start_date).slice(0, 4),
      competitionMode: "Squads TPP",
      eventType: "LAN",
      archiveSeries: text(row.archive_series),
      editionLabel: text(row.edition_label),
    };
  });

export type CurrentTeam = {
  id: string;
  name: string;
  game: string;
  region: string;
  country?: string;
  points: number;
  rank: number;
  trend: string;
  initials: string;
  accent: string;
  highlights: string[];
  logoUrl?: string;
};

const teamId = (row: Row) => {
  const id = text(row.id);
  if (id) return id;
  return `seed-${text(row.name)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")}`;
};

export const currentTeams: CurrentTeam[] = (() => {
  const byId = new Map<string, CurrentTeam>();
  for (const row of [...source.teams].sort(
    (left, right) => number(right.total_points) - number(left.total_points),
  )) {
    const name = text(row.name, "Unknown team");
    const item: CurrentTeam = {
      id: teamId(row),
      name,
      game: text(row.game, "BGMI"),
      region: text(row.region, "India"),
      country: getTeamCountry(name, text(row.country) || undefined),
      points: number(row.total_points),
      rank: 0,
      trend: "—",
      initials: mark(name).slice(0, 3),
      accent: "rose",
      highlights: [],
      logoUrl: text(row.logo_url) || undefined,
    };
    if (!byId.has(item.id)) byId.set(item.id, item);
  }
  return [...byId.values()].map((item, index) => ({
    ...item,
    rank: index + 1,
  }));
})();

const playerLogoMap: Record<string, string> = {
  "3more": "/images/players/3More.png",
  aadii: "/images/players/AADII.png",
  aaru: "/images/players/aaru.png",
  aimgodd: "/images/players/Aimgodd.png",
  ak: "/images/players/akop.png",
  akop: "/images/players/akop.png",
  aquanox: "/images/players/AQUANOX.png",
  arjun: "/images/players/ARJUN.png",
  attanki: "/images/players/attanki.png",
  bay: "/images/players/BAY.png",
  beast: "/images/players/BEAST.png",
  ceolater: "/images/players/CEOLATER.png",
  deltapg: "/images/players/DELTAPG.png",
  destro: "/images/players/DESTRO.png",
  devotee: "/images/players/DEVOTEE.png",
  dok: "/images/players/DOK.png",
  dokc: "/images/players/DOKC.png",
  dragonop: "/images/players/DRAGONOP.png",
  east: "/images/players/EAST.png",
  falak: "/images/players/FALAK.png",
  favian: "/images/players/FAVIAN.png",
  frentzy: "/images/players/Frentzy.png",
  fury: "/images/players/FURY.png",
  goblin: "/images/players/pubgm-official/101198.webp",
  godladmino: "/images/players/GodlAdmino.png",
  godlgodzz: "/images/players/GodlGodzz.png",
  godlmanya: "/images/players/GodlManya.png",
  saumay: "/images/players/GodlSaumay.png",
  godlsaumay: "/images/players/GodlSaumay.png",
  spower: "/images/players/GodlSpower.png",
  godlspower: "/images/players/GodlSpower.png",
  gravitygod: "/images/players/GRAVITY.png",
  gravity: "/images/players/GRAVITY.png",
  gravityjod: "/images/players/GRAVITY.png",
  hamsig: "/images/players/HAMSIG.png",
  harsh: "/images/players/HARSH.png",
  henry: "/images/players/HENRY.png",
  heroo: "/images/players/HEROO.png",
  hunterz: "/images/players/HUNTERZ.png",
  huzaifa: "/images/players/HUZAIFA.png",
  hydro: "/images/players/HYDRO.png",
  hyunbin: "/images/players/HYUNBIN.png",
  iq: "/images/players/IQ.png",
  jelly: "/images/players/JELLY.png",
  jiggl3: "/images/players/JIGGL3.png",
  joker: "/images/players/pubgm-official/101200.webp",
  jokerr: "/images/players/pubgm-official/101200.webp",
  jonathan: "/images/players/Jonathan.png",
  juicy: "/images/players/JUICY.png",
  justin: "/images/players/JUSTIN.png",
  kamikaze: "/images/players/KAMIKAZE.png",
  kecth: "/images/players/Kecth.png",
  kiolmao: "/images/players/KioLmao.png",
  knowme: "/images/players/KNOWME.png",
  kratos: "/images/players/KRATOS.png",
  legit: "/images/players/pubgm-official/101199.webp",
  levii: "/images/players/LEVII.png",
  lingsha: "/images/players/LINGSHA.png",
  lost: "/images/players/LOST.png",
  loxy: "/images/players/Loxy.png",
  mafia: "/images/players/MAFIA.png",
  mafia36: "/images/players/MAFIA36.png",
  morman: "/images/players/MORMAN.png",
  nakul: "/images/players/pubgm-official/101197.webp",
  neyo: "/images/players/NEYO.png",
  ninjaboi: "/images/players/NINJABOI.png",
  ninjajod: "/images/players/Ninja Jod.png",
  nofear: "/images/players/NOFEAR.png",
  nolbu: "/images/players/Nolbu.png",
  osal: "/images/players/OSAL.png",
  owais: "/images/players/OWAIS.png",
  pain09: "/images/players/PAIN09.png",
  painislive: "/images/players/PAINISLIVE.png",
  paraboy: "/images/players/PARABOY.png",
  paritosh: "/images/players/PARITOSH.png",
  phoenix: "/images/players/PHOENIX.png",
  prem: "/images/players/PREM.png",
  punkk: "/images/players/PUNKK.png",
  qxzz: "/images/players/QXZZ.png",
  qzz: "/images/players/QZZ.png",
  refus: "/images/players/REFUS.png",
  reiji: "/images/players/Reiji.png",
  revo: "/images/players/Revo.png",
  ripsevinnn: "/images/players/RIPSEVINNN.png",
  rosemary: "/images/players/Rosemary.png",
  sarang: "/images/players/Sarang.png",
  saumraj: "/images/players/SAUMRAJ.png",
  scaryjod: "/images/players/scaryjod.png",
  shanz: "/images/players/SHANZ.png",
  shubh: "/images/players/SHUBH.png",
  skipz: "/images/players/SKIPZ.png",
  sky: "/images/players/SKY.png",
  sleepy: "/images/players/Sleepy.png",
  slug: "/images/players/SLUG.png",
  smile: "/images/players/Smile.png",
  smoker46: "/images/players/SMOKER46.png",
  snowjod: "/images/players/SNOWJOD.png",
  soez: "/images/players/SOEZ.png",
  solkay: "/images/players/SOLKAY.png",
  spraygod: "/images/players/SPRAYGOD.png",
  suk: "/images/players/SUK.png",
  suki: "/images/players/SUKI.png",
  t24op: "/images/players/T24Op.png",
  taurus: "/images/players/TAURUS.png",
  termi: "/images/players/TERMI.png",
  thunder: "/images/players/pubgm-official/101201.webp",
  ternyk: "/images/players/TernyK.png",
  tizi: "/images/players/TIZI.png",
  top: "/images/players/TOP.png",
  trace: "/images/players/Trace.png",
  venom: "/images/players/VENOM.png",
  viper: "/images/players/VIPER.png",
  wizzgod: "/images/players/wizzgod.png",
  xzy: "/images/players/XZY.png",
  zap: "/images/players/ZAP.png",
  zyol: "/images/players/ZYOL.png",
};

function normalizeIgn(value: unknown) {
  return text(value)
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

export function getCurrentPlayerImage(name?: string) {
  if (!name) return undefined;
  return playerLogoMap[normalizeIgn(name)];
}

export type CurrentPlayer = {
  id: string;
  ign: string;
  realName?: string;
  teamId?: string;
  role?: string;
  logoUrl?: string;
};

export const currentPlayers: CurrentPlayer[] = source.players.map((row) => {
  const ign = text(row.ign, "Unknown player");
  return {
    id: text(row.id),
    ign,
    realName: text(row.real_name) || undefined,
    teamId: text(row.team_id) || undefined,
    role: text(row.role) || undefined,
    logoUrl:
      playerLogoMap[normalizeIgn(ign)] ||
      (text(row.photo_url).startsWith("https://") ||
      text(row.photo_url).startsWith("/")
        ? text(row.photo_url)
        : undefined),
  };
});

// ---------------------------------------------------------------------------
// Rich data extraction from current-seed.json JSON string fields
// ---------------------------------------------------------------------------

const parsePlacementPoints = (rulesText: string): Record<string, number> => {
  const points: Record<string, number> = {};
  // Split by comma to handle each placement rule independently.
  const parts = rulesText.split(/,|\.|\n/);
  for (const part of parts) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    // Match range first: "7th-8th 1", "9th-16th 0", "7th-8th=1"
    const rangeMatch = trimmed.match(
      /(\d+)(?!\d)(?:st|nd|rd|th)?(?:\s*place)?\s*[-–—]\s*(\d+)(?!\d)(?:st|nd|rd|th)?\s*[=:]?\s*(\d+)(?!\d)(?:\s*pts?)?$/i,
    );
    if (rangeMatch) {
      const start = Number(rangeMatch[1]);
      const end = Number(rangeMatch[2]);
      const value = Number(rangeMatch[3]);
      for (let r = start; r <= end; r++) points[String(r)] = value;
      continue;
    }
    // Match single: "1st 10", "1st=10", "1st place 10", "1st 10 pts"
    const singleMatch = trimmed.match(
      /(\d+)(?!\d)(?:st|nd|rd|th)?(?:\s*place)?\s*[=:]?\s*(\d+)(?!\d)(?:\s*pts?)?$/i,
    );
    if (singleMatch) {
      const rank = Number(singleMatch[1]);
      const value = Number(singleMatch[2]);
      points[String(rank)] = value;
    }
  }
  return points;
};

const parseScoringRules = (rulesText: string): TournamentScoringRules => {
  const placementPoints = parsePlacementPoints(rulesText);
  let eliminationPointsPerFinish = 0;
  const elimMatch = rulesText.match(
    /each elimination (?:gives|is|worth|worths?)\s*(\d+)\s*point/i,
  );
  if (elimMatch) eliminationPointsPerFinish = Number(elimMatch[1]);
  else {
    const elimMatch2 = rulesText.match(/elimination points?\s*:?\s*(\d+)/i);
    if (elimMatch2) eliminationPointsPerFinish = Number(elimMatch2[1]);
  }
  let tieBreakers: NonNullable<TournamentScoringRules["tieBreakers"]> = [
    "wins",
    "placementPoints",
    "eliminations",
  ];
  const tbMatch = rulesText.match(/tiebreaker[s?]?:?\s*([^.]+)/i);
  if (tbMatch) {
    const tbText = tbMatch[1].toLowerCase();
    tieBreakers = [];
    if (tbText.includes("wwcd") || tbText.includes("wins"))
      tieBreakers.push("wins");
    if (tbText.includes("placement")) tieBreakers.push("placementPoints");
    if (tbText.includes("elimination")) tieBreakers.push("eliminations");
    if (
      tbText.includes("head-to-head") ||
      tbText.includes("head to head") ||
      tbText.includes("last match")
    )
      tieBreakers.push("lastMatchHeadToHead");
    if (tieBreakers.length === 0)
      tieBreakers = ["wins", "placementPoints", "eliminations"];
  }
  const notesMatch = rulesText.match(/notes?:\s*(.+)/i);
  return {
    eliminationPointsPerFinish,
    placementPointsByRank: placementPoints,
    tieBreakers,
    notes: notesMatch ? notesMatch[1].trim() : undefined,
  };
};

const parseSurvivalSeconds = (value: string): number | undefined => {
  const match = value.match(/^(\d+):(\d{2})$/);
  if (!match) return undefined;
  return Number(match[1]) * 60 + Number(match[2]);
};

const currentTournamentAwards: Record<string, TournamentAward[]> = {};
const currentTournamentPlayerStats: Record<string, TournamentPlayerStat[]> = {};
const currentTournamentScoringRules: Record<string, TournamentScoringRules> =
  {};
const currentTournamentSchedules: Record<string, TournamentScheduleStage[]> =
  {};
const currentTournamentPrizes: Record<string, TournamentPrize[]> = {};
const currentTournamentStandings: Record<string, TournamentStanding[]> = {};
const currentTournamentStageStandings: Record<
  string,
  Array<{
    stage: string;
    standings: TournamentStanding[];
  }>
> = {};
const currentTournamentMatches: Record<string, TournamentMatchRecord[]> = {};
const currentMatchResults: Record<string, TournamentMatchTeamResult[]> = {};

// Player career stats aggregation across all tournaments
interface PlayerCareerStats {
  playerName: string;
  totalMatches: number;
  totalFinishes: number;
  totalKnocks: number;
  totalHeadshots: number;
  totalGrenadeFinishes: number;
  avgSurvivalSeconds: number;
  avgFinishesPerMatch: number;
  avgKnocksPerMatch: number;
  tournamentsPlayed: number;
  tournamentNames: string[];
  teamNames: string[];
  bestFinish: number | null;
  bestTournament: string | null;
}

const currentPlayerCareerStats: Record<string, PlayerCareerStats> = {};

for (const row of source.tournaments) {
  const id = text(row.id);
  if (!id) continue;

  // Awards
  const awardRows = json(row.awards);
  if (awardRows.length > 0) {
    currentTournamentAwards[id] = awardRows.map((a) => ({
      award: text(a.title),
      player: text(a.player) || undefined,
      team: text(a.team) || undefined,
      prize: text(a.inr) || text(a.usd) || undefined,
    }));
  }

  // Player stats from rankings
  const rankingRows = json(row.rankings);
  if (rankingRows.length > 0) {
    const byPlayer = new Map<string, TournamentPlayerStat>();
    for (const ranking of rankingRows) {
      const entries = json(ranking.entries);
      for (const entry of entries) {
        const playerName = text(entry.player);
        const teamName = text(entry.team);
        if (!playerName) continue;
        const existing = byPlayer.get(playerName);
        const survival = parseSurvivalSeconds(text(entry.avgSurvival || ""));
        if (existing) {
          existing.finishes += Number(entry.finishes) || 0;
          existing.knocks =
            (existing.knocks ?? 0) + (Number(entry.knocks) || 0);
          if (survival) existing.averageSurvivalSeconds = survival;
          existing.matches += 1;
        } else {
          byPlayer.set(playerName, {
            playerName,
            teamName: teamName,
            matches: 1,
            finishes: Number(entry.finishes) || 0,
            knocks: Number(entry.knocks) || undefined,
            averageSurvivalSeconds: survival,
          });
        }
      }
    }
    currentTournamentPlayerStats[id] = [...byPlayer.values()];

    // Aggregate into career stats
    for (const stat of byPlayer.values()) {
      const existing = currentPlayerCareerStats[stat.playerName];
      const tournamentName = text(row.name);
      if (existing) {
        existing.totalMatches += stat.matches;
        existing.totalFinishes += stat.finishes;
        existing.totalKnocks += stat.knocks ?? 0;
        if (stat.averageSurvivalSeconds) {
          const totalSurvival =
            existing.avgSurvivalSeconds *
              (existing.totalMatches - stat.matches) +
            stat.averageSurvivalSeconds * stat.matches;
          existing.avgSurvivalSeconds = totalSurvival / existing.totalMatches;
        }
        existing.tournamentsPlayed += 1;
        existing.tournamentNames.push(tournamentName);
        existing.teamNames.push(stat.teamName ?? "Unknown");
      } else {
        currentPlayerCareerStats[stat.playerName] = {
          playerName: stat.playerName,
          totalMatches: stat.matches,
          totalFinishes: stat.finishes,
          totalKnocks: stat.knocks ?? 0,
          totalHeadshots: 0,
          totalGrenadeFinishes: 0,
          avgSurvivalSeconds: stat.averageSurvivalSeconds ?? 0,
          avgFinishesPerMatch:
            stat.matches > 0 ? stat.finishes / stat.matches : 0,
          avgKnocksPerMatch:
            stat.matches > 0 ? (stat.knocks ?? 0) / stat.matches : 0,
          tournamentsPlayed: 1,
          tournamentNames: [tournamentName],
          teamNames: [stat.teamName ?? "Unknown"],
          bestFinish: stat.finishes > 0 ? 1 : null,
          bestTournament: tournamentName,
        };
      }
    }
  }

  // Scoring rules
  const rulesText = text(row.rules);
  if (rulesText) {
    currentTournamentScoringRules[id] = parseScoringRules(rulesText);
  }

  // Schedules from stages
  const stageRows = json(row.stages);
  if (stageRows.length > 0) {
    currentTournamentSchedules[id] = stageRows.map((s) => ({
      stage: text(s.name),
      startDate: "",
      endDate: undefined,
      dateLabel: undefined,
      detail: text(s.summary),
    }));
  }

  // Calendar dates from stages (match calendar labels to stage names)
  const calendarEntries = json(row.calendar);
  const year = Number(text(row.start_date).slice(0, 4)) || 2026;
  if (calendarEntries.length > 0 && currentTournamentSchedules[id]) {
    const calByLabel = new Map(
      calendarEntries
        .filter((e) => text(e.label))
        .map((e) => [text(e.label).toLowerCase(), text(e.week)]),
    );
    const schedules = currentTournamentSchedules[id];
    for (const s of schedules) {
      const stageName = s.stage.toLowerCase();
      let matchedWeek: string | undefined;
      for (const [calLabel, week] of calByLabel) {
        if (stageName.startsWith(calLabel)) {
          matchedWeek = week;
          break;
        }
        // Handle "Upper / Lower Brackets" -> "Upper Bracket" / "Lower Bracket"
        if (calLabel.includes("/")) {
          const calParts = calLabel.split(/\s*[/]\s*/);
          const stageFirstWord = stageName.split(/\s+/)[0];
          if (
            calParts.some(
              (p) =>
                stageName.startsWith(p.trim()) ||
                (p.trim().length > stageFirstWord.length &&
                  p.trim().startsWith(stageFirstWord)),
            )
          ) {
            matchedWeek = week;
            break;
          }
        }
      }
      if (matchedWeek) {
        const dates = parseWeekRange(matchedWeek, year);
        if (dates) {
          s.startDate = dates.start;
          s.endDate = dates.end;
          s.dateLabel = formatDateLabel(dates.start, dates.end);
        }
      }
    }
  }

  // Prizes from prize_breakdown
  const prizeRows = json(row.prize_breakdown);
  if (prizeRows.length > 0) {
    currentTournamentPrizes[id] = prizeRows.map((p) => ({
      place: `${text(p.placement)} · ${text(p.team)}`,
      amount: text(p.inr) || text(p.usd) || "Not announced",
    }));
  }

  // Standings from stage results
  const allStandings: TournamentStanding[] = [];
  const stageStandingsList: Array<{
    stage: string;
    standings: TournamentStanding[];
  }> = [];
  for (const stage of stageRows) {
    const stageStandingsRaw = stage.standings;
    if (!stageStandingsRaw) continue;
    const stageStandings =
      typeof stageStandingsRaw === "string"
        ? JSON.parse(stageStandingsRaw)
        : stageStandingsRaw;
    if (!Array.isArray(stageStandings)) continue;
    const parsed: TournamentStanding[] = [];
    for (const entry of stageStandings) {
      const standing: TournamentStanding = {
        rank: Number(entry.placement) || 0,
        name: text(entry.fullTeam || entry.team),
        points: Number(entry.points) || undefined,
        wins: Number(entry.wwcd) || undefined,
        placementPoints: Number(entry.placementPoints) || undefined,
        eliminations: Number(entry.elimins) || undefined,
        matchesPlayed: Number(entry.matches) || undefined,
      };
      parsed.push(standing);
      allStandings.push(standing);
    }
    if (parsed.length > 0) {
      stageStandingsList.push({
        stage: text(stage.name),
        standings: parsed.sort((a, b) => a.rank - b.rank),
      });
    }
  }
  if (allStandings.length > 0) {
    // Deduplicate by team name, keeping the best (lowest) rank
    const byName = new Map<string, TournamentStanding>();
    for (const standing of allStandings) {
      const existing = byName.get(standing.name);
      if (!existing || standing.rank < existing.rank) {
        byName.set(standing.name, standing);
      }
    }
    currentTournamentStandings[id] = [...byName.values()].sort(
      (a, b) => a.rank - b.rank,
    );
  }
  if (stageStandingsList.length > 0) {
    currentTournamentStageStandings[id] = stageStandingsList;
  }

  // Matches from match data
  const matchRows = json(row.matches);
  if (matchRows.length > 0) {
    currentTournamentMatches[id] = matchRows.map((m) => ({
      id: text(m.id),
      matchNumber: Number(m.match_number) || 0,
      date: text(m.scheduled_time || m.created_date).slice(0, 10),
      map: text(m.map),
      stage: text(m.stage),
      group: text(m.group_name) || undefined,
      teamResults: [],
    }));
  }

  // Match results from match_results
  const resultRows = json(row.match_results);
  if (resultRows.length > 0) {
    for (const result of resultRows) {
      const matchId = text(result.match_id);
      if (!matchId) continue;
      const teamResult: TournamentMatchTeamResult = {
        teamName: text(result.team_name) || text(result.team_id) || "Unknown",
        placement: Number(result.placement) || 0,
        wwcd: (Number(result.wins_count) || 0) > 0,
        eliminations: Number(result.kill_points) || 0,
        placementPoints: Number(result.placement_points) || 0,
        totalPoints: Number(result.total_points) || 0,
      };
      if (!currentMatchResults[matchId]) currentMatchResults[matchId] = [];
      currentMatchResults[matchId].push(teamResult);
    }
    // Attach results to matches
    const matches = currentTournamentMatches[id];
    if (matches) {
      for (const match of matches) {
        const results = currentMatchResults[match.id];
        if (results)
          match.teamResults = results.sort((a, b) => a.placement - b.placement);
      }
    }
  }
}

export {
  currentTournamentAwards,
  currentTournamentPlayerStats,
  currentTournamentScoringRules,
  currentTournamentSchedules,
  currentTournamentPrizes,
  currentTournamentStandings,
  currentTournamentStageStandings,
  currentTournamentMatches,
  currentMatchResults,
  currentPlayerCareerStats,
};
export type { PlayerCareerStats };

// Map current-seed.json UUID → tournament name for cross-referencing with
// published (stable-ID) tournaments in data.ts.
export const currentTournamentNames: Record<string, string> = {};
for (const row of source.tournaments) {
  const id = text(row.id);
  if (id) currentTournamentNames[id] = text(row.name);
}

export const currentArticles = source.news_articles.map((row) => ({
  id: text(row.id),
  title: text(row.title, "CORE Esports update"),
  category: label(row.category || "news"),
  date: text(row.created_date).slice(0, 10),
  readTime: "3 min read",
  summary: text(row.summary, text(row.content).slice(0, 180)),
  sourceUrl: text(row.source_url),
  sourceLabel: text(row.source_name, "CORE Esports"),
}));

export const currentEvents = currentTournaments.map((tournament) => ({
  id: tournament.id,
  day: tournament.startDate?.slice(8, 10) || "—",
  month: tournament.startDate?.slice(5, 7) || "—",
  title: tournament.name,
  meta: `${tournament.game} · ${tournament.status}`,
  sourceUrl: tournament.sourceUrl,
}));
