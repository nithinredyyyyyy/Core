import seed from "./current-seed.json" with { type: "json" };
import type { Tournament } from "./tournament-types.ts";

type Row = Record<string, unknown>;
type Seed = {
  tournaments: Row[];
  teams: Row[];
  players: Row[];
  news_articles: Row[];
};

const source = seed as unknown as Seed;
const text = (value: unknown, fallback = "") =>
  typeof value === "string" ? value : fallback;
const number = (value: unknown, fallback = 0) =>
  typeof value === "number" ? value : fallback;
const json = (value: unknown) => {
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

export const currentTournaments: Tournament[] = source.tournaments
  .filter((row) => text(row.source_url))
  .map((row) => {
    const status = text(row.status);
    const stages = json(row.stages);
    return {
      id: text(row.id),
      name: text(row.name, "Untitled tournament"),
      game: text(row.game, "BGMI"),
      date: `${text(row.start_date)}${row.end_date ? ` – ${text(row.end_date)}` : ""}`,
      startDate: text(row.start_date),
      endDate: text(row.end_date),
      location: text(row.location, "India"),
      prize: text(row.prize_pool, "TBA"),
      status:
        status === "ongoing"
          ? "Live now"
          : status === "upcoming"
            ? "Upcoming"
            : "Completed",
      color: "rose",
      sourceUrl: text(row.source_url, "#"),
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
      tier: text(row.tier, "A-Tier"),
      season: text(row.start_date).slice(0, 4),
      competitionMode: "Squads TPP",
      eventType: "LAN",
    };
  });

export type CurrentTeam = {
  id: string;
  name: string;
  game: string;
  region: string;
  points: number;
  rank: number;
  trend: string;
  initials: string;
  accent: string;
  highlights: string[];
  logoUrl?: string;
};

export const currentTeams: CurrentTeam[] = [...source.teams]
  .sort((left, right) => number(right.total_points) - number(left.total_points))
  .map((row, index) => {
    const name = text(row.name, "Unknown team");
    return {
      id: text(row.id),
      name,
      game: text(row.game, "BGMI"),
      region: text(row.region, "India"),
      points: number(row.total_points),
      rank: index + 1,
      trend: "—",
      initials: mark(name).slice(0, 3),
      accent: "rose",
      highlights: [],
      logoUrl: text(row.logo_url) || undefined,
    };
  });

const playerLogoMap: Record<string, string> = {
  "3more": "/images/players/3More.png",
  aadii: "/images/players/AADII.png",
  aaru: "/images/players/aaru.png",
  aimgodd: "/images/players/Aimgodd.png",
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
  goblin: "/images/players/GOBLIN.png",
  godladmino: "/images/players/GodlAdmino.png",
  godlgodzz: "/images/players/GodlGodzz.png",
  godlmanya: "/images/players/GodlManya.png",
  godlsaumay: "/images/players/GodlSaumay.png",
  godlspower: "/images/players/GodlSpower.png",
  gravity: "/images/players/GRAVITY.png",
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
  jokerr: "/images/players/Jokerr.png",
  jonathan: "/images/players/Jonathan.png",
  juicy: "/images/players/JUICY.png",
  justin: "/images/players/JUSTIN.png",
  kamikaze: "/images/players/KAMIKAZE.png",
  kecth: "/images/players/Kecth.png",
  kiolmao: "/images/players/KioLmao.png",
  knowme: "/images/players/KNOWME.png",
  kratos: "/images/players/KRATOS.png",
  legit: "/images/players/LEGIT.png",
  levii: "/images/players/LEVII.png",
  lingsha: "/images/players/LINGSHA.png",
  lost: "/images/players/LOST.png",
  loxy: "/images/players/Loxy.png",
  mafia: "/images/players/MAFIA.png",
  mafia36: "/images/players/MAFIA36.png",
  morman: "/images/players/MORMAN.png",
  nakul: "/images/players/NAKUL.png",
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
  ternyk: "/images/players/TernyK.png",
  thunder: "/images/players/THUNDER.png",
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
    logoUrl: playerLogoMap[normalizeIgn(ign)] || undefined,
  };
});

export const currentArticles = source.news_articles.map((row) => ({
  id: text(row.id),
  title: text(row.title, "CORE Esports update"),
  category: label(row.category || "news"),
  date: text(row.created_date).slice(0, 10),
  readTime: "3 min read",
  summary: text(row.summary, text(row.content).slice(0, 180)),
  sourceUrl: text(row.source_url, "#"),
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
