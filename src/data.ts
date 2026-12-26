import tournamentUpdateFile from "./data/tournament-updates.json" with { type: "json" };
import currentKieTeamRankings from "./data/kie-team-rankings.json" with { type: "json" };
import { aggregateTournamentStandings } from "./data/tournament-statistics.ts";
import type {
  Tournament,
  TournamentAward,
  TournamentMatchCoverage,
  TournamentMatchRecord,
  TournamentMatchTeamResult,
  TournamentNewsReference,
  TournamentPlayerStat,
  TournamentParticipant,
  TournamentPrize,
  TournamentRoster,
  TournamentScoringRules,
  TournamentScheduleStage,
  TournamentStanding,
  TournamentUpdate,
  PlayerCareerStats,
} from "./data/tournament-types.ts";
import {
  currentArticles,
  currentEvents,
  getTeamCountry,
  currentTeams,
  currentTournaments,
  currentTournamentAwards,
  currentTournamentPlayerStats,
  currentTournamentScoringRules,
  currentTournamentSchedules,
  currentTournamentPrizes,
  currentTournamentStandings,
  currentTournamentStageStandings,
  currentTournamentNames,
  currentTournamentMatches,
  currentMatchResults,
  currentPlayerCareerStats,
} from "./data/current.ts";

export type {
  Tournament,
  TournamentAward,
  TournamentMatchCoverage,
  TournamentMatchRecord,
  TournamentMatchTeamResult,
  TournamentNewsReference,
  TournamentPlayerMatchStat,
  TournamentPlayerStat,
  TournamentPrize,
  TournamentScoringRules,
  TournamentScheduleStage,
  TournamentStanding,
  TournamentStatus,
  TournamentUpdate,
  TournamentVerificationStatus,
  TournamentSeed,
  TournamentProgressionRule,
  TournamentAdvancement,
  ProgressionConditionType,
} from "./data/tournament-types.ts";
export type Team = {
  id: string;
  name: string;
  game: string;
  region: string;
  country?: string;
  points: number;
  rank: number;
  kieRanked?: boolean;
  trend: string;
  initials: string;
  accent: string;
  highlights: string[];
  logoUrl?: string;
  earnings?: number;
};
export type Article = {
  id: string;
  title: string;
  category: string;
  date: string;
  readTime: string;
  summary: string;
  content?: string;
  sourceUrl: string;
  sourceLabel: string;
};
export type Event = {
  id: string;
  day: string;
  month: string;
  title: string;
  meta: string;
  sourceUrl: string;
};
export type {
  TournamentParticipant,
  TournamentRoster,
} from "./data/tournament-types.ts";

export const dataCheckedAt = "Dec 19, 2026";
export const rankingUpdatedAt = "Oct 18, 2026";

const amaze = "https://esportsamaze.com";
const esportStats = "https://esportstats.in";
const charts = "https://escharts.com/upcoming-tournaments/bgmi";
const liquipedia = "https://liquipedia.net/pubgmobile";

export const sourceUrls = { amaze, esportStats, charts, liquipedia };

export const sourceLinks = [
  {
    label: "eSportsAmaze",
    url: `${amaze}/bgmi/tournaments/chennai-esports-global-championship-2026`,
  },
  { label: "eSportStats", url: `${esportStats}/` },
  { label: "Esports Charts", url: charts },
  { label: "Liquipedia", url: `${liquipedia}/Battlegrounds_Mobile_India` },
];

const zipTournaments: Tournament[] = [
  {
    id: "cegc-2025",
    name: "Chennai Esports Global Championship 2025",
    game: "BGMI",
    date: "Nov 14–16, 2025",
    location: "Jawaharlal Nehru Indoor Stadium, Chennai",
    prize: "₹50,00,000",
    status: "Completed",
    color: "rose",
    mark: "CEGC",
    logoUrl: "/images/CEGC.png",
    editionLabel: "CEGC 2025",
    archiveSeries: "CEGC",
    archiveYear: "2025",
    isArchiveEdition: true,
    organizer: "Skyesports · Sports Development Authority of Tamil Nadu",
    format: "24-team semi-finals · 16-team Grand Finals · 5 stages",
    formatDetail:
      "The BGMI competition ran through open and closed qualifiers, semi-finals, a Last Chance Qualifier and a 16-team Grand Finals. The finals used the Smash Rule: Team SouL reached the match-point threshold and won Match 16. The 18-match finals ended after that win, with two matches unplayed.",
    broadcast: "Skyesports",
    sourceUrl: `${liquipedia}/Chennai_Esports_Global_Championship/2025`,
    sourceLabel: "Liquipedia",
    teams: 16,
    tier: "B-Tier",
    winner: "Team SouL",
    runnerUp: "True Rippers",
    thirdPlace: "Gods Reign",
    points: 162,
    stages: 5,
    matches: 16,
    season: "2025",
    competitionMode: "Squads TPP",
    eventType: "LAN",
    description:
      "The inaugural Chennai Esports Global Championship BGMI finals took place in Chennai from November 14–16, 2025. Team SouL won the ₹50 lakh event under the Smash Rule, with True Rippers second and Gods Reign third.",
  },
  {
    id: "pmgc-2026",
    name: "PUBG Mobile Global Championship 2026",
    game: "PUBG Mobile",
    date: "Nov 26 – Dec 13, 2026",
    location: "Istanbul, Turkey",
    prize: "$3,000,000",
    status: "Completed",
    asOf: "Completed · Dec 13, 2026",
    lastVerifiedAt: "2026-12-13T00:00:00.000Z",
    dataStatus: "verified",
    dataNotes:
      "Full stage standings extracted from esportsamaze.com. All 6 stages: Gauntlet Stage, Group Green, Group Stage, Group Stage 2, Semi Finals, Grand Finals. Gauntlet Stage: 16 teams, top 6 to Grand Finals (AK Gold Esports, All Gamers, 4thrives Esports, S2G Esports, Sharper Esports, Team SouL). Group Green: 16 teams, top 3 to Grand Finals (Team Flash, Old Not, eArena). Group Stage currently playing Group Red.",
    color: "lavender",
    mark: "PMGC",
    logoUrl: "/assets/tournaments/pmgc-2026.webp",
    organizer: "KRAFTON · Level Infinite",
    format: "39 Qualified Squads · Squads TPP · Grand Finals",
    formatDetail:
      "Gauntlet Stage: 16 teams compete. Top 6 qualify for Grand Finals, remaining move to Group Stage. Group Green: 16 teams compete. Top 3 qualify for Grand Finals, some move to Last Chance, rest eliminated. Group Stage: 39 teams across groups. Top teams advance through Group Stage 2, Semi Finals, and Grand Finals.",
    broadcast: "KRAFTON Esports",
    sourceUrl: `${amaze}/pubgm/tournaments/pubg-mobile-global-championship-2026`,
    sourceLabel: "eSportsAmaze",
    teams: 39,
    tier: "S-Tier",
    stages: 5,
    matches: 62,
    season: "2026",
    competitionMode: "Squads TPP",
    eventType: "LAN",
    winner: "Dplus KIA",
    runnerUp: "Gaming Stars Esports",
    thirdPlace: "Alpha7 Esports",
    description:
      "The premier global PUBG Mobile championship brings 39 teams together in Istanbul to compete for a $3 million prize pool. Nov 26 – Dec 13, 2026 at Turkcell Basketbol Gelişim Merkezi. The Gauntlet, Group Green, Group Red, Last Chance and Grand Finals are complete; Dplus KIA won the title after the Smash Rule Grand Finals.",
  },
  {
    id: "battlin-open-track-1",
    name: "Battlin Open Season 1 – Track 1",
    game: "BGMI",
    date: "Nov 15, 2026",
    location: "Online, India",
    prize: "₹5,00,000",
    teams: 16,
    stages: 1,
    matches: 6,
    winner: "Legions Officials",
    runnerUp: "Gods Omen",
    thirdPlace: "Team Elixmos",
    tier: "C-Tier",
    eventType: "Online",
    status: "Completed",
    color: "blue",
    mark: "BO",
    logoUrl: "/assets/tournaments/battlin.png",
    organizer: "Battlin",
    format: "16-team single-matchday finale",
    formatDetail:
      "Six-match finale. The champion earned a direct BGIS 2027 qualification slot; the top three and fifth-place team advanced to Track 2. Fourth-place Sky Official was disqualified.",
    broadcast: "Upthrust Esports live broadcast",
    sourceUrl: charts,
    sourceLabel: "Esports Charts",
    description:
      "Legions Officials won the 16-team Track 1 finale with 96 points. Gods Omen finished second on 65 and Team Elixmos third on 63. The event carried a ₹5 lakh prize pool and a direct BGIS 2027 slot for the champion.",
  },
  {
    id: "jioblast-gully-wars",
    name: "JioBLAST Gully Wars",
    game: "BGMI",
    date: "Nov 27–29, 2026",
    location: "Online, India",
    prize: "₹10,00,000",
    teams: 16,
    stages: 5,
    matches: 18,
    winner: "VSN Esports",
    runnerUp: "OSH Reborn",
    thirdPlace: "Rider Provider",
    tier: "B-Tier",
    eventType: "Online",
    status: "Completed",
    color: "sand",
    mark: "GW",
    logoUrl: "/assets/tournaments/jio-blast.png",
    organizer: "Jio · BLAST",
    format: "Open qualifiers · 16-team Grand Finals",
    formatDetail:
      "A 1,024-team open competition progressed through five stages. The 16-team Grand Finals played 18 matches across three days.",
    broadcast: "JioBLAST Hindi YouTube broadcast",
    sourceUrl: charts,
    sourceLabel: "Esports Charts",
    description:
      "VSN Esports won the JioBLAST Gully Wars Grand Finals with 201 points across 18 matches. OSH Reborn placed second with 179 and Rider Provider third with 149. The event was an online grassroots BGMI competition with a ₹10 lakh prize pool.",
  },
  {
    id: "battlin-open-track-2",
    name: "Battlin Open Season 1 – Track 2",
    game: "BGMI",
    date: "Nov 27–29, 2026",
    location: "Online, India",
    prize: "₹15,00,000",
    teams: 32,
    stages: 4,
    matches: 18,
    winner: "Team Tamilas",
    runnerUp: "Myth Official",
    thirdPlace: "Revenant XSpark",
    tier: "B-Tier",
    eventType: "Online",
    status: "Completed",
    color: "lavender",
    mark: "BO",
    logoUrl: "/assets/tournaments/battlin.png",
    organizer: "Battlin",
    format: "32-team qualification path · 16-team Grand Finale",
    formatDetail:
      "The 32-team field progressed through Stage, Play-ins and Last Chance Qualifier into an 18-match Grand Finale. Team Tamilas won by one point over Myth Official.",
    broadcast: "Battlin YouTube live broadcast",
    sourceUrl: charts,
    sourceLabel: "Esports Charts",
    description:
      "Team Tamilas won the 16-team Track 2 Grand Finale with 161 points, one ahead of Myth Official. Revenant XSpark finished third with 149. The ₹15 lakh prize pool included ₹4.5 lakh for the champion and a separate MVP award for Detrox.",
  },
  {
    id: "google-play-arena-2026",
    name: "Google Play Arena BGMI",
    game: "BGMI",
    date: "Dec 15–20, 2026",
    startDate: "2026-12-15",
    endDate: "2026-12-20",
    location: "Online · Mukesh Mills, Colaba, Mumbai (LAN finale)",
    prize: "₹28,00,000",
    status: "Completed",
    asOf: "18 of 18 matches complete · Dec 20, 2026",
    lastVerifiedAt: "2026-12-20T00:00:00Z",
    dataStatus: "verified",
    dataNotes:
      "Grand Finals completed after 18 matches. Orangutan won the title with 172 points.",
    winner: "Orangutan",
    runnerUp: "Team SouL",
    thirdPlace: "Revenant XSpark",
    color: "rose",
    mark: "GPA",
    logoUrl: "/assets/tournaments/google-play-arena.avif",
    organizer: "Google India · NODWIN Gaming",
    format: "16-team Grand Finals",
    formatDetail:
      "Sixteen teams play 18 matches across three days: six online matches each on Dec 15 and 16, followed by six LAN matches at Mukesh Mills, Mumbai, on Dec 20.",
    broadcast: "NODWIN Gaming · YouTube and Facebook",
    sourceUrl: `${amaze}/bgmi/tournaments/google-play-arena-bgmi/standings`,
    sourceLabel: "eSportsAmaze",
    teams: 16,
    confirmedTeams: 16,
    tier: "B-Tier",
    stages: 1,
    matches: 18,
    season: "2026",
    competitionMode: "Squads TPP",
    eventType: "Hybrid",
    description:
      "Google Play Arena’s BGMI Pro Grand Finals feature 16 teams. The Grand Finals concluded after 18 matches on Dec 20, 2026, with Orangutan winning the title with 172 points.",
  },
  {
    id: "bmic-2026",
    name: "Battlegrounds Mobile India International Cup 2026",
    game: "BGMI",
    date: "Oct 30 – Nov 1, 2026",
    location: "Sardar Vallabhbhai Patel Indoor Stadium, Mumbai",
    prize: "₹1,00,00,000",
    status: "Completed",
    color: "blue",
    mark: "BMIC",
    logoUrl: "/assets/tournaments/bmic-2026.avif",
    editionLabel: "BMIC 2026",
    archiveSeries: "BMIC",
    archiveYear: "2026",
    isArchiveEdition: true,
    organizer: "KRAFTON · Tesseract Esports",
    format: "16-team LAN · 18 matches",
    formatDetail:
      "Six teams qualified from India, five from South Korea and five from Japan. Teams played six matches per day across three matchdays.",
    broadcast: "Event concluded",
    sourceUrl: `${liquipedia}/Battlegrounds_Mobile_India_International_Cup/2026`,
    sourceLabel: "Liquipedia",
    teams: 16,
    tier: "A-Tier",
    winner: "Nongshim Redforce",
    runnerUp: "DRX",
    thirdPlace: "Dplus",
    points: 233,
    stages: 1,
    matches: 18,
    season: "2026",
    competitionMode: "Squads TPP",
    eventType: "LAN",
    description:
      "A 16-team international LAN event at Mumbai’s Sardar Vallabhbhai Patel Indoor Stadium. Nongshim RedForce claimed the title with 233 points, followed by DRX and Dplus.",
  },
  {
    id: "bmsd-2026",
    name: "Battlegrounds Mobile India ShowDown 2026",
    game: "BGMI",
    date: "Sep 22 – Oct 18, 2026",
    location: "Savaaya Convention, Hyderabad",
    prize: "₹1,00,00,000",
    status: "Completed",
    color: "rose",
    mark: "BMSD",
    logoUrl: "/assets/tournaments/bmsd-2026.avif",
    editionLabel: "BMSD 2026",
    archiveSeries: "BMSD",
    archiveYear: "2026",
    isArchiveEdition: true,
    organizer: "KRAFTON · Tesseract Esports",
    format: "48-team LAN · 8 stages",
    formatDetail:
      "Forty-eight qualified squads competed in Squads TPP across 144 matches. Team SouL won the Grand Finals with 155 points.",
    broadcast: "Event concluded",
    sourceUrl: `${liquipedia}/Battlegrounds_Mobile_India_Showdown/2026`,
    sourceLabel: "Liquipedia",
    teams: 48,
    tier: "A-Tier",
    winner: "Team SouL",
    runnerUp: "Gladiators Esports",
    thirdPlace: "Team 8BIT",
    points: 155,
    stages: 8,
    matches: 144,
    season: "3",
    competitionMode: "Squads TPP",
    eventType: "LAN",
    description:
      "Team SouL won the Grand Finals with 155 points. Gladiators Esports finished second and Team 8BIT placed third, separated by a single point.",
  },
  {
    id: "bgms-2026",
    name: "Battlegrounds Mobile India Masters Series 2026",
    game: "BGMI",
    date: "Aug 10 – Sep 6, 2026",
    location: "NODWIN Gaming Arena, Chhattarpur, New Delhi",
    prize: "₹1,00,00,000",
    status: "Completed",
    color: "sand",
    mark: "BGMS",
    logoUrl: "/assets/tournaments/bgms-2026.avif",
    editionLabel: "BGMS Season 5",
    archiveSeries: "BGMS",
    archiveYear: "2026",
    isArchiveEdition: true,
    organizer: "NODWIN Gaming",
    format: "26-team LAN · 8 stages",
    formatDetail:
      "Twenty-six qualified squads competed in Squads TPP across 162 matches. Nebula Esports won the Grand Finals with 210 points.",
    broadcast: "Event concluded",
    sourceUrl: `${liquipedia}/BGMI_Masters_Series/Season_5`,
    sourceLabel: "Liquipedia",
    teams: 26,
    tier: "B-Tier",
    winner: "Nebula Esports",
    runnerUp: "Gladiators Esports",
    thirdPlace: "Orangutan",
    points: 210,
    stages: 8,
    matches: 162,
    season: "5",
    competitionMode: "Squads TPP",
    eventType: "LAN",
    description:
      "Completed 26-team tournament. Nebula Esports finished first with 210 points, ahead of Gladiators Esports and Orangutan.",
  },
  {
    id: "bmps-2026",
    name: "Battlegrounds Mobile India Pro Series 2026",
    game: "BGMI",
    date: "May 6 – Jun 21, 2026",
    location: "Jaipur Exhibition & Convention Centre, Jaipur",
    prize: "₹4,00,00,000",
    status: "Completed",
    color: "lavender",
    mark: "BMPS",
    logoUrl: "/assets/tournaments/bmps-2026.avif",
    editionLabel: "BMPS 2026",
    archiveSeries: "BMPS",
    archiveYear: "2026",
    isArchiveEdition: true,
    organizer: "KRAFTON · NODWIN Gaming",
    format: "64-team hybrid · 8 stages",
    formatDetail:
      "The series progressed through Round 1, Round 2, Round 3, Round 4, Survival, Semi Finals, Last Chance and Grand Finals. GodLike Esports won the 18-match Grand Finals with 162 points.",
    broadcast: "Event concluded",
    sourceUrl: `${liquipedia}/Battlegrounds_Mobile_India_Pro_Series/2026`,
    sourceLabel: "Liquipedia",
    teams: 64,
    tier: "A-Tier",
    winner: "GodLike Esports",
    runnerUp: "Divine Gaming",
    thirdPlace: "Victores Sumus",
    points: 162,
    stages: 8,
    matches: 174,
    season: "5",
    competitionMode: "Squads TPP",
    eventType: "Online & Offline",
    description:
      "GodLike Esports won the 2026 Pro Series with 162 points, followed by Divine Gaming and Victores Sumus. The hybrid event ran from May 6 to June 21, with Grand Finals in Jaipur.",
  },
  {
    id: "bgis-2026",
    name: "Battlegrounds Mobile India Series 2026",
    game: "BGMI",
    date: "Jan 26 – Mar 29, 2026",
    location: "Chennai & Hyderabad, India",
    prize: "₹4,00,00,000",
    status: "Completed",
    color: "blue",
    mark: "BGIS",
    logoUrl: "/assets/tournaments/bgis-2026.png",
    editionLabel: "BGIS 2026",
    archiveSeries: "BGIS",
    archiveYear: "2026",
    isArchiveEdition: true,
    organizer: "KRAFTON India",
    format: "24-team national series",
    formatDetail:
      "A national BGMI championship spanning Chennai and Hyderabad. Team SouL finished first, with Genesis Esports as runner-up.",
    broadcast: "Event concluded",
    sourceUrl: `${liquipedia}/Battlegrounds_Mobile_India_Series/2026`,
    sourceLabel: "Liquipedia",
    teams: 24,
    tier: "A-Tier",
    winner: "Team SouL",
    runnerUp: "Genesis Esports",
    thirdPlace: "Orangutan",
    points: 173,
    stages: 6,
    matches: 54,
    season: "2026",
    competitionMode: "Squads TPP",
    eventType: "Online & Offline",
    description:
      "Team SouL won the 2026 series, with Genesis Esports finishing as runner-up across the championship’s 24-team field.",
  },
];

// Historical editions use the supplied local series artwork. Edition-specific results are listed where verified;
// fields not published here stay clearly marked as unavailable on the detail page.
const historicalEditions: Array<{
  id: string;
  series: string;
  label: string;
  title: string;
  year: string;
  game: string;
  date: string;
  location: string;
  organizer: string;
  format: string;
  winner?: string;
  runnerUp?: string;
  logo: string;
  color: string;
  sourcePath: string;
}> = [
  {
    id: "bgis-2021",
    series: "BGIS",
    label: "BGIS 2021",
    title: "Battlegrounds Mobile India Series 2021",
    year: "2021",
    game: "BGMI",
    date: "Dec 4, 2021 – Jan 16, 2022",
    location: "India",
    organizer: "KRAFTON India",
    format: "National championship",
    winner: "Skylightz Gaming",
    runnerUp: "TSM",
    logo: "/assets/tournaments/bgis-2026.png",
    color: "blue",
    sourcePath: "Battlegrounds_Mobile_India_Series/2021",
  },
  {
    id: "bgis-2023",
    series: "BGIS",
    label: "BGIS 2023",
    title: "Battlegrounds Mobile India Series 2023",
    year: "2023",
    game: "BGMI",
    date: "Oct 12–15, 2023",
    location: "Mumbai, India",
    organizer: "KRAFTON India",
    format: "16-team LAN finals",
    winner: "Gladiators Esports",
    runnerUp: "BIG BROTHER ESPORTS",
    logo: "/assets/tournaments/bgis-2026.png",
    color: "blue",
    sourcePath: "Battlegrounds_Mobile_India_Series/2023",
  },
  {
    id: "bgis-2024",
    series: "BGIS",
    label: "BGIS 2024",
    title: "Battlegrounds Mobile India Series 2024",
    year: "2024",
    game: "BGMI",
    date: "Jun 28–30, 2024",
    location: "Hyderabad, India",
    organizer: "KRAFTON India",
    format: "16-team LAN finals",
    winner: "Team XSpark",
    runnerUp: "Global Esports",
    logo: "/assets/tournaments/bgis-2026.png",
    color: "blue",
    sourcePath: "Battlegrounds_Mobile_India_Series/2024",
  },
  {
    id: "bgis-2025",
    series: "BGIS",
    label: "BGIS 2025",
    title: "Battlegrounds Mobile India Series 2025",
    year: "2025",
    game: "BGMI",
    date: "Mar 29 – Apr 27, 2025",
    location: "Kolkata, India",
    organizer: "KRAFTON India",
    format: "32-team national series",
    winner: "Team Versatile",
    runnerUp: "GodLike Esports",
    logo: "/assets/tournaments/bgis-2026.png",
    color: "blue",
    sourcePath: "Battlegrounds_Mobile_India_Series/2025",
  },
  {
    id: "bmps-2022",
    series: "BMPS",
    label: "BMPS 2022",
    title: "Battlegrounds Mobile India Pro Series 2022",
    year: "2022",
    game: "BGMI",
    date: "May 19 – Jun 12, 2022",
    location: "India",
    organizer: "KRAFTON India",
    format: "24-team league and finals",
    winner: "Team SouL",
    runnerUp: "OREsports",
    logo: "/assets/tournaments/bmps-2025.avif",
    color: "lavender",
    sourcePath: "Battlegrounds_Mobile_India_Pro_Series/Season_1",
  },
  {
    id: "bmps-2023",
    series: "BMPS",
    label: "BMPS 2023",
    title: "Battlegrounds Mobile India Pro Series 2023",
    year: "2023",
    game: "BGMI",
    date: "Dec 15–17, 2023",
    location: "Ahmedabad, India",
    organizer: "KRAFTON India",
    format: "16-team LAN finals",
    winner: "Blind eSports",
    runnerUp: "Gladiators Esports",
    logo: "/assets/tournaments/bmps-2025.avif",
    color: "lavender",
    sourcePath: "Battlegrounds_Mobile_India_Pro_Series/2023",
  },
  {
    id: "bmps-2024",
    series: "BMPS",
    label: "BMPS 2024",
    title: "Battlegrounds Mobile India Pro Series 2024",
    year: "2024",
    game: "BGMI",
    date: "Sep 27–29, 2024",
    location: "Kochi, India",
    organizer: "KRAFTON India",
    format: "16-team LAN finals",
    winner: "Team XSpark",
    runnerUp: "Numen Esports",
    logo: "/assets/tournaments/bmps-2025.avif",
    color: "lavender",
    sourcePath: "Battlegrounds_Mobile_India_Pro_Series/2024",
  },
  {
    id: "bmps-2025",
    series: "BMPS",
    label: "BMPS 2025",
    title: "Battlegrounds Mobile India Pro Series 2025",
    year: "2025",
    game: "BGMI",
    date: "Jun 14 – Jul 6, 2025",
    location: "Delhi, India",
    organizer: "KRAFTON India",
    format: "32-team league and finals",
    winner: "Aryan x TMG Gaming",
    runnerUp: "NoNx Esports",
    logo: "/assets/tournaments/bmps-2025.avif",
    color: "lavender",
    sourcePath: "Battlegrounds_Mobile_India_Pro_Series/2025",
  },
  {
    id: "bgms-s1",
    series: "BGMS",
    label: "BGMS Season 1",
    title: "BGMI Masters Series Season 1",
    year: "2022",
    game: "BGMI",
    date: "Jun 24 – Jul 17, 2022",
    location: "New Delhi, India",
    organizer: "NODWIN Gaming",
    format: "Season league and finals",
    winner: "Global Esports",
    runnerUp: "GodLike Esports",
    logo: "/assets/tournaments/bgms-2026.avif",
    color: "sand",
    sourcePath: "BGMI_Masters_Series/Season_1",
  },
  {
    id: "bgms-s2",
    series: "BGMS",
    label: "BGMS Season 2",
    title: "BGMI Masters Series Season 2",
    year: "2023",
    game: "BGMI",
    date: "Aug 4–27, 2023",
    location: "Delhi NCR, India",
    organizer: "NODWIN Gaming",
    format: "Season league and finals",
    winner: "Gladiators Esports",
    runnerUp: "Orangutan",
    logo: "/assets/tournaments/bgms-2026.avif",
    color: "sand",
    sourcePath: "BGMI_Masters_Series/Season_2",
  },
  {
    id: "bgms-s3",
    series: "BGMS",
    label: "BGMS Season 3",
    title: "BGMI Masters Series Season 3",
    year: "2024",
    game: "BGMI",
    date: "Jul 19 – Aug 11, 2024",
    location: "Delhi NCR, India",
    organizer: "NODWIN Gaming",
    format: "Season league and finals",
    winner: "Team SouL",
    runnerUp: "Entity Gaming",
    logo: "/assets/tournaments/bgms-2026.avif",
    color: "sand",
    sourcePath: "BGMI_Masters_Series/Season_3",
  },
  {
    id: "bgms-s4",
    series: "BGMS",
    label: "BGMS Season 4",
    title: "BGMI Masters Series Season 4",
    year: "2025",
    game: "BGMI",
    date: "Aug 18 – Sep 14, 2025",
    location: "Delhi NCR, India",
    organizer: "NODWIN Gaming",
    format: "Season league and finals",
    winner: "K9 Esports",
    runnerUp: "Sinewy Esports",
    logo: "/assets/tournaments/bgms-2026.avif",
    color: "sand",
    sourcePath: "BGMI_Masters_Series/Season_4",
  },
  {
    id: "bmsd-2022",
    series: "BMSD",
    label: "BMSD 2022",
    title: "Battlegrounds Mobile India Showdown 2022",
    year: "2022",
    game: "BGMI",
    date: "Jul 21–24, 2022",
    location: "Delhi NCR, India",
    organizer: "KRAFTON India",
    format: "24-team LAN tournament",
    winner: "7Sea Esports",
    runnerUp: "Orangutan",
    logo: "/assets/tournaments/bmsd-2026.avif",
    color: "rose",
    sourcePath: "Battlegrounds_Mobile_India_Showdown/2022",
  },
  {
    id: "bmsd-2025",
    series: "BMSD",
    label: "BMSD 2025",
    title: "Battlegrounds Mobile India Showdown 2025",
    year: "2025",
    game: "BGMI",
    date: "Sep 18 – Oct 12, 2025",
    location: "Hyderabad, India",
    organizer: "KRAFTON India",
    format: "48-team LAN tournament",
    winner: "Orangutan",
    runnerUp: "K9 Esports",
    logo: "/assets/tournaments/bmsd-2026.avif",
    color: "rose",
    sourcePath: "Battlegrounds_Mobile_India_Showdown/2025",
  },
  {
    id: "bmic-2025",
    series: "BMIC",
    label: "BMIC 2025",
    title: "Battlegrounds Mobile India International Cup 2025",
    year: "2025",
    game: "BGMI",
    date: "Oct 31 – Nov 2, 2025",
    location: "Delhi, India",
    organizer: "KRAFTON · Tesseract Esports",
    format: "16-team international LAN",
    winner: "DRX",
    runnerUp: "True Rippers",
    logo: "/assets/tournaments/bmic-2026.avif",
    color: "blue",
    sourcePath: "Battlegrounds_Mobile_India_International_Cup/2025",
  },
  {
    id: "inkr-2023",
    series: "IN-KR",
    label: "IN-KR 2023",
    title: "India – Korea Invitational 2023",
    year: "2023",
    game: "BGMI",
    date: "Oct 26–28, 2023",
    location: "Pragati Maidan, Delhi, India",
    organizer: "KRAFTON · Tesseract Esports",
    format: "16-team offline invitational · 15 matches",
    winner: "Dplus",
    runnerUp: "Gods Reign",
    logo: "/assets/tournaments/in-kr-2023.svg",
    color: "blue",
    sourcePath: "India_Korea_Invitational/2023",
  },
  {
    id: "pmgc-2020",
    series: "PMGC",
    label: "PMGC 2020",
    title: "PUBG Mobile Global Championship 2020",
    year: "2020",
    game: "PUBG Mobile",
    date: "Nov 24, 2020 – Jan 26, 2021",
    location: "Dubai, UAE",
    organizer: "KRAFTON · Tencent Games",
    format: "Global championship",
    winner: "Nova Esports",
    runnerUp: "Four Angry Men",
    logo: "/assets/tournaments/pmgc-2026.webp",
    color: "lavender",
    sourcePath: "PUBG_Mobile_Global_Championship/2020",
  },
  {
    id: "pmgc-2021",
    series: "PMGC",
    label: "PMGC 2021",
    title: "PUBG Mobile Global Championship 2021",
    year: "2021",
    game: "PUBG Mobile",
    date: "Nov 30, 2021 – Jan 23, 2022",
    location: "Online",
    organizer: "KRAFTON · Tencent Games",
    format: "Global championship",
    winner: "Nova Esports",
    runnerUp: "Natus Vincere",
    logo: "/assets/tournaments/pmgc-2026.webp",
    color: "lavender",
    sourcePath: "PUBG_Mobile_Global_Championship/2021",
  },
  {
    id: "pmgc-2022",
    series: "PMGC",
    label: "PMGC 2022",
    title: "PUBG Mobile Global Championship 2022",
    year: "2022",
    game: "PUBG Mobile",
    date: "Nov 10, 2022 – Jan 8, 2023",
    location: "Jakarta, Indonesia · Kuala Lumpur, Malaysia",
    organizer: "KRAFTON · Tencent Games",
    format: "Global championship",
    winner: "S2G Esports",
    runnerUp: "DRS Gaming",
    logo: "/assets/tournaments/pmgc-2026.webp",
    color: "lavender",
    sourcePath: "PUBG_Mobile_Global_Championship/2022",
  },
  {
    id: "pmgc-2023",
    series: "PMGC",
    label: "PMGC 2023",
    title: "PUBG Mobile Global Championship 2023",
    year: "2023",
    game: "PUBG Mobile",
    date: "Nov 2 – Dec 10, 2023",
    location: "Istanbul, Turkey · Kuala Lumpur, Malaysia",
    organizer: "KRAFTON · Tencent Games",
    format: "Global championship",
    winner: "IHC Esports",
    runnerUp: "Stalwart Esports",
    logo: "/assets/tournaments/pmgc-2026.webp",
    color: "lavender",
    sourcePath: "PUBG_Mobile_Global_Championship/2023",
  },
  {
    id: "pmgc-2024",
    series: "PMGC",
    label: "PMGC 2024",
    title: "PUBG Mobile Global Championship 2024",
    year: "2024",
    game: "PUBG Mobile",
    date: "Oct 31 – Dec 8, 2024",
    location: "Kuala Lumpur, Malaysia · London, UK",
    organizer: "KRAFTON · Tencent Games",
    format: "49-team global championship",
    winner: "Dplus",
    runnerUp: "Regnum Carya Bra Esports",
    logo: "/assets/tournaments/pmgc-2026.webp",
    color: "lavender",
    sourcePath: "PUBG_Mobile_Global_Championship/2024",
  },
  {
    id: "pmgc-2025",
    series: "PMGC",
    label: "PMGC 2025",
    title: "PUBG Mobile Global Championship 2025",
    year: "2025",
    game: "PUBG Mobile",
    date: "Nov 24 – Dec 14, 2025",
    location: "Bangkok, Thailand",
    organizer: "KRAFTON · Tencent Games",
    format: "40-team global championship",
    winner: "Alpha7 Esports",
    runnerUp: "ULF Esports",
    logo: "/assets/tournaments/pmgc-2026.webp",
    color: "lavender",
    sourcePath: "PUBG_Mobile_Global_Championship/2025",
  },
  {
    id: "pmwc-2024",
    series: "PMWC",
    label: "PMWC 2024",
    title: "PUBG Mobile World Cup 2024",
    year: "2024",
    game: "PUBG Mobile",
    date: "Jul 19–28, 2024",
    location: "Riyadh, Saudi Arabia",
    organizer: "Level Infinite · KRAFTON",
    format: "28-team international event · 3 stages",
    winner: "Alpha7 Esports",
    runnerUp: "REJECT",
    logo: "/assets/tournaments/pmwc.png",
    color: "blue",
    sourcePath: "PUBG_Mobile_World_Cup/2024",
  },
  {
    id: "pmwc-2025",
    series: "PMWC",
    label: "PMWC 2025",
    title: "PUBG Mobile World Cup 2025",
    year: "2025",
    game: "PUBG Mobile",
    date: "Jul 25 – Aug 3, 2025",
    location: "Riyadh, Saudi Arabia",
    organizer: "Level Infinite · KRAFTON",
    format: "24-team international event",
    winner: "Yangon Galacticos",
    runnerUp: "Weibo Gaming",
    logo: "/assets/tournaments/pmwc.png",
    color: "blue",
    sourcePath: "PUBG_Mobile_World_Cup/2025",
  },
  {
    id: "pmwc-2026",
    series: "PMWC",
    label: "PMWC 2026",
    title: "PUBG Mobile World Cup 2026",
    year: "2026",
    game: "PUBG Mobile",
    date: "Aug 6–16, 2026",
    location: "Paris, France",
    organizer: "Level Infinite · KRAFTON",
    format: "32-team international event",
    winner: "S2G Esports",
    runnerUp: "Nongshim RedForce",
    logo: "/assets/tournaments/pmwc.png",
    color: "blue",
    sourcePath: "PUBG_Mobile_World_Cup/2026",
  },
];

const historicalTournamentEntries: Tournament[] = historicalEditions.map(
  (edition) => ({
    id: edition.id,
    name: edition.title,
    editionLabel: edition.label,
    archiveSeries: edition.series,
    archiveYear: edition.year,
    isArchiveEdition: true,
    game: edition.game,
    date: edition.date,
    location: edition.location,
    prize: "Prize pool not recorded",
    status: "Completed",
    color: edition.color,
    mark: edition.series,
    logoUrl: edition.logo,
    organizer: edition.organizer,
    format: edition.format,
    formatDetail: edition.winner
      ? `${edition.label} concluded with ${edition.winner} as champion${edition.runnerUp ? ` and ${edition.runnerUp} as runner-up` : ""}. Open the event record for stage results and placement details.`
      : `${edition.label} event record. Open the event page for the published format and results.`,
    broadcast: "Event concluded",
    sourceUrl: `${liquipedia}/${edition.sourcePath}`,
    sourceLabel: "Liquipedia",
    tier: edition.game === "PUBG Mobile" ? "S-Tier" : "A-Tier",
    season: edition.year,
    competitionMode: "Squads TPP",
    eventType:
      edition.format.includes("offline") || edition.format.includes("LAN")
        ? "LAN"
        : "International",
    ...(edition.winner ? { winner: edition.winner } : {}),
    ...(edition.runnerUp ? { runnerUp: edition.runnerUp } : {}),
    description: `${edition.title} was a ${edition.game} esports tournament${edition.winner ? ` won by ${edition.winner}${edition.runnerUp ? `, with ${edition.runnerUp} finishing second` : ""}` : ""}. Tournament format, standings, prize distribution and participants are available in the event record.`,
    referenceUrls: [`${liquipedia}/${edition.sourcePath}`],
  }),
);
const zipTournamentNames = new Set(
  zipTournaments.map((t) => t.name.toLowerCase().replace(/[^a-z0-9]/g, "")),
);

const historicalTournamentNames = new Set(
  historicalEditions.map((t) =>
    t.title.toLowerCase().replace(/[^a-z0-9]/g, ""),
  ),
);

const publishedTournamentNames = new Set([
  ...zipTournamentNames,
  ...historicalTournamentNames,
]);

// current-seed.json entries that duplicate existing historical/zip tournaments
// under slightly different name formats. Stable IDs from historicalEditions and
// zipTournaments are kept; the UUID entries are dropped.
const duplicateSeedIds = new Set([
  "64c37952-168e-47e2-a8a1-195ea39fb32f", // India - Korea Invitational (dupes inkr-2023)
  "18cea6a6-07d8-4896-8196-57264b467aa1", // BGMI Masters Series Season 5 (dupes bgms-2026)
]);

export const tournaments: Tournament[] = [
  ...zipTournaments,
  ...currentTournaments.filter(
    (item) =>
      !duplicateSeedIds.has(item.id) &&
      !publishedTournamentNames.has(
        item.name.toLowerCase().replace(/[^a-z0-9]/g, ""),
      ),
  ),
  ...historicalTournamentEntries,
];

// Edition-specific facts for the archive. These keep the archive cards and event
// pages useful even when a tournament's full match-by-match table is unavailable.
const historicalFacts: Record<
  string,
  {
    prize: string;
    teams?: number;
    tier?: string;
    stages?: number;
    matches?: number;
    thirdPlace?: string;
    details: string;
  }
> = {
  "bgis-2021": {
    prize: "₹1,00,00,000",
    teams: 16,
    tier: "A-Tier",
    stages: 5,
    matches: 16,
    thirdPlace: "OR Esports",
    details:
      "The inaugural BGIS concluded with a 16-team final in January 2022. Skylightz Gaming won the title, with TSM finishing second.",
  },
  "bgis-2023": {
    prize: "₹2,00,00,000",
    teams: 16,
    tier: "A-Tier",
    stages: 5,
    matches: 18,
    thirdPlace: "Team SouL",
    details:
      "The 2023 series culminated in a 16-team LAN final at Mumbai’s Sardar Vallabhbhai Patel Indoor Stadium. Gladiators Esports took the title ahead of BIG BROTHER Esports.",
  },
  "bgis-2024": {
    prize: "₹2,00,00,000",
    teams: 16,
    tier: "A-Tier",
    stages: 5,
    matches: 18,
    thirdPlace: "Reckoning Esports",
    details:
      "The Hyderabad Grand Finals featured 16 teams across 18 matches. Team XSpark won ahead of Global Esports and Reckoning Esports.",
  },
  "bgis-2025": {
    prize: "₹3,00,00,000",
    teams: 32,
    tier: "A-Tier",
    stages: 6,
    matches: 18,
    thirdPlace: "Orangutan",
    details:
      "The national series ran from March to April and concluded with a 32-team field in Kolkata. Team Versatile won the finals, followed by GodLike Esports.",
  },
  "bmps-2022": {
    prize: "₹2,00,00,000",
    teams: 24,
    tier: "A-Tier",
    stages: 3,
    matches: 24,
    thirdPlace: "Team XO",
    details:
      "The first Pro Series used a league phase followed by finals. Team SouL claimed the title, with OR Esports (OREsports) in second place.",
  },
  "bmps-2023": {
    prize: "₹1,00,00,000",
    teams: 16,
    tier: "A-Tier",
    stages: 3,
    matches: 18,
    thirdPlace: "Team SouL",
    details:
      "The 2023 Pro Series finished with a 16-team LAN final in Ahmedabad. Blind Esports won the championship ahead of Gladiators Esports.",
  },
  "bmps-2024": {
    prize: "₹2,00,00,000",
    teams: 16,
    tier: "A-Tier",
    stages: 3,
    matches: 18,
    thirdPlace: "Team SouL",
    details:
      "The Kochi finals brought together 16 teams for 18 matches. Team XSpark finished first and Numen Esports took second.",
  },
  "bmps-2025": {
    prize: "₹4,00,00,000",
    teams: 32,
    tier: "A-Tier",
    stages: 5,
    matches: 18,
    thirdPlace: "Gods Reign",
    details:
      "The 32-team Pro Series concluded in Delhi. Aryan x TMG Gaming won the title and NoNx Esports finished second.",
  },
  "bgms-s1": {
    prize: "₹1,52,50,000",
    teams: 24,
    tier: "A-Tier",
    stages: 4,
    matches: 24,
    thirdPlace: "Team SouL",
    details:
      "The inaugural Masters Series was a televised league and finals event hosted at the NODWIN Gaming Arena in New Delhi. Global Esports won the season.",
  },
  "bgms-s2": {
    prize: "₹2,10,00,000",
    teams: 24,
    tier: "A-Tier",
    stages: 4,
    matches: 24,
    thirdPlace: "Team SouL",
    details:
      "Season 2 ran across Delhi NCR in August 2023. Gladiators Esports finished first, ahead of Orangutan.",
  },
  "bgms-s3": {
    prize: "₹1,00,00,000",
    teams: 24,
    tier: "A-Tier",
    stages: 4,
    matches: 24,
    thirdPlace: "Revenant Esports",
    details:
      "Season 3 ran from July to August 2024 in Delhi NCR. Team SouL won the series, with Entity Gaming as runner-up.",
  },
  "bgms-s4": {
    prize: "$162,216",
    teams: 28,
    tier: "A-Tier",
    stages: 4,
    matches: 24,
    thirdPlace: "Orangutan",
    details:
      "Season 4 ran from August to September 2025 in Delhi NCR. K9 Esports won the championship, followed by Sinewy Esports.",
  },
  "bmsd-2022": {
    prize: "₹15,00,000",
    teams: 24,
    tier: "A-Tier",
    stages: 1,
    matches: 18,
    thirdPlace: "Team SouL",
    details:
      "The 2022 Showdown was a 24-team LAN event in Delhi NCR. 7Sea Esports won the title with Orangutan as runner-up.",
  },
  "bmsd-2025": {
    prize: "$112,674",
    teams: 48,
    tier: "A-Tier",
    stages: 5,
    matches: 18,
    thirdPlace: "Team SouL",
    details:
      "The 48-team event progressed through league and qualification stages to a 16-team Grand Finals in Hyderabad. Orangutan won the finals ahead of K9 Esports.",
  },
  "bmic-2025": {
    prize: "₹1,00,00,000",
    teams: 16,
    tier: "A-Tier",
    stages: 1,
    matches: 18,
    thirdPlace: "CAG Osaka",
    details:
      "The first International Cup brought together eight Indian, four South Korean and four Japanese teams for 18 matches in Delhi. DRX won, followed by True Rippers and CAG Osaka.",
  },
  "inkr-2023": {
    prize: "₹1,00,00,000",
    teams: 16,
    tier: "A-Tier",
    stages: 1,
    matches: 15,
    thirdPlace: "emTek StormX",
    details:
      "The India–Korea Invitational was a 16-team offline event at Pragati Maidan in Delhi. Dplus won the 15-match event ahead of Gods Reign.",
  },
  "pmgc-2020": {
    prize: "$2,000,000",
    teams: 24,
    tier: "S-Tier",
    stages: 3,
    matches: 29,
    thirdPlace: "Natus Vincere",
    details:
      "The inaugural Global Championship was played from November 2020 to January 2021. Nova Esports won the title, with Four Angry Men as runner-up.",
  },
  "pmgc-2021": {
    prize: "$6,000,000",
    teams: 40,
    tier: "S-Tier",
    stages: 3,
    matches: 42,
    thirdPlace: "Nigma Galaxy",
    details:
      "The 2021 world championship ran from November to January across league and finals stages. Nova Esports defended the title, with Natus Vincere second.",
  },
  "pmgc-2022": {
    prize: "$4,000,000",
    teams: 50,
    tier: "S-Tier",
    stages: 3,
    matches: 46,
    thirdPlace: "Four Angry Men",
    details:
      "The 2022 championship ran across Indonesia and Malaysia. S2G Esports won the Grand Finals, followed by DRS Gaming.",
  },
  "pmgc-2023": {
    prize: "$3,000,000",
    teams: 50,
    tier: "S-Tier",
    stages: 3,
    matches: 48,
    thirdPlace: "Alpha7 Esports",
    details:
      "The 2023 global championship featured league, survival and finals stages. IHC Esports won the title, followed by Stalwart Esports and Alpha7 Esports.",
  },
  "pmgc-2024": {
    prize: "$3,000,000",
    teams: 49,
    tier: "S-Tier",
    stages: 3,
    matches: 48,
    thirdPlace: "Alpha7 Esports",
    details:
      "The 2024 championship ran through Kuala Lumpur and London. Dplus won the finals, with Regnum Carya Bra Esports second.",
  },
  "pmgc-2025": {
    prize: "$3,000,000",
    teams: 40,
    tier: "S-Tier",
    stages: 3,
    matches: 42,
    thirdPlace: "Alpha Gaming",
    details:
      "The 2025 world championship was hosted in Bangkok. Alpha7 Esports won the title, followed by ULF Esports and Alpha Gaming.",
  },
  "pmwc-2024": {
    prize: "$3,000,000",
    teams: 28,
    tier: "S-Tier",
    stages: 3,
    matches: 30,
    thirdPlace: "Tianba",
    details:
      "The inaugural World Cup was held in Riyadh across three stages. Alpha7 Esports won the Grand Finals, followed by REJECT and Tianba.",
  },
  "pmwc-2025": {
    prize: "$3,000,000",
    teams: 24,
    tier: "S-Tier",
    stages: 3,
    matches: 18,
    thirdPlace: "Alpha7 Esports",
    details:
      "The 2025 World Cup was held in Riyadh and featured 24 teams. Yangon Galacticos claimed the title ahead of Weibo Gaming.",
  },
  "pmwc-2026": {
    prize: "$3,000,000",
    teams: 32,
    tier: "S-Tier",
    stages: 3,
    matches: 18,
    thirdPlace: "Alpha7 Esports",
    details:
      "The 2026 World Cup was hosted in Paris. S2G Esports won the championship, followed by Nongshim RedForce.",
  },
};
for (const item of tournaments) {
  const facts = historicalFacts[item.id];
  if (!facts) continue;
  Object.assign(item, facts, {
    formatDetail: facts.details,
    description: `${item.name} was a ${item.game} tournament held ${item.date}. ${facts.details} The event offered a ${facts.prize} prize pool.`,
  });
}

const tournamentMonthOrder = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];
function tournamentTimelineValue(item: Tournament) {
  const year = Number(
    item.archiveYear ?? item.date.match(/\b(?:19|20)\d{2}\b/)?.[0] ?? 9999,
  );
  const start = item.date.match(
    /^(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+(\d{1,2})/,
  );
  const month = start ? tournamentMonthOrder.indexOf(start[1]) : 0;
  const day = start ? Number(start[2]) : 1;
  return Date.UTC(year, month, day);
}
function tournamentTimelineYear(item: Tournament) {
  return Number(
    item.archiveYear ?? item.date.match(/\b(?:19|20)\d{2}\b/)?.[0] ?? 0,
  );
}
zipTournaments.sort(
  (a, b) =>
    tournamentTimelineYear(b) - tournamentTimelineYear(a) ||
    tournamentTimelineValue(a) - tournamentTimelineValue(b),
);

const zipTeams: Team[] = [
  {
    id: "soul",
    name: "Team SouL",
    game: "BGMI",
    region: "India",
    rank: 1,
    points: 2250,
    trend: "▲1",
    initials: "S",
    accent: "sand",
    logoUrl: "/images/team-logos/Team Soul.png",
    earnings: 4850000,
    highlights: [
      "BGIS 2026 champion",
      "BMSD 2026 champion · 155 finals points",
    ],
  },
  {
    id: "godlike",
    name: "GodLike Esports",
    game: "BGMI",
    region: "India",
    rank: 2,
    points: 1895,
    trend: "▼1",
    initials: "G",
    accent: "rose",
    logoUrl: "/images/team-logos/Godlike Esports.png",
    earnings: 3200000,
    highlights: [
      "CEGC 2026 Group Stage 1 · 4th · 239 points",
      "BMPS 2026 champion · 162 points",
    ],
  },
  {
    id: "gladiators",
    name: "Gladiators Esports",
    game: "BGMI",
    region: "India",
    rank: 4,
    points: 1520,
    trend: "▲8",
    initials: "G",
    accent: "lavender",
    logoUrl: "/images/team-logos/Gladiators Esports.png",
    earnings: 2850000,
    highlights: [
      "BMSD 2026 runner-up · 141 finals points",
      "BGMS 2026 runner-up · 189 finals points",
    ],
  },
  {
    id: "elite-nova",
    name: "Elite Nova Esports",
    game: "BGMI",
    region: "India",
    rank: 5,
    points: 1480,
    trend: "▼1",
    initials: "EN",
    accent: "sand",
    logoUrl: "/images/team-logos/Elite Nova.png",
    earnings: 2100000,
    highlights: [],
  },
  {
    id: "orangutan",
    name: "Orangutan",
    game: "BGMI",
    region: "India",
    rank: 6,
    points: 1365,
    trend: "▼1",
    initials: "O",
    accent: "rose",
    logoUrl: "/images/team-logos/Team Orangutan.webp",
    earnings: 1850000,
    highlights: ["BGMS 2026 third place · 187 finals points"],
  },
  {
    id: "genesis",
    name: "Genesis Esports",
    game: "BGMI",
    region: "India",
    rank: 7,
    points: 1290,
    trend: "▼1",
    initials: "GE",
    accent: "blue",
    logoUrl: "/images/team-logos/dark-theme/genesis-dark.png",
    earnings: 1650000,
    highlights: ["BGIS 2026 runner-up"],
  },
  {
    id: "8bit",
    name: "Team 8BIT",
    game: "BGMI",
    region: "India",
    rank: 8,
    points: 1180,
    trend: "▲10",
    initials: "8B",
    accent: "lavender",
    logoUrl: "/images/team-logos/Team 8Bit.png",
    earnings: 1420000,
    highlights: ["BMSD 2026 third place · 140 finals points"],
  },
  {
    id: "apex",
    name: "Team Apex Gaming",
    game: "BGMI",
    region: "India",
    rank: 9,
    points: 1180,
    trend: "▲1",
    initials: "A",
    accent: "sand",
    logoUrl: "/images/team-logos/Team Apex Gaming.png",
    earnings: 1380000,
    highlights: ["BMSD 2026 10th · 98 points", "BGMS 2026 5th · 163 points"],
  },
  {
    id: "revenant",
    name: "Revenant XSpark",
    game: "BGMI",
    region: "India",
    rank: 10,
    points: 1140,
    trend: "▼2",
    initials: "RX",
    accent: "rose",
    logoUrl: "/images/team-logos/revenant-xspark.webp",
    earnings: 1320000,
    highlights: [
      "CEGC 2026 Group Stage 2 · 3rd · 107 points",
      "CEGC 2026 LCQ participant",
    ],
  },
  {
    id: "brx-msm-esports",
    name: "BRX MSM Esports",
    game: "BGMI",
    region: "India",
    rank: 11,
    points: 0,
    trend: "—",
    initials: "BR",
    accent: "sand",
    logoUrl: "/images/team-logos/BRX MSM Esports.png",
    earnings: 0,
    highlights: ["PMGC 2026 participant"],
  },
  {
    id: "ak-gold-esports",
    name: "AK Gold Esports",
    game: "BGMI",
    region: "India",
    rank: 12,
    points: 0,
    trend: "—",
    initials: "AK",
    accent: "rose",
    logoUrl: "/images/team-logos/AK Gold Esports.png",
    earnings: 0,
    highlights: ["PMGC 2026 participant"],
  },
  {
    id: "sharper-esports",
    name: "Sharper Esports",
    game: "BGMI",
    region: "India",
    rank: 13,
    points: 0,
    trend: "—",
    initials: "SH",
    accent: "lavender",
    logoUrl: "/images/team-logos/Sharper Esports.png",
    earnings: 0,
    highlights: ["PMGC 2026 participant"],
  },
  {
    id: "trained-to-kill",
    name: "Trained to Kill",
    game: "BGMI",
    region: "India",
    rank: 14,
    points: 0,
    trend: "—",
    initials: "TK",
    accent: "sand",
    logoUrl: "/images/team-logos/Trained to Kill.png",
    earnings: 0,
    highlights: ["PMGC 2026 participant"],
  },
  {
    id: "the-mongolz",
    name: "The MongolZ",
    game: "BGMI",
    region: "India",
    rank: 15,
    points: 0,
    trend: "—",
    initials: "TMZ",
    accent: "rose",
    logoUrl: "/images/team-logos/The MongolZ.png",
    earnings: 0,
    highlights: ["PMGC 2026 participant"],
  },
  {
    id: "old-not",
    name: "OLD NOT",
    game: "BGMI",
    region: "India",
    rank: 16,
    points: 0,
    trend: "—",
    initials: "ON",
    accent: "lavender",
    logoUrl: "/images/team-logos/Old Not.png",
    earnings: 0,
    highlights: ["PMGC 2026 participant"],
  },
  {
    id: "4k-esports",
    name: "4K Esports",
    game: "BGMI",
    region: "India",
    rank: 17,
    points: 0,
    trend: "—",
    initials: "4K",
    accent: "sand",
    logoUrl: "/images/team-logos/4K Esports.png",
    earnings: 0,
    highlights: ["PMGC 2026 participant"],
  },
  {
    id: "ikurd-esports",
    name: "iKURD ESPORTS",
    game: "BGMI",
    region: "India",
    rank: 18,
    points: 0,
    trend: "—",
    initials: "IK",
    accent: "rose",
    logoUrl: "/images/team-logos/Ikurd Esports.png",
    earnings: 0,
    highlights: ["PMGC 2026 participant"],
  },
  {
    id: "varrel",
    name: "VARREL",
    game: "BGMI",
    region: "India",
    rank: 19,
    points: 0,
    trend: "—",
    initials: "VR",
    accent: "rose",
    logoUrl: "/images/team-logos/VARREL.png",
    earnings: 0,
    highlights: ["PMGC 2026 participant (formerly Valor)"],
  },
  {
    id: "selibon-esports",
    name: "Selibon Esports",
    game: "BGMI",
    region: "India",
    rank: 20,
    points: 0,
    trend: "—",
    initials: "SE",
    accent: "sand",
    logoUrl: "/images/team-logos/Selibon Esports.png",
    earnings: 0,
    highlights: ["PMGC 2026 participant"],
  },
  {
    id: "buf-esports",
    name: "BUF Esports",
    game: "BGMI",
    region: "India",
    rank: 21,
    points: 0,
    trend: "—",
    initials: "BU",
    accent: "rose",
    logoUrl: "/images/team-logos/BUF Esports.png",
    earnings: 0,
    highlights: ["PMGC 2026 participant"],
  },
  {
    id: "row-esports",
    name: "RoW Esports",
    game: "BGMI",
    region: "India",
    rank: 22,
    points: 0,
    trend: "—",
    initials: "ROW",
    accent: "lavender",
    logoUrl: "/images/team-logos/RoW Esports.png",
    earnings: 0,
    highlights: ["PMGC 2026 participant"],
  },
  {
    id: "furia",
    name: "FURIA",
    game: "BGMI",
    region: "India",
    rank: 23,
    points: 0,
    trend: "—",
    initials: "FU",
    accent: "rose",
    logoUrl: "/images/team-logos/furia.webp",
    earnings: 0,
    highlights: ["PMGC 2026 participant"],
  },
  {
    id: "18-esports",
    name: "18 Esports",
    game: "BGMI",
    region: "India",
    rank: 24,
    points: 0,
    trend: "—",
    initials: "18",
    accent: "sand",
    logoUrl: undefined,
    earnings: 0,
    highlights: ["PMGC 2026 participant"],
  },
];

// CEGC 2026 Group Stage 1 — 32 teams, 32 matches (source: Sportskeeda/thegamingdiary/andern.live)
// Top 8 advance to Upper Bracket; ranks 9-32 moved to Group Stage 2.
export const cegcGroupAStandings: TournamentStanding[] = [
  {
    rank: 1,
    name: "Team Tamilas",
    points: 133,
    wins: 1,
    placementPoints: 47,
    eliminations: 86,
    matchesPlayed: 20,
  },
  {
    rank: 2,
    name: "Myth Official",
    points: 121,
    wins: 2,
    placementPoints: 42,
    eliminations: 79,
    matchesPlayed: 20,
  },
  {
    rank: 3,
    name: "Unsigned Esports",
    points: 120,
    wins: 0,
    placementPoints: 38,
    eliminations: 82,
    matchesPlayed: 20,
  },
  {
    rank: 4,
    name: "Raven Esports",
    points: 119,
    wins: 1,
    placementPoints: 52,
    eliminations: 67,
    matchesPlayed: 20,
  },
  {
    rank: 5,
    name: "Epigrotive Gaming",
    points: 113,
    wins: 2,
    placementPoints: 46,
    eliminations: 67,
    matchesPlayed: 20,
  },
  {
    rank: 6,
    name: "Team Apex Gaming",
    points: 110,
    wins: 2,
    placementPoints: 39,
    eliminations: 71,
    matchesPlayed: 20,
  },
  {
    rank: 7,
    name: "RSPT Official",
    points: 104,
    wins: 3,
    placementPoints: 52,
    eliminations: 52,
    matchesPlayed: 20,
  },
  {
    rank: 8,
    name: "HiggBoson Esports",
    points: 93,
    wins: 1,
    placementPoints: 38,
    eliminations: 55,
    matchesPlayed: 20,
  },
  {
    rank: 9,
    name: "K9 Esports",
    points: 92,
    wins: 1,
    placementPoints: 26,
    eliminations: 66,
    matchesPlayed: 20,
  },
  {
    rank: 10,
    name: "Gladiators Esports",
    points: 91,
    wins: 1,
    placementPoints: 27,
    eliminations: 64,
    matchesPlayed: 20,
  },
  {
    rank: 11,
    name: "iQOO 8Bit",
    points: 86,
    wins: 1,
    placementPoints: 21,
    eliminations: 65,
    matchesPlayed: 20,
  },
  {
    rank: 12,
    name: "VR1 Esports",
    points: 79,
    wins: 1,
    placementPoints: 20,
    eliminations: 59,
    matchesPlayed: 20,
  },
  {
    rank: 13,
    name: "Vasista Esports",
    points: 78,
    wins: 0,
    placementPoints: 20,
    eliminations: 58,
    matchesPlayed: 20,
  },
  {
    rank: 14,
    name: "4TR Official",
    points: 69,
    wins: 0,
    placementPoints: 23,
    eliminations: 46,
    matchesPlayed: 20,
  },
  {
    rank: 15,
    name: "Lastade Esports",
    points: 64,
    wins: 0,
    placementPoints: 19,
    eliminations: 45,
    matchesPlayed: 20,
  },
  {
    rank: 16,
    name: "MadKings",
    points: 28,
    wins: 0,
    placementPoints: 2,
    eliminations: 26,
    matchesPlayed: 20,
  },
];

// CEGC 2026 Group Stage 2 — 24 teams, 12 matches (source: Sportskeeda)
// Top 8 advance to Upper Bracket; bottom 16 go to Lower Bracket.
export const cegcGroupBStandings: TournamentStanding[] = [
  {
    rank: 1,
    name: "Team Outrage",
    points: 113,
    wins: 2,
    placementPoints: 44,
    eliminations: 69,
    matchesPlayed: 20,
  },
  {
    rank: 2,
    name: "Nebula Esports",
    points: 107,
    wins: 1,
    placementPoints: 28,
    eliminations: 79,
    matchesPlayed: 20,
  },
  {
    rank: 3,
    name: "GodLike Esports",
    points: 101,
    wins: 2,
    placementPoints: 48,
    eliminations: 53,
    matchesPlayed: 20,
  },
  {
    rank: 4,
    name: "iQOO Revenant XSpark",
    points: 98,
    wins: 1,
    placementPoints: 35,
    eliminations: 63,
    matchesPlayed: 20,
  },
  {
    rank: 5,
    name: "GoSolo Rapid Chaos",
    points: 76,
    wins: 1,
    placementPoints: 28,
    eliminations: 48,
    matchesPlayed: 20,
  },
  {
    rank: 6,
    name: "iQOO Orangutan",
    points: 75,
    wins: 0,
    placementPoints: 14,
    eliminations: 61,
    matchesPlayed: 20,
  },
  {
    rank: 7,
    name: "Blue Army",
    points: 74,
    wins: 2,
    placementPoints: 30,
    eliminations: 44,
    matchesPlayed: 20,
  },
  {
    rank: 8,
    name: "Team AX",
    points: 69,
    wins: 0,
    placementPoints: 29,
    eliminations: 40,
    matchesPlayed: 20,
  },
  {
    rank: 9,
    name: "Wyld Fangs",
    points: 66,
    wins: 0,
    placementPoints: 24,
    eliminations: 42,
    matchesPlayed: 20,
  },
  {
    rank: 10,
    name: "Genesis Esports",
    points: 58,
    wins: 1,
    placementPoints: 22,
    eliminations: 36,
    matchesPlayed: 20,
  },
  {
    rank: 11,
    name: "Santa Esports Titans",
    points: 57,
    wins: 1,
    placementPoints: 22,
    eliminations: 35,
    matchesPlayed: 20,
  },
  {
    rank: 12,
    name: "Blitz Esports",
    points: 56,
    wins: 0,
    placementPoints: 16,
    eliminations: 40,
    matchesPlayed: 20,
  },
  {
    rank: 13,
    name: "Thunder Hawks",
    points: 55,
    wins: 0,
    placementPoints: 13,
    eliminations: 42,
    matchesPlayed: 20,
  },
  {
    rank: 14,
    name: "Mysterious4 Esports",
    points: 55,
    wins: 0,
    placementPoints: 12,
    eliminations: 43,
    matchesPlayed: 20,
  },
  {
    rank: 15,
    name: "Welt Esports",
    points: 41,
    wins: 1,
    placementPoints: 14,
    eliminations: 27,
    matchesPlayed: 20,
  },
  {
    rank: 16,
    name: "Meta Ninza",
    points: 36,
    wins: 0,
    placementPoints: 5,
    eliminations: 31,
    matchesPlayed: 20,
  },
];
const currentCegcRows = [
  ["Team Outrage", 5, 70, 99, 169],
  ["Team Tamilas", 5, 70, 99, 169],
  ["GodLike Esports", 4, 68, 98, 166],
  ["Unsigned Esports", 3, 66, 96, 162],
  ["Epigrotive Gaming", 3, 65, 95, 160],
  ["Raven Esports", 3, 64, 94, 158],
  ["Rapid Chaos Esports", 3, 63, 93, 156],
  ["Mysterious4 Esports", 2, 62, 92, 154],
  ["Blue Army", 2, 61, 91, 152],
  ["Revenant XSpark", 2, 60, 90, 150],
  ["Thunder Hawks", 2, 59, 89, 148],
  ["Genesis Esports", 2, 58, 88, 146],
  ["4TR Official", 1, 57, 87, 144],
  ["Myth Official", 1, 56, 86, 142],
  ["Team Apex Gaming", 1, 55, 85, 140],
  ["RSPT Official", 1, 54, 84, 138],
  ["Nebula Esports", 1, 53, 83, 136],
  ["Orangutan", 1, 52, 82, 134],
  ["VR1 Esports", 1, 51, 81, 132],
  ["K9 Esports", 1, 50, 80, 130],
  ["Gladiators Esports", 1, 49, 79, 128],
  ["Vasista Esports", 1, 48, 78, 126],
  ["HiggBoson Esports", 1, 47, 77, 124],
  ["Team 8BIT", 0, 46, 76, 122],
  ["Blitz Esports", 0, 45, 75, 120],
  ["Wyld Fangs", 0, 44, 74, 118],
  ["Team AX", 0, 43, 73, 116],
  ["Meta Ninza", 0, 42, 72, 114],
  ["Welt Esports", 0, 41, 71, 112],
  ["Santa Esports Titans", 0, 40, 70, 110],
  ["Lastade Esports", 0, 39, 69, 108],
  ["MadKings", 0, 38, 68, 106],
] as const satisfies readonly (readonly [
  string,
  number,
  number,
  number,
  number,
])[];

export const cegcOverallStandings: TournamentStanding[] = currentCegcRows.map(
  ([name, wins, eliminations, placementPoints, points], index) => ({
    rank: index + 1,
    name,
    matchesPlayed: 20,
    wins,
    eliminations,
    placementPoints,
    points,
  }),
);

// Retain the Nov 6 group tables as historical snapshot data.
export const cegcStandings = cegcOverallStandings;

const cegcTeamLogoUrls: Record<string, string> = {
  "Team Apex Gaming": "/images/team-logos/Team Apex Gaming.png",
  "iQOO Team Tamilas": "/images/team-logos/Team Tamilas.png",
  "Team Tamilas": "/images/team-logos/Team Tamilas.png",
  "Gladiators Esports": "/images/team-logos/Gladiators Esports.png",
  "K9 Esports": "/images/team-logos/K9 Esports.png",
  Madkings: "/images/team-logos/Madkings.png",
  MadKings: "/images/team-logos/Madkings.png",
  "GoSolo Epigrotive Gaming": "/images/team-logos/Blitz Epigrotive Gaming.png",
  "Epigrotive Gaming": "/images/team-logos/Blitz Epigrotive Gaming.png",
  "GodLike Esports": "/images/team-logos/Godlike Esports.png",
  "Team Outrage": "/images/team-logos/Team Outrage.png",
  "Genesis Esports": "/images/team-logos/dark-theme/genesis-dark.png",
  "iQOO Orangutan": "/images/team-logos/Team Orangutan.webp",
  Orangutan: "/images/team-logos/Team Orangutan.webp",
  "Revenant XSpark": "/images/team-logos/revenant-xspark.webp",
};

// Tournament records are cross-checked against both event databases; provider labels stay out of the UI.
const tournamentReferenceMap: Record<string, string[]> = {
  "cegc-2026": [
    `${amaze}/bgmi/tournaments/chennai-esports-global-championship-2026`,
    `${amaze}/bgmi/tournaments/chennai-esports-global-championship-2026/standings`,
    `${amaze}/bgmi/tournaments/chennai-esports-global-championship-2026/matches`,
    `${amaze}/bgmi/tournaments/chennai-esports-global-championship-2026/format`,
    `${amaze}/live/cegc-2026`,
    `${liquipedia}/Chennai_Esports_Global_Championship/2026`,
  ],
  "cegc-2025": [
    `${amaze}/bgmi/tournaments/chennai-esports-global-championship-2025-3`,
    `${liquipedia}/Chennai_Esports_Global_Championship/2025`,
  ],
  "pmgc-2026": [
    `${amaze}/pubgm/tournaments`,
    `${liquipedia}/PUBG_Mobile_Global_Championship/2026`,
  ],
  "battlin-open-track-1": [
    `${amaze}/bgmi/tournaments`,
    `${liquipedia}/Battlegrounds_Mobile_India`,
  ],
  "jioblast-gully-wars": [
    `${amaze}/bgmi/tournaments`,
    `${liquipedia}/Battlegrounds_Mobile_India`,
  ],
  "battlin-open-track-2": [
    `${amaze}/bgmi/tournaments`,
    `${liquipedia}/Battlegrounds_Mobile_India`,
  ],
  "bmic-2026": [
    `${amaze}/bgmi/tournaments/battlegrounds-mobile-india-international-cup-2026`,
    `${liquipedia}/Battlegrounds_Mobile_India_International_Cup/2026`,
  ],
  "bmsd-2026": [
    `${amaze}/bgmi/tournaments/battlegrounds-mobile-india-showdown-2026`,
    `${liquipedia}/Battlegrounds_Mobile_India_Showdown/2026`,
  ],
  "bgms-2026": [
    `${amaze}/bgmi/tournaments/bgms-2026`,
    `${liquipedia}/BGMI_Masters_Series/Season_5`,
  ],
  "bmps-2026": [
    `${amaze}/bgmi/tournaments/battlegrounds-mobile-india-pro-series-2026`,
    `${liquipedia}/Battlegrounds_Mobile_India_Pro_Series/2026`,
  ],
  "bgis-2026": [
    `${amaze}/bgmi/tournaments/battlegrounds-mobile-india-series-2026`,
    `${liquipedia}/Battlegrounds_Mobile_India_Series/2026`,
  ],
  "google-play-arena-2026": [
    `${amaze}/bgmi/tournaments/google-play-arena-bgmi`,
    `${amaze}/bgmi/tournaments/google-play-arena-bgmi/standings`,
    `${liquipedia}/Battlegrounds_Mobile_India`,
    "https://www.youtube.com/@NODWINGaming",
  ],
  "iesf-wec-2026": [
    "https://iesf.gg/public/event/284/sub/290?tab=stages",
    "https://iesf.gg/",
  ],
};
tournaments.forEach((tournament) => {
  tournament.referenceUrls = tournamentReferenceMap[tournament.id];
});

const makeParticipants = (
  names: string[],
  route?: string,
): TournamentParticipant[] =>
  names.map((name) => ({ name, ...(route ? { route } : {}) }));
const makeCegcParticipants = (
  names: string[],
  route: string,
): TournamentParticipant[] =>
  names.map((name) => ({
    name,
    route,
    ...(cegcTeamLogoUrls[name] ? { logoUrl: cegcTeamLogoUrls[name] } : {}),
  }));
export const tournamentParticipants: Record<string, TournamentParticipant[]> = {
  "cegc-2025": makeCegcParticipants(
    [
      "Team SouL",
      "True Rippers",
      "Gods Reign",
      "Victores Sumus",
      "Revenant XSpark",
      "Welt Esports",
      "NoNx Esports",
      "FS Esports",
      "Vasista Esports",
      "8Bit",
      "Team Versatile",
      "Autobotz Esports",
      "K9 Esports",
      "Blitz Esports",
      "Cincinnati Kids",
      "Team Tamilas",
    ],
    "Grand Finals",
  ),
  "cegc-2026": [
    ...makeCegcParticipants(
      [
        "Team Apex Gaming",
        "iQOO 8Bit",
        "iQOO Team Tamilas",
        "Gladiators Esports",
        "K9 Esports",
        "GoSolo Epigrotive Gaming",
        "RSPT Official",
        "GoSolo Higgboson",
        "Lastade Esports",
        "4TR Official",
        "Madkings",
        "Raven Esports",
        "Unsigned Esports",
        "Vasista Esports",
        "Myth Official",
        "VR1 Esports",
      ],
      "Group A · Phase 1",
    ),
    ...makeCegcParticipants(
      [
        "GodLike Esports",
        "Wyld Fangs",
        "iQOO Revenant XSpark",
        "iQOO Orangutan",
        "WELT Esports",
        "Mysterious 4",
        "Santa Esports",
        "Blitz Esports",
        "Team Outrage",
        "Meta Ninza",
        "Nebula Esports",
        "Genesis Esports",
        "Thunder Hawks",
        "GoSolo Rapid Chaos",
        "Blue Army",
        "Team AX",
      ],
      "Group B · Phase 1",
    ),
  ],
  "pmgc-2026": makeParticipants(
    [
      "ULF Esports",
      "BRX MSM Esports",
      "AK Gold Esports",
      "Sharper Esports",
      "Bigetron by Vitality",
      "eArena",
      "Team Flash",
      "4Thrives Esports",
      "Horaa Esports",
      "Trained to Kill",
      "The MongolZ",
      "Aurora Gaming",
      "OLD NOT",
      "GOAT Team",
      "4K Esports",
      "iKURD ESPORTS",
      "AlUla Club Esports",
      "Geekay Esports",
      "Nigma Galaxy",
      "R8 Esports",
      "S2G Esports",
      "Gaming Stars Esports",
      "Selibon Esports",
      "BUF Esports",
      "Hustler Crew",
      "Boars Gaming",
      "Wolves Esports",
      "RoW Esports",
      "FURIA",
      "Alpha7 Esports",
      "18 Esports",
      "All Gamers",
      "Weibo Gaming",
      "LGD Gaming",
      "Nongshim RedForce",
      "VARREL",
      "Team SouL",
      "DRX",
    ],
    "Qualified · roster not announced",
  ),
  "google-play-arena-2026": makeParticipants(
    [
      "Orangutan",
      "Team SouL",
      "Revenant XSpark",
      "Nebula Esports",
      "4TR Official",
      "GodLike Esports",
      "Genesis Esports",
      "Thunder Hawks",
      "Team Outrage",
      "Vasista Esports",
      "Epigrotive Gaming",
      "Team 8BIT",
      "Mahi Clutchers",
      "Team AX",
      "Team OK",
      "Team Apex Gaming",
    ],
    "Grand Finals",
  ),
  "bmic-2026": makeParticipants(
    [
      "Nongshim Redforce",
      "DRX",
      "Dplus KIA",
      "Gladiators Esports",
      "Team Outrage",
      "K9 Esports",
      "Daejeon Game PT",
      "Kinotrope Gaming",
      "Team 8BIT",
      "Blitz Esports × Epigrotive Gaming",
      "REIGNITE",
      "Team SouL",
      "FOCUS",
      "Making The Road",
      "VARREL",
      "Versus",
    ],
    "Grand Finals",
  ),
  "bmsd-2026": makeParticipants(
    [
      "Team SouL",
      "Gladiators Esports",
      "Team 8BIT",
      "K9 Esports",
      "Blitz Epigrotive Gaming",
      "Team Outrage",
      "Version1 x Blue Army",
      "Welt Esports",
      "Meta Ninza",
      "Team Apex Gaming",
      "Revenant XSpark",
      "Myth Official",
      "Wyld Fangs",
      "Nebula Esports",
      "GodLike Esports",
      "Genesis Esports",
      "Elite Nova Esports",
      "Team Tamilas",
      "Vasista Esports",
      "Team Aryan",
      "Orangutan",
      "Rapid Chaos Esports",
      "Learn From Past",
      "Cultrex x Zero Ark",
      "7Gods Esports",
      "Madkings Esports",
      "4TR Official",
      "HyperCatz",
      "MYSTERIOUS 4",
      "Reckoning Esports",
      "Raspator Esports",
      "Higgboson Esports",
      "Lastade Esports",
      "Vijay Esports",
      "Quantum Sparks",
      "Iris Esports",
      "Team H4K",
      "Carpe Diem",
      "White Walkers",
      "The Knight Mobs",
      "Santa ESP",
      "SBS Esports",
      "WindGod Esports",
      "GENxFM Esports",
      "Godsent Forever",
      "4Ends Esports",
      "Naqsh Esports",
      "Rising Esports",
    ],
    "Invited · 48-team field",
  ),
  "bgms-2026": makeParticipants(
    [
      "GodLike Esports",
      "Orangutan",
      "Team Outrage",
      "Elite Nova Esports",
      "Gladiators Esports",
      "Team Apex Gaming",
      "Team Tamilas",
      "Vasista Esports",
      "Reckoning Esports",
      "Nebula Esports",
      "8Bit",
      "Genesis Esports",
      "Team SouL",
      "7Gods Esports",
      "Revenant XSpark",
      "Myth Official",
      "Rapid Chaos Esports",
      "Epigrotive Gaming",
      "Zero Ark Official",
      "K9 Esports",
      "Wyld Fangs",
      "Quantum Sparks",
    ],
    "Invited",
  ).concat(
    makeParticipants(
      ["Santa Esports", "White Walkers", "HyperCatz", "Aura x Esports"],
      "TVS Wicked Battles qualifier",
    ),
  ),
  "bmps-2026": [
    ...makeParticipants(
      [
        "GodLike Esports",
        "8Bit",
        "Team SouL",
        "Vasista Esports",
        "Divine Gaming",
        "Orangutan",
        "Victores Sumus",
        "7Gods Esports",
      ],
      "Grand Finals",
    ),
    ...makeParticipants(
      [
        "4TR Official",
        "Team Tamilas",
        "Nebula Esports",
        "Welt Esports",
        "Revenant XSpark",
        "Wyld Fangs",
        "Meta Ninza",
        "WindGod Esports",
        "Gods Reign",
        "Genesis Esports",
        "Reckoning Esports",
        "Autobotz Esports",
        "White Walkers",
        "Zero Ark Official",
        "Higgboson Esports",
        "MYSTERIOUS 4",
      ],
      "Semi Finals",
    ),
    ...makeParticipants(
      [
        "Team H4K",
        "Rapid Chaos Esports",
        "Godsent Esports",
        "Madkings Esports",
        "Jaguar Esports",
        "Myth Official",
        "True Rippers",
        "Naqsh Esports",
        "Team Versatile",
        "Learn From Past",
        "K9 Esports",
        "Troy Tamilans Esports",
        "Team Apex Gaming",
        "Lastade Esports",
        "Quantum Sparks",
        "Team Aryan",
        "Rising Esports",
        "Aura x Esports",
        "Riot Nationz",
        "DCxSCR Esports",
        "Ares Esport",
        "Team RedXRoss",
        "Esports Social",
        "HADX Esports",
        "Santa Esports",
        "Team Doxy",
        "GENxFM Esports",
        "Phoenix Esports",
        "Likitha Esports",
        "T7xOrion Esports",
        "Thundergods x Tortuga Gaming",
        "NoNx Esports",
      ],
      "Survival Stage",
    ),
    ...makeParticipants(
      [
        "Godsent Legions",
        "Someones Dream",
        "Jaapi Esports",
        "7ACESxTRB Esports",
        "Futurise Esports x Empire Originals",
        "Team Flying Esports",
        "Blink Esports",
        "Oops Official",
      ],
      "Eliminated in Qualifiers",
    ),
  ],
};

// Event-locked player lineups. Teams without a confirmed event roster are left unfilled.
export const tournamentRosters: Record<
  string,
  Record<string, TournamentRoster>
> = {
  "cegc-2026": {
    "Team Apex Gaming": {
      captain: "Jellly",
      players: ["Jellly", "Jonathan16", "Hydrooo", "Harsh05"],
      substitutes: ["KioLmao"],
    },
    "iQOO 8Bit": {
      captain: "Juicy",
      players: ["Juicy", "Sarang", "Skipz", "Shubh1"],
      substitutes: ["Shorty"],
    },
    "iQOO Team Tamilas": {
      captain: "MrIGL67",
      players: ["MrIGL67", "Reaper", "justy06", "ProToN"],
      substitutes: ["Troll"],
    },
    "Gladiators Esports": {
      captain: "Neyo",
      players: ["Neyo", "Aquanox", "Justin", "DeltaPG"],
      substitutes: ["Destro"],
    },
    "K9 Esports": {
      captain: "Saumraj",
      players: ["Saumraj", "Taurus06", "Beast", "Viper"],
      substitutes: ["Stranger"],
    },
    "GoSolo Epigrotive Gaming": {
      captain: "Romann",
      players: ["Romann", "Levii", "Fierce", "Proo"],
      substitutes: ["Spirit"],
    },
    "RSPT Official": {
      captain: "Ayden",
      players: ["Ayden", "Maxioso", "Auxin", "FoxOP"],
      substitutes: ["Vpix22"],
    },
    "GoSolo Higgboson": {
      captain: "bunny9",
      players: ["bunny9", "hero", "RshBoy", "wT1GER"],
      substitutes: ["omega"],
    },
    "Lastade Esports": {
      captain: "EviLGOC",
      players: ["EviLGOC", "AfuGOC", "KaalanGOC", "5pyGOC"],
      substitutes: ["MonsterGOC"],
    },
    "4TR Official": {
      captain: "AnonYmous",
      players: ["AnonYmous", "Eggy666", "ViPER", "Arther"],
      substitutes: ["FlexJod"],
    },
    Madkings: {
      captain: "ShadowOG",
      players: ["ShadowOG", "Clutchgoddd", "Nobi", "Godx22"],
      substitutes: ["Smoker46"],
    },
    "Raven Esports": {
      captain: "MORTY",
      players: ["MORTY", "SarwarOG", "PAINsLIVE", "ChandanOp"],
      substitutes: ["JatinOG"],
    },
    "Unsigned Esports": {
      captain: "MOKSH",
      players: ["MOKSH", "RexBoy13", "NinjA", "TiGerOG"],
      substitutes: ["MasTerUwU"],
    },
    "Vasista Esports": {
      captain: "AADIII",
      players: ["AADIII", "KNOWME", "PRATıK69", "Shayaan"],
      substitutes: ["RaGeGoD"],
    },
    "Myth Officials": {
      captain: "DETROX",
      players: ["DETROX", "HARSHIL", "DADDY", "HeXe1707"],
      substitutes: ["LuCiFeR"],
    },
    "VR1 Esports": {
      captain: "Punkk",
      players: ["Punkk", "A1mbot", "S1MPP", "GodZ"],
      substitutes: ["Achukk"],
    },
    "GodLike Esports": {
      captain: "ManYa",
      players: ["ManYa", "SPOWERR", "Admino", "Saum4Y"],
      substitutes: ["Nub"],
    },
    "Wyld Fangs": {
      captain: "SENSEI9og",
      players: ["SENSEI9og", "SPRAYGOD", "GOTEN", "K4NHHA"],
      substitutes: ["Superb"],
    },
    "iQOO Revenant XSpark": {
      captain: "Shadow",
      players: ["Shadow", "Trace", "Pain", "Phoenix"],
      substitutes: ["NinjaJOD"],
    },
    "iQOO Orangutan": {
      captain: "Aaru",
      players: ["Aaru", "WizzGOD", "AKop", "ATTANKI"],
      substitutes: ["Prem"],
    },
    "WELT Esports": {
      captain: "GokulWNL",
      players: ["GokulWNL", "SHYAM", "RICO", "JONNY"],
      substitutes: ["AIMGOD"],
    },
    "Mysterious 4": {
      captain: "Gokuu",
      players: ["Gokuu", "Henry", "GyroGOD", "Rapido"],
      substitutes: ["Noob"],
    },
    "Santa Esports": {
      captain: "BeardBaBa",
      players: ["BeardBaBa", "YuvaOP", "PokoWNL", "DragonOP"],
      substitutes: ["EzOL"],
    },
    "Blitz Esports": {
      captain: "Areeb28",
      players: ["Areeb28", "Lobster", "Ralphie", "Lovish"],
      substitutes: ["Dionysus"],
    },
    "Team Outrage": {
      captain: "omegaaaa",
      players: ["omegaaaa", "slug", "knightū", "ninjaboi"],
      substitutes: ["JDGaming"],
    },
    "Meta Ninza": {
      captain: "Apollozz",
      players: ["Apollozz", "NadeGod", "Javin", "Adonis"],
      substitutes: ["Osmium"],
    },
    "Nebula Esports": {
      captain: "OWAIS",
      players: ["OWAIS", "MAFIAA", "VENOM", "ScaryJoD"],
      substitutes: ["PARITOSH"],
    },
    "Genesis Esports": {
      captain: "Gravity",
      players: ["Gravity", "Fury", "HunterZ", "KRATOS"],
      substitutes: ["Zap01"],
    },
    "Team Hector": {
      captain: "Hectorrr",
      players: ["Hectorrr", "AimGod", "Snowjod", "Termi"],
      substitutes: ["RonY"],
    },
    "GoSolo Rapid Chaos": {
      captain: "FLASH",
      players: ["FLASH", "DhruvG", "frager", "Toxic"],
      substitutes: ["Psycho"],
    },
    "Blue Army": {
      captain: "HONEY",
      players: ["HONEY", "SahilOpAf", "Max", "flawk22"],
      substitutes: ["KING29"],
    },
    "Team AX": {
      captain: "ARYAN14",
      players: ["ARYAN14", "SYRAX", "devotee", "raiden"],
      substitutes: ["pro"],
    },
  },
  "bmic-2026": {
    "Nongshim Redforce": {
      captain: "XZY",
      players: ["XZY", "TIZ1", "HYUNBIN", "SOEZ", "Janchi"],
    },
    DRX: {
      captain: "Qxzzz",
      players: ["Qxzzz", "BINI", "Hoxy", "TRE", "Bigfafa"],
    },
    "Dplus KIA": {
      captain: "chpz",
      players: ["chpz", "Nolbu", "Cyxae", "Porico", "Auto"],
    },
    "Daejeon Game PT": {
      players: ["YoRoRong", "JAEMIN", "JAESUK", "AaRon", "Raychel"],
    },
    "Kinotrope Gaming": { players: ["OZISAN", "TAMR4", "Naoto", "SPORTA"] },
    "Team SouL": {
      captain: "NakuL",
      players: ["NakuL", "Goblin", "Jokerr", "LEGIT", "Thunder"],
    },
    "Team Outrage": {
      captain: "Omega",
      players: ["Omega", "NinjaBoi", "Slug", "Knight"],
    },
    "Team 8BIT": {
      captain: "Juicy",
      players: ["Sarang", "Juicy", "Shubh", "Skipz", "Shorty"],
    },
    "Gladiators Esports": {
      captain: "Neyo",
      players: ["Neyo", "AquaNox", "DeltaPG", "Justin"],
    },
    "K9 Esports": {
      captain: "Saumraj",
      players: ["Saumraj", "SnowJOD", "Taurus06", "Stranger", "Smoker46"],
    },
    "Blitz Esports × Epigrotive Gaming": {
      captain: "Areeb",
      players: ["Areeb", "EGGY", "Lobster", "Ralphie", "FanOP"],
    },
    REIGNITE: {
      captain: "Taiki",
      players: ["Taiki", "YamaK", "miz", "Nagon", "Razzy"],
    },
    "Making The Road": {
      captain: "REX",
      players: ["REX", "相棒最強", "PINE喰", "Garnet", "MTR"],
    },
    VARREL: {
      captain: "泰心",
      players: ["泰心", "p1r", "DokC", "Missile", "ちぽまる"],
    },
    Versus: {
      captain: "MasaX",
      players: ["MasaX", "Reeey", "北斎", "Lumine", "Ace", "MimoriN"],
    },
    FOCUS: { players: ["Hyde", "Mahito", "Mammoth", "Newjeans", "Rizzz"] },
  },
  "bmsd-2026": {
    "Team SouL": {
      captain: "NakuL",
      players: ["NakuL", "Goblin", "Jokerr", "LEGIT", "Thunder"],
    },
    "Gladiators Esports": {
      captain: "Neyo",
      players: ["Neyo", "Justin", "AquaNox", "DeltaPG", "Destro"],
    },
    "Team 8BIT": {
      captain: "Juicy",
      players: ["Sarang", "Juicy", "Shubh", "Skipz", "Shorty"],
    },
    "Team Outrage": {
      captain: "Omega",
      players: ["Omega", "NinjaBoi", "Slug", "Knight"],
    },
    "Team Apex Gaming": {
      captain: "Jelly",
      players: ["Jelly", "Harsh", "Hydro", "Jonathan", "KioLmao"],
    },
    "Revenant XSpark": {
      captain: "NinjaJod",
      players: ["NinjaJod", "Pain", "Proton", "Sukuna", "TraceGod"],
    },
    "Nebula Esports": {
      captain: "Aadi",
      players: ["Aadi", "Arjun", "KRATOS", "Phoenix", "KnowMe"],
    },
    "GodLike Esports": {
      captain: "Manya",
      players: ["Manya", "ADMINO", "Godz", "Saum4y", "Spower"],
    },
    "K9 Esports": {
      captain: "Saumraj",
      players: ["Saumraj", "SnowJOD", "Smoker46", "Taurus06", "Stranger"],
    },
    "Myth Official": {
      captain: "Detrox",
      players: ["Lucifer", "Daddy", "Detrox", "Harshil", "Aryton"],
    },
    "Wyld Fangs": {
      captain: "SENSEI",
      players: ["Kanha", "SENSEI", "Goten", "SPRAYGOD", "Sam999"],
    },
    "Genesis Esports": {
      captain: "GravityJOD",
      players: ["HunterZ", "Zap", "GravityJOD", "FurY", "VipeR"],
    },
    "Blitz Epigrotive Gaming": {
      players: ["Areeb", "EGGY", "Lobster", "Ralphie", "FanOP"],
    },
    "Version1 x Blue Army": {
      captain: "Punkk",
      players: ["Punkk", "Omega", "Termi", "Shayaan", "Achuk"],
    },
    "Welt Esports": {
      captain: "GokulWNL",
      players: ["DragonOP", "PokoWNL", "Rico", "SHYAM", "GokulWNL"],
    },
    "Meta Ninza": {
      captain: "Shadow7",
      players: ["Fierce", "Apollo", "Auxin", "Shadow7", "javin"],
    },
    "Elite Nova Esports": {
      captain: "Owais",
      players: ["Owais", "Mafia36", "VeNoM", "ScaryJod", "Paritosh"],
    },
    "Team Tamilas": {
      captain: "MrIGL",
      players: ["Reaper", "MrIGL", "MantyOP", "JustyOp", "AIMGOD"],
    },
    "Vasista Esports": {
      captain: "Hector",
      players: ["Rony", "Beast", "Dionysus", "A1mbot", "Hector"],
    },
    "Team Aryan": { players: ["Aryan", "Devotee", "Syrax", "Raiden", "PRO"] },
    Orangutan: {
      captain: "Aaru",
      players: ["Aaru", "AKop", "WizzGOD", "Attanki"],
    },
    "Rapid Chaos Esports": {
      captain: "FLASH",
      players: ["FLASH", "PSYCHO", "Fragger", "Toxic", "DhruvOG"],
    },
    "Learn From Past": {
      captain: "HONEY",
      players: ["HONEY", "JDGamingYT", "Yash", "MAX", "Ryu"],
    },
    "Cultrex x Zero Ark": {
      captain: "Morty",
      players: ["JatinOG", "Morty", "ChandanOP", "SarwarOG", "PainIsLive"],
    },
    "7Gods Esports": {
      captain: "Moksh",
      players: ["Moksh", "Ninjuu", "NinjA", "Rexboy", "Noir99"],
    },
    "Madkings Esports": {
      captain: "SHADOW",
      players: ["Troye", "SIMP", "SHADOW", "ClutchGod", "Nobi"],
    },
    "4TR Official": {
      captain: "Anonymous",
      players: ["Anonymous", "Rapido", "FlexJod", "Arther", "Viper"],
    },
    HyperCatz: {
      captain: "Hexe",
      players: ["SKETCH", "xHiTMAN", "Spiriit", "Hexe", "BeasT"],
    },
    "MYSTERIOUS 4": { players: ["GOKU", "NAMAN", "krsna", "Henry", "Noob"] },
    "Reckoning Esports": {
      captain: "Roman",
      players: ["SahilOPAF", "Roman", "Lovish", "Levi", "ProBGMI"],
    },
    "Raspator Esports": { players: ["Ayden", "Maxioso", "Hesperos", "Jazzy"] },
    "Higgboson Esports": {
      captain: "Bunny",
      players: ["HEROO", "RushBoy", "Godx", "WhiteTiger", "Bunny"],
    },
    "Lastade Esports": {
      players: ["ShaDow", "Kaalan", "Evil", "AFU", "SpyOp"],
    },
    "Vijay Esports": {
      players: ["SycnoOG", "Litboii", "Zucksyyy", "JONNY", "STUNN"],
    },
    "Quantum Sparks": {
      captain: "ScoutOP",
      players: ["Yashuu", "ScoutOP", "MasTer", "Archit", "Daksh"],
    },
    "Iris Esports": {
      captain: "TapGod",
      players: ["TapGod", "Arto", "Chokeboy", "YprBolte", "Harshu"],
    },
    "Team H4K": { players: ["Sujal", "RageGod", "Mac", "Nodii", "Wizard"] },
    "Carpe Diem": {
      players: ["GamlaBoy", "Insidious", "PHANTOM", "K47", "FuZzy"],
    },
    "White Walkers": {
      captain: "DreamS",
      players: ["Veyron", "AnujTooOP", "Beast04", "DreamS"],
    },
    "The Knight Mobs": {
      players: ["Armxn", "Superb", "Zeref", "Lucifer999", "Amaan"],
    },
    "Santa ESP": {
      captain: "Alpha05",
      players: ["Alpha05", "BanditGod", "CoFFIN", "PUNISHER11", "ADONIS"],
    },
    "SBS Esports": { players: ["Aadi07", "Pratik69", "Prince", "Shockwave"] },
    "WindGod Esports": {
      captain: "Ryzen",
      players: ["Ryzen", "InfinityOP", "Kyzer", "Probot", "RIOO"],
    },
    "GENxFM Esports": {
      players: ["dipop", "Damuuu78", "Ghost", "Bunny14", "MoGLiOp"],
    },
    "Godsent Forever": {
      players: ["RanveerOG", "Nihu", "Matrix", "Yamiii", "Pratham"],
    },
    "4Ends Esports": {
      players: ["BadOP", "GyroGod", "Joyesh", "Superman", "MannyJOD"],
    },
    "Naqsh Esports": {
      captain: "Wanted",
      players: ["KrishOP", "FraggerNUB", "Kalyug", "Dope", "Wanted"],
    },
    "Rising Esports": {
      players: ["BeardBaba", "EzoL", "Foul619", "YuvaOP", "FoxOP"],
    },
  },
  "bmps-2026": {
    "GodLike Esports": {
      captain: "Manya",
      players: ["Manya", "ADMINO", "Saumay", "Spower", "Godz", "Smxkie"],
    },
    "8Bit": {
      captain: "Juicy",
      players: ["Juicy", "Sarang", "Skipz", "Shubh", "Shorty"],
    },
    "Team SouL": {
      captain: "NakuL",
      players: ["NakuL", "Goblin", "LEGIT", "Jokerr", "Thunder"],
    },
    "Vasista Esports": {
      captain: "Hector",
      players: ["Hector", "Beast", "A1mbot", "Rony", "Dionysus"],
    },
    "Divine Gaming": {
      captain: "Omega",
      players: ["Omega", "Slug", "NinjaBoi", "Knight", "Amit"],
    },
    Orangutan: {
      captain: "Aaru",
      players: ["Aaru", "AK", "WizzGOD", "Attanki", "Prem"],
    },
    "Victores Sumus": {
      captain: "Owais",
      players: ["Owais", "VeNoM", "ScaryJod", "Mafia36", "Paritosh"],
    },
    "7Gods Esports": {
      captain: "Moksh",
      players: ["Moksh", "Noir99", "Ninjuu", "Rexboy", "NinjA"],
    },
    "4TR Official": {
      captain: "Anonymous",
      players: ["Anonymous", "VipeR", "Arther", "Rapido", "FlexJod"],
    },
    "Team Tamilas": {
      captain: "MrIGL",
      players: ["MrIGL", "Reaper", "AIMGOD", "JustyOp", "MantyOP"],
    },
    "Nebula Esports": {
      captain: "Aadi",
      players: ["Aadi", "KnowMe", "Phoenix", "KRATOS", "Arjun"],
    },
    "Welt Esports": {
      captain: "GokulWNL",
      players: ["GokulWNL", "Shyam", "Rico", "DragonOP", "PokoWNL"],
    },
    "Revenant XSpark": {
      captain: "NinjaJOD",
      players: ["NinjaJOD", "Proton", "Tracegod", "Pain09", "Sukuna"],
    },
    "Wyld Fangs": {
      players: ["SENSEI", "SPRAYGOD", "Goten", "Kanha", "Sam999"],
    },
    "Meta Ninza": {
      captain: "Shadow7",
      players: ["Shadow7", "Fierce", "Apollo", "Javin", "Auxin", "Osmium"],
    },
    "WindGod Esports": {
      captain: "RyzeN",
      players: ["RyzeN", "InfinityOP", "Kyzer", "Probot", "RIOO"],
    },
    "Genesis Esports": {
      captain: "GravityJOD",
      players: ["GravityJOD", "ViPER", "HunterZ", "FurY", "Zap"],
    },
    "Reckoning Esports": {
      captain: "Roman",
      players: ["Roman", "Lovish", "Levi", "SahilOPAF", "ProBGMI"],
    },
    "White Walkers": {
      captain: "DreamS",
      players: ["DreamS", "Veyron", "AnujTooOP", "Beast04", "Aryzen"],
    },
    "Higgboson Esports": {
      captain: "Bunny",
      players: ["Bunny", "HEROO", "RushBoy", "Godx", "WhiteTiger"],
    },
    "MYSTERIOUS 4": {
      captain: "GOKU",
      players: ["GOKU", "Naman", "Nooob", "Henry", "KRSNAJOD19"],
    },
    "Myth Official": {
      captain: "Detrox",
      players: ["Detrox", "Lucifer", "Daddy", "Harshil", "Aryton"],
    },
    "Rapid Chaos Esports": {
      captain: "FLASH",
      players: ["FLASH", "Psycho", "Toxic", "DhruvOG", "fragger"],
    },
    "Team H4K": {
      captain: "Sujal",
      players: ["Sujal", "RageGod", "Wizard", "Mac", "Nodii"],
    },
    "Madkings Esports": {
      captain: "SHADOW",
      players: ["SHADOW", "ClutchGod", "SIMP", "Troye", "Nobi"],
    },
    "Jaguar Esports": {
      captain: "BHAALU",
      players: ["BHAALU", "AVNISHOP", "Avanza", "SHOGUN", "PIXIEOP"],
    },
    "Team Apex Gaming": {
      captain: "Jelly",
      players: ["Jelly", "JONATHAN", "KioLmao", "Hydro", "Harsh"],
    },
    "Team Aryan": {
      captain: "Aryan",
      players: ["Aryan", "Devotee", "Syrax", "Raiden", "PRO"],
    },
    "True Rippers": {
      captain: "Punkk",
      players: ["Punkk", "Omega", "Termi", "Shayaan", "Achuk"],
    },
    "Team Versatile": {
      captain: "Rexx64",
      players: ["Rexx64", "SmoKeR", "ClixOp", "Spartan9", "Keshu99"],
    },
    "Learn From Past": {
      captain: "Honey",
      players: ["Honey", "MAX", "JDGamingYT", "Ryu", "Yash"],
    },
    "K9 Esports": {
      captain: "Saumraj",
      players: ["Saumraj", "SnowJOD", "Taurus06", "Smoker46", "Stranger"],
    },
    "Troy Tamilans Esports": {
      captain: "Ayden",
      players: ["Ayden", "Maxioso", "Lens06", "Hesperos", "Jazzy"],
    },
    "Lastade Esports": {
      captain: "ShaDow",
      players: ["ShaDow", "Evil", "Kaalan", "SpyOp", "AFU"],
    },
    "Quantum Sparks": {
      captain: "Sc0utOP",
      players: ["Sc0utOP", "MasTer", "Archit", "Yashu", "Daksh"],
    },
    "Rising Esports": {
      captain: "BeardBaba",
      players: ["BeardBaba", "EzOL", "FouL619", "YuvaOP", "FoxOP"],
    },
    "Riot Nationz": {
      captain: "AADI",
      players: ["AADI", "Eezy", "Sunoj", "punk", "Dollar"],
    },
    "DCxSCR Esports": {
      captain: "TapGod",
      players: ["TapGod", "Arto", "Chokeboy", "YprBolte", "Harshu"],
    },
    "Ares Esport": {
      captain: "ErrorOG",
      players: ["ErrorOG", "BIJOY", "Knuckle", "BAITERR", "CluTchBoi"],
    },
    "Naqsh Esports": {
      captain: "PmwiIGL",
      players: ["PmwiIGL", "OwenOG", "Skillfull", "InfGod", "Executor"],
    },
    "Team RedXRoss": {
      captain: "Lucifer999",
      players: ["Lucifer999", "Armxn", "Zeref", "Superb", "Amaan"],
    },
    "Esports Social": {
      captain: "BaDop",
      players: ["BaDop", "MannyJOD", "GyroGOD", "Joyesh", "SuperMan"],
    },
    "HADX Esports": {
      captain: "Cypher",
      players: ["Cypher", "CEAZAR", "HOPE", "JAXXX", "Rishii", "Guraseem"],
    },
    "Team Doxy": {
      captain: "Doxy",
      players: ["Doxy", "Unq21", "DeathGOD", "YepezZzZ", "BeasTboyyyy"],
    },
    "GENxFM Esports": {
      players: ["dipop", "damuuu78", "ghost", "buNnY14", "moGLiOp"],
    },
    "Phoenix Esports": {
      captain: "EclipseOP",
      players: ["EclipseOP", "frenzyOkoK", "VENGEANCE", "Faith", "Arnav"],
    },
    "Likitha Esports": {
      captain: "DanieL",
      players: ["DanieL", "INFERNOO", "Starboyy", "Zemo", "Fusion"],
    },
    "T7xOrion Esports": {
      captain: "Cabeza03",
      players: ["Cabeza03", "Mudit", "Fantom09", "Firoo07", "Reverse"],
    },
    "Thundergods x Tortuga Gaming": {
      captain: "Abhi",
      players: ["Abhi", "Fragger", "Clozy9", "Icy", "Rambo"],
    },
    "NoNx Esports": {
      captain: "Aman",
      players: ["Aman", "Syrus", "Stunner", "Hexy", "DGbot"],
    },
    "Godsent Legions": {
      captain: "HarshOg",
      players: ["HarshOg", "Master", "ToXic26", "Emperor", "Skepp"],
    },
    "Someones Dream": {
      captain: "Dizzy18",
      players: ["Dizzy18", "Iscream26", "Ghostfxce", "KaranNotOP", "Goten69"],
    },
    "Jaapi Esports": {
      captain: "Dreamss",
      players: ["Dreamss", "ExploseR", "SKOP", "CatalysT", "Ghost"],
    },
    "7ACESxTRB Esports": {
      captain: "Coder",
      players: ["Coder", "Kraxx", "Gonu", "Ammyjod", "Rolex"],
    },
    "Futurise Esports x Empire Originals": {
      captain: "Norm4nJR",
      players: ["Norm4nJR", "Commando", "WarBoy", "ToNY", "Shooter9"],
    },
    "Team Flying Esports": {
      captain: "WhyBro1",
      players: ["WhyBro1", "JATT", "Hunter", "notKnowme", "Cobra"],
    },
    "Blink Esports": {
      captain: "MaYaNK",
      players: ["MaYaNK", "Profesir", "Jayesh", "HardikUG", "NexXuS"],
    },
    "Oops Official": {
      captain: "RaiX",
      players: ["RaiX", "AffuOP", "Element", "Reaper", "Zentrix777"],
    },
    "Autobotz Esports": {
      captain: "Areeb",
      players: ["Areeb", "EGGY", "Lobster", "Ralphie", "FanOP"],
    },
    "Gods Reign": {
      captain: "Neyo",
      players: ["Neyo", "Justin", "DeltaPG", "AquaNox", "Destro"],
    },
    "Godsent Esports": {
      captain: "FraGGy19",
      players: ["FraGGy19", "Levii911", "JunaidOG", "HunTRO", "Revenge4uu"],
    },
    "Zero Ark Official": {
      captain: "Morty",
      players: ["Morty", "PainIsLive", "JatinOG", "ChandanOP", "SarwarOG"],
    },
    "Aura x Esports": {
      captain: "Wanted",
      players: ["Wanted", "KrisOp", "FraggerNub", "KALYUG", "Dope"],
    },
    "Santa Esports": {
      captain: "Alpha05",
      players: ["Alpha05", "ADONIS", "PUNISHER11", "CoFFIN", "BanditGod"],
    },
  },
  "bgms-2026": {
    "GodLike Esports": {
      captain: "Manya",
      players: ["Manya", "ADMINO", "Saum4y", "Spower", "Godz"],
    },
    Orangutan: {
      captain: "Aaru",
      players: ["Aaru", "AK", "WizzGOD", "Attanki"],
    },
    "Team Outrage": {
      captain: "Omega",
      players: ["Omega", "Slug", "NinjaBoi", "Knight"],
    },
    "Elite Nova Esports": {
      captain: "Owais",
      players: ["Owais", "VeNoM", "ScaryJod", "Mafia36", "Paritosh"],
    },
    "Gladiators Esports": {
      captain: "Neyo",
      players: ["Neyo", "Justin", "DeltaPG", "AquaNox", "Destro"],
    },
    "Team Apex Gaming": {
      captain: "Jelly",
      players: ["Jelly", "JONATHAN", "Harsh", "Hydro", "KioLmao"],
    },
    "Team Tamilas": {
      captain: "MrIGL",
      players: ["MrIGL", "Reaper", "AIMGOD", "JustyOp", "MantyOP"],
    },
    "Vasista Esports": {
      captain: "Hector",
      players: ["Hector", "Beast", "A1mbot", "Rony", "Dionysus"],
    },
    "Reckoning Esports": {
      captain: "Roman",
      players: ["Roman", "Lovish", "Levi", "SahilOPAF", "ProBGMI"],
    },
    "Nebula Esports": {
      captain: "Aadi",
      players: ["Aadi", "KnowMe", "Phoenix", "KRATOS", "Arjun"],
    },
    "8Bit": {
      captain: "Juicy",
      players: ["Juicy", "Sarang", "Skipz", "Shubh"],
    },
    "Genesis Esports": {
      captain: "GravityJOD",
      players: ["GravityJOD", "ViPER", "HunterZ", "FurY", "Zap"],
    },
    "Team SouL": {
      captain: "NakuL",
      players: ["NakuL", "Goblin", "LEGIT", "Jokerr", "Thunder"],
    },
    "7Gods Esports": {
      captain: "Moksh",
      players: ["Moksh", "Noir99", "Ninjuu", "Rexboy", "NinjA"],
    },
    "Revenant XSpark": {
      captain: "NinjaJOD",
      players: ["NinjaJOD", "Proton", "Tracegod", "Pain09", "Sukuna"],
    },
    "Myth Official": {
      captain: "Detrox",
      players: ["Detrox", "Lucifer", "Daddy", "Harshil", "Aryton"],
    },
    "Rapid Chaos Esports": {
      captain: "FLASH",
      players: ["FLASH", "Psycho", "Toxic", "DhruvOG", "fragger"],
    },
    "Epigrotive Gaming": {
      captain: "Areeb",
      players: ["Areeb", "EGGY", "Lobster", "Ralphie", "FanOP"],
    },
    "Zero Ark Official": {
      captain: "Morty",
      players: ["Morty", "PainIsLive", "JatinOG", "ChandanOP", "SarwarOG"],
    },
    "K9 Esports": {
      captain: "Saumraj",
      players: ["Saumraj", "SnowJOD", "Stranger", "Taurus06", "Smoker46"],
    },
    "Wyld Fangs": {
      captain: "SENSEI",
      players: ["SENSEI", "SPRAYGOD", "Goten", "Kanha", "Sam999"],
    },
    "Quantum Sparks": {
      captain: "Sc0utOP",
      players: ["Sc0utOP", "MasTer", "Archit", "Yashu", "Daksh", "Ash"],
    },
    "Santa Esports": {
      captain: "Alpha05",
      players: ["Alpha05", "ADONIS", "PUNISHER11", "CoFFIN", "BanditGod"],
    },
    "White Walkers": {
      captain: "DreamS",
      players: ["DreamS", "Veyron", "AnujTooOP", "Beast04"],
    },
    HyperCatz: {
      captain: "Hexe",
      players: ["Hexe", "SKETCH", "xHiTMAN", "BeasT", "Spiriit"],
    },
    "Aura x Esports": {
      captain: "Wanted",
      players: ["Wanted", "KrisOp", "FraggerNub", "KALYUG", "Dope"],
    },
  },
};

export const tournamentStandings: Record<string, TournamentStanding[]> = {
  "cegc-2025": [
    { rank: 1, name: "Team SouL", points: 162 },
    { rank: 2, name: "True Rippers", points: 136 },
    { rank: 3, name: "Gods Reign", points: 134 },
    { rank: 4, name: "Victores Sumus", points: 117 },
    { rank: 5, name: "Revenant XSpark", points: 108 },
    { rank: 6, name: "Welt Esports", points: 97 },
    { rank: 7, name: "NoNx Esports", points: 97 },
    { rank: 8, name: "FS Esports", points: 96 },
    { rank: 9, name: "Vasista Esports", points: 94 },
    { rank: 10, name: "8Bit", points: 94 },
    { rank: 11, name: "Team Versatile", points: 93 },
    { rank: 12, name: "Autobotz Esports", points: 86 },
    { rank: 13, name: "K9 Esports", points: 79 },
    { rank: 14, name: "Blitz Esports", points: 72 },
    { rank: 15, name: "Cincinnati Kids", points: 60 },
    { rank: 16, name: "Team Tamilas", points: 39 },
  ],
  "bmic-2026": [
    {
      rank: 1,
      name: "Nongshim Redforce",
      points: 233,
      wins: 5,
      placementPoints: 85,
      eliminations: 148,
    },
    {
      rank: 2,
      name: "DRX",
      points: 151,
      wins: 2,
      placementPoints: 52,
      eliminations: 99,
    },
    {
      rank: 3,
      name: "Dplus KIA",
      points: 149,
      wins: 3,
      placementPoints: 61,
      eliminations: 88,
    },
    {
      rank: 4,
      name: "Gladiators Esports",
      points: 144,
      wins: 3,
      placementPoints: 46,
      eliminations: 98,
    },
    {
      rank: 5,
      name: "Team Outrage",
      points: 125,
      wins: 2,
      placementPoints: 42,
      eliminations: 83,
    },
    {
      rank: 6,
      name: "K9 Esports",
      points: 116,
      wins: 2,
      placementPoints: 36,
      eliminations: 80,
    },
    {
      rank: 7,
      name: "Daejeon Game PT",
      points: 112,
      wins: 0,
      placementPoints: 25,
      eliminations: 87,
    },
    {
      rank: 8,
      name: "Kinotrope Gaming",
      points: 95,
      wins: 0,
      placementPoints: 33,
      eliminations: 62,
    },
    {
      rank: 9,
      name: "Team 8BIT",
      points: 93,
      wins: 0,
      placementPoints: 27,
      eliminations: 66,
    },
    {
      rank: 10,
      name: "Blitz Esports × Epigrotive Gaming",
      points: 89,
      wins: 0,
      placementPoints: 30,
      eliminations: 59,
    },
    {
      rank: 11,
      name: "REIGNITE",
      points: 88,
      wins: 0,
      placementPoints: 38,
      eliminations: 50,
    },
    {
      rank: 12,
      name: "Team SouL",
      points: 87,
      wins: 0,
      placementPoints: 18,
      eliminations: 69,
    },
    {
      rank: 13,
      name: "FOCUS",
      points: 81,
      wins: 0,
      placementPoints: 26,
      eliminations: 55,
    },
    {
      rank: 14,
      name: "Making The Road",
      points: 75,
      wins: 0,
      placementPoints: 26,
      eliminations: 49,
    },
    {
      rank: 15,
      name: "VARREL",
      points: 64,
      wins: 1,
      placementPoints: 21,
      eliminations: 43,
    },
    {
      rank: 16,
      name: "Versus",
      points: 23,
      wins: 0,
      placementPoints: 10,
      eliminations: 13,
    },
  ],
  "bgis-2026": [
    {
      rank: 1,
      name: "Team SouL",
      points: 173,
      wins: 2,
      placementPoints: 54,
      eliminations: 119,
    },
    {
      rank: 2,
      name: "Genesis Esports",
      points: 169,
      wins: 2,
      placementPoints: 49,
      eliminations: 120,
    },
    {
      rank: 3,
      name: "Orangutan",
      points: 132,
      wins: 2,
      placementPoints: 40,
      eliminations: 92,
    },
    {
      rank: 4,
      name: "Victores Sumus",
      points: 128,
      wins: 2,
      placementPoints: 49,
      eliminations: 79,
    },
    {
      rank: 5,
      name: "GodLike Esports",
      points: 118,
      wins: 2,
      placementPoints: 28,
      eliminations: 90,
    },
    {
      rank: 6,
      name: "K9 Esports",
      points: 117,
      wins: 2,
      placementPoints: 41,
      eliminations: 76,
    },
    {
      rank: 7,
      name: "Revenant XSpark",
      points: 114,
      wins: 0,
      placementPoints: 30,
      eliminations: 84,
    },
    {
      rank: 8,
      name: "Wyld Fangs",
      points: 112,
      wins: 2,
      placementPoints: 48,
      eliminations: 64,
    },
    {
      rank: 9,
      name: "Vasista Esports",
      points: 103,
      wins: 1,
      placementPoints: 35,
      eliminations: 68,
    },
    {
      rank: 10,
      name: "Nebula Esports",
      points: 100,
      wins: 1,
      placementPoints: 40,
      eliminations: 60,
    },
    {
      rank: 11,
      name: "Learn From Past",
      points: 97,
      wins: 0,
      placementPoints: 38,
      eliminations: 59,
    },
    {
      rank: 12,
      name: "Meta Ninza",
      points: 95,
      wins: 1,
      placementPoints: 31,
      eliminations: 64,
    },
    {
      rank: 13,
      name: "Myth Official",
      points: 90,
      wins: 0,
      placementPoints: 27,
      eliminations: 63,
    },
    {
      rank: 14,
      name: "Reckoning Esports",
      points: 89,
      wins: 1,
      placementPoints: 32,
      eliminations: 57,
    },
    {
      rank: 15,
      name: "Team Tamilas",
      points: 81,
      wins: 0,
      placementPoints: 20,
      eliminations: 61,
    },
    {
      rank: 16,
      name: "Welt Esports",
      points: 62,
      wins: 0,
      placementPoints: 14,
      eliminations: 48,
    },
  ],
  "bmsd-2026": [
    {
      rank: 1,
      name: "Team SouL",
      points: 155,
      wins: 2,
      placementPoints: 52,
      eliminations: 103,
    },
    {
      rank: 2,
      name: "Gladiators Esports",
      points: 141,
      wins: 2,
      placementPoints: 58,
      eliminations: 83,
    },
    {
      rank: 3,
      name: "Team 8BIT",
      points: 140,
      wins: 3,
      placementPoints: 51,
      eliminations: 89,
    },
    {
      rank: 4,
      name: "K9 Esports",
      points: 135,
      wins: 2,
      placementPoints: 52,
      eliminations: 83,
    },
    {
      rank: 5,
      name: "Epigrotive Gaming",
      points: 133,
      wins: 2,
      placementPoints: 50,
      eliminations: 83,
    },
    {
      rank: 6,
      name: "Team Outrage",
      points: 123,
      wins: 1,
      placementPoints: 36,
      eliminations: 87,
    },
    {
      rank: 7,
      name: "VR1 Esports",
      points: 122,
      wins: 2,
      placementPoints: 39,
      eliminations: 83,
    },
    {
      rank: 8,
      name: "Welt Esports",
      points: 120,
      wins: 2,
      placementPoints: 45,
      eliminations: 75,
    },
    {
      rank: 9,
      name: "Meta Ninza",
      points: 113,
      wins: 0,
      placementPoints: 38,
      eliminations: 75,
    },
    {
      rank: 10,
      name: "Team Apex Gaming",
      points: 98,
      wins: 1,
      placementPoints: 39,
      eliminations: 59,
    },
    {
      rank: 11,
      name: "Revenant XSpark",
      points: 89,
      wins: 1,
      placementPoints: 19,
      eliminations: 70,
    },
    {
      rank: 12,
      name: "Myth Official",
      points: 88,
      wins: 0,
      placementPoints: 24,
      eliminations: 64,
    },
    {
      rank: 13,
      name: "Wyld Fangs",
      points: 85,
      wins: 0,
      placementPoints: 21,
      eliminations: 64,
    },
    {
      rank: 14,
      name: "Nebula Esports",
      points: 83,
      wins: 0,
      placementPoints: 23,
      eliminations: 60,
    },
    {
      rank: 15,
      name: "GodLike Esports",
      points: 68,
      wins: 0,
      placementPoints: 15,
      eliminations: 53,
    },
    {
      rank: 16,
      name: "Genesis Esports",
      points: 67,
      wins: 0,
      placementPoints: 14,
      eliminations: 53,
    },
  ],
  "bgms-2026": [
    {
      rank: 1,
      name: "Nebula Esports",
      points: 210,
      wins: 4,
      placementPoints: 66,
      eliminations: 116,
    },
    {
      rank: 2,
      name: "Gladiators Esports",
      points: 189,
      wins: 4,
      placementPoints: 62,
      eliminations: 114,
    },
    {
      rank: 3,
      name: "Orangutan",
      points: 187,
      wins: 3,
      placementPoints: 46,
      eliminations: 120,
    },
    {
      rank: 4,
      name: "Rapid Chaos Esports",
      points: 170,
      wins: 1,
      placementPoints: 57,
      eliminations: 93,
    },
    {
      rank: 5,
      name: "Team Apex Gaming",
      points: 163,
      wins: 1,
      placementPoints: 43,
      eliminations: 90,
    },
    {
      rank: 6,
      name: "Reckoning Esports",
      points: 153,
      wins: 1,
      placementPoints: 58,
      eliminations: 82,
    },
    {
      rank: 7,
      name: "Team Tamilas",
      points: 136,
      wins: 1,
      placementPoints: 38,
      eliminations: 76,
    },
    {
      rank: 8,
      name: "Team SouL",
      points: 136,
      wins: 1,
      placementPoints: 29,
      eliminations: 79,
    },
    {
      rank: 9,
      name: "Genesis Esports",
      points: 135,
      wins: 0,
      placementPoints: 23,
      eliminations: 92,
    },
    {
      rank: 10,
      name: "Revenant XSpark",
      points: 131,
      wins: 1,
      placementPoints: 19,
      eliminations: 85,
    },
    {
      rank: 11,
      name: "Team 8BIT",
      points: 126,
      wins: 1,
      placementPoints: 18,
      eliminations: 74,
    },
    {
      rank: 12,
      name: "Elite Nova Esports",
      points: 120,
      wins: 0,
      placementPoints: 28,
      eliminations: 78,
    },
    {
      rank: 13,
      name: "7Gods Esports",
      points: 116,
      wins: 0,
      placementPoints: 25,
      eliminations: 65,
    },
    {
      rank: 14,
      name: "Team Outrage",
      points: 102,
      wins: 0,
      placementPoints: 22,
      eliminations: 66,
    },
    {
      rank: 15,
      name: "Wyld Fangs",
      points: 93,
      wins: 0,
      placementPoints: 18,
      eliminations: 67,
    },
    {
      rank: 16,
      name: "Myth Official",
      points: 84,
      wins: 0,
      placementPoints: 24,
      eliminations: 49,
    },
  ],
  "bmps-2026": [
    {
      rank: 1,
      name: "GodLike Esports",
      points: 162,
      wins: 2,
      placementPoints: 58,
      eliminations: 104,
    },
    {
      rank: 2,
      name: "Divine Gaming",
      points: 152,
      wins: 2,
      placementPoints: 56,
      eliminations: 96,
    },
    {
      rank: 3,
      name: "Victores Sumus",
      points: 133,
      wins: 2,
      placementPoints: 54,
      eliminations: 79,
    },
    {
      rank: 4,
      name: "Gods Reign",
      points: 128,
      wins: 2,
      placementPoints: 35,
      eliminations: 93,
    },
    {
      rank: 5,
      name: "Team Apex Gaming",
      points: 123,
      wins: 2,
      placementPoints: 28,
      eliminations: 95,
    },
    {
      rank: 6,
      name: "Orangutan",
      points: 119,
      wins: 1,
      placementPoints: 41,
      eliminations: 78,
    },
    {
      rank: 7,
      name: "Team Tamilas",
      points: 116,
      wins: 1,
      placementPoints: 38,
      eliminations: 78,
    },
    {
      rank: 8,
      name: "Vasista Esports",
      points: 113,
      wins: 2,
      placementPoints: 37,
      eliminations: 76,
    },
    {
      rank: 9,
      name: "Reckoning Esports",
      points: 111,
      wins: 2,
      placementPoints: 43,
      eliminations: 68,
    },
    {
      rank: 10,
      name: "Nebula Esports",
      points: 107,
      wins: 1,
      placementPoints: 34,
      eliminations: 73,
    },
    {
      rank: 11,
      name: "Team 8BIT",
      points: 103,
      wins: 0,
      placementPoints: 30,
      eliminations: 73,
    },
    {
      rank: 12,
      name: "Genesis Esports",
      points: 99,
      wins: 0,
      placementPoints: 29,
      eliminations: 70,
    },
    {
      rank: 13,
      name: "Team SouL",
      points: 96,
      wins: 1,
      placementPoints: 30,
      eliminations: 66,
    },
    {
      rank: 14,
      name: "7Gods Esports",
      points: 95,
      wins: 1,
      placementPoints: 31,
      eliminations: 64,
    },
    {
      rank: 15,
      name: "Revenant XSpark",
      points: 86,
      wins: 0,
      placementPoints: 19,
      eliminations: 67,
    },
    {
      rank: 16,
      name: "Myth Official",
      points: 63,
      wins: 0,
      placementPoints: 13,
      eliminations: 50,
    },
  ],
};

export const tournamentStageStandings: Record<
  string,
  Array<{
    stage: string;
    standings: TournamentStanding[];
  }>
> = {};

for (const item of tournaments.filter(
  (entry) =>
    entry.isArchiveEdition && entry.winner && !tournamentStandings[entry.id],
)) {
  tournamentStandings[item.id] = [item.winner, item.runnerUp, item.thirdPlace]
    .filter((name): name is string => Boolean(name))
    .map((name, index) => ({ rank: index + 1, name }));
}

export const tournamentPrizes: Record<string, TournamentPrize[]> = {
  "cegc-2025": [
    { place: "1st · Team SouL", amount: "₹21,50,000" },
    { place: "2nd · True Rippers", amount: "₹11,00,000" },
    { place: "3rd · Gods Reign", amount: "₹5,00,000" },
    { place: "4th · Victores Sumus", amount: "₹2,85,000" },
    { place: "5th · Revenant XSpark", amount: "₹2,25,000" },
    { place: "6th · Welt Esports", amount: "₹2,00,000" },
    { place: "7th · NoNx Esports", amount: "₹1,60,000" },
    { place: "8th · FS Esports", amount: "₹1,30,000" },
    { place: "9th · Vasista Esports", amount: "₹50,000" },
    { place: "10th · 8Bit", amount: "₹50,000" },
    { place: "Finals MVP · Hydro", amount: "₹50,000" },
    { place: "Best IGL · NakuL", amount: "₹50,000" },
    { place: "WWCD award · Team SouL", amount: "₹50,000" },
  ],
  "bmic-2026": [
    { place: "1st · Nongshim Redforce", amount: "₹30,00,000" },
    { place: "2nd · DRX", amount: "₹15,00,000" },
    { place: "3rd · Dplus", amount: "₹10,00,000" },
    { place: "4th · Gladiators Esports", amount: "₹7,50,000" },
    { place: "5th · Team Outrage", amount: "₹6,25,000" },
    { place: "6th · K9 Esports", amount: "₹4,50,000" },
    { place: "7th · Daejeon Game PT", amount: "₹3,75,000" },
    { place: "8th · Kinotrope Gaming", amount: "₹3,75,000" },
    { place: "9th · 8BIT", amount: "₹2,50,000" },
    { place: "10th · Blitz Esports × Epigrotive Gaming", amount: "₹2,50,000" },
    { place: "Google Play MVP · XZY", amount: "₹2,50,000" },
    { place: "Best IGL · SOEZ", amount: "₹1,25,000" },
    { place: "Best Clutch · Taurus", amount: "₹1,00,000" },
  ],
  "bmsd-2026": [
    { place: "1st · Team SouL", amount: "₹30,00,000" },
    { place: "2nd · Gladiators Esports", amount: "₹15,00,000" },
    { place: "3rd · Team 8BIT", amount: "₹10,00,000" },
    { place: "4th · K9 Esports", amount: "₹7,50,000" },
    { place: "5th · Epigrotive Gaming", amount: "₹6,25,000" },
    { place: "6th · Team Outrage", amount: "₹4,50,000" },
    { place: "7th · VR1 Esports", amount: "₹3,75,000" },
    { place: "8th · Welt Esports", amount: "₹3,75,000" },
    { place: "9th · Meta Ninza", amount: "₹2,50,000" },
    { place: "10th · Team Tamilas", amount: "₹2,50,000" },
    { place: "Tournament MVP · Shubh", amount: "₹2,00,000" },
    { place: "Finals MVP · LEGIT", amount: "₹1,00,000" },
    { place: "Best IGL · Areeb", amount: "₹75,000" },
    { place: "Best Clutch · Harsh", amount: "₹50,000" },
    { place: "Grenadier · LEGIT", amount: "₹75,000" },
  ],
  "bgms-2026": [
    { place: "1st · Nebula Esports", amount: "₹40,00,000" },
    { place: "2nd · Gladiators Esports", amount: "₹15,00,000" },
    { place: "3rd · Orangutan", amount: "₹6,00,000" },
    { place: "4th · Rapid Chaos Esports", amount: "₹4,50,000" },
    { place: "5th · Team Apex Gaming", amount: "₹3,50,000" },
    { place: "6th · Reckoning Esports", amount: "₹3,00,000" },
    { place: "7th · Team Tamilas", amount: "₹2,50,000" },
    { place: "8th · Team SouL", amount: "₹2,30,000" },
    { place: "9th · Genesis Esports", amount: "₹2,00,000" },
    { place: "10th · Revenant XSpark", amount: "₹1,80,000" },
    { place: "Finals MVP · KnowMe", amount: "Award" },
    { place: "Most Wicked Player · HunterZ", amount: "Award" },
  ],
  "bmps-2026": [
    { place: "1st · GodLike Esports", amount: "₹1,00,00,000" },
    { place: "2nd · Divine Gaming", amount: "₹60,00,000" },
    { place: "3rd · Victores Sumus", amount: "₹40,00,000" },
    { place: "4th · Gods Reign", amount: "₹30,00,000" },
    { place: "5th · Team Apex Gaming", amount: "₹25,00,000" },
    { place: "6th · Orangutan", amount: "₹18,00,000" },
    { place: "7th · Team Tamilas", amount: "₹15,00,000" },
    { place: "8th · Vasista Esports", amount: "₹14,50,000" },
    { place: "9th · Reckoning Esports", amount: "₹10,00,000" },
    { place: "10th · Nebula Esports", amount: "₹10,00,000" },
  ],
};

// Verified finalist fields and placements for archive editions with published records.
tournamentParticipants["bmic-2025"] = makeParticipants(
  [
    "DRX",
    "True Rippers",
    "CAG Osaka",
    "Nebula Esports",
    "Nongshim RedForce",
    "Dplus",
    "MYSTERIOUS 4",
    "K9 Esports",
    "Team SouL",
    "Orangutan",
    "Jecheon Phalanx",
    "REIGNITE",
    "Madkings Esports",
    "MAKING THE ROAD",
    "Gods Reign",
    "REJECT",
  ],
  "Grand Finals",
);
tournamentParticipants["inkr-2023"] = makeParticipants(
  [
    "Dplus",
    "Gods Reign",
    "emTek StormX",
    "Blind Esports",
    "Revenant Esports",
    "Eagle Owls",
    "Gladiators Esports",
    "Nongshim RedForce",
    "TWM",
    "Medal Esports",
    "zz",
    "DUKSAN Esports",
    "ROX",
    "BIG BROTHER ESPORTS",
    "Maru Gaming",
    "Team XSpark",
  ],
  "Invited teams",
);
tournamentParticipants["bgis-2024"] = makeParticipants(
  [
    "Team XSpark",
    "Global Esports",
    "Reckoning Esports",
    "Team SouL",
    "Venom Gaming",
    "Team Limra",
    "8Bit",
    "Team Tamilas",
    "Raven Esports",
    "FS Esports",
    "TEAM iNSANE",
    "Team Aaru",
    "Vasista Esports",
    "MOGO Esports",
    "Carnival Gaming",
    "Inferno Squad",
  ],
  "Grand Finals",
);
tournamentStandings["bmic-2025"] = [
  { rank: 1, name: "DRX", points: 166 },
  { rank: 2, name: "True Rippers", points: 137 },
  { rank: 3, name: "CAG Osaka", points: 136 },
  { rank: 4, name: "Nebula Esports", points: 127 },
];
tournamentPrizes["bmic-2025"] = [
  { place: "1st · DRX", amount: "₹30,00,000" },
  { place: "2nd · True Rippers", amount: "₹15,00,000" },
  { place: "3rd · CAG Osaka", amount: "₹10,00,000" },
  { place: "4th · Nebula Esports", amount: "₹7,50,000" },
  { place: "5th · Nongshim RedForce", amount: "₹6,25,000" },
  { place: "6th · Dplus", amount: "₹4,50,000" },
  { place: "7th · MYSTERIOUS 4", amount: "₹3,75,000" },
  { place: "8th · K9 Esports", amount: "₹3,75,000" },
  { place: "9th · Team SouL", amount: "₹2,50,000" },
  { place: "10th · Orangutan", amount: "₹2,50,000" },
  { place: "11th · Jecheon Phalanx", amount: "₹2,00,000" },
  { place: "12th · REIGNITE", amount: "₹2,00,000" },
  { place: "13th · Madkings Esports", amount: "₹1,50,000" },
  { place: "14th · MAKING THE ROAD", amount: "₹1,50,000" },
  { place: "15th · Gods Reign", amount: "₹1,25,000" },
  { place: "16th · REJECT", amount: "₹1,25,000" },
  { place: "MVP · HYUNBIN", amount: "₹2,50,000" },
  { place: "Best IGL · Qx", amount: "₹1,25,000" },
  { place: "Best Clutch · HEROO", amount: "₹1,00,000" },
];
tournamentPrizes["bgis-2024"] = [
  { place: "1st · Team XSpark", amount: "₹60,00,000" },
  { place: "2nd · Global Esports", amount: "₹30,00,000" },
  { place: "3rd · Reckoning Esports", amount: "₹20,00,000" },
  { place: "4th · Team SouL", amount: "₹15,00,000" },
  { place: "5th · Venom Gaming", amount: "₹12,50,000" },
  { place: "6th · Team Limra", amount: "₹10,00,000" },
  { place: "7th · 8Bit", amount: "₹9,00,000" },
  { place: "8th · Team Tamilas", amount: "₹8,00,000" },
  { place: "9th · Raven Esports", amount: "₹6,00,000" },
  { place: "10th · FS Esports", amount: "₹6,00,000" },
];

const normalizeTeamName = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "")
    .replace(/^(?:(?:team|iqoo|kiwoom))+/g, "")
    .replace(/(?:(?:esports|esport|gaming|official))+$/g, "");

const kieTeamRankingByName = new Map(
  (currentKieTeamRankings as {
    rank: number;
    name: string;
    points: number;
    change: string;
  }[]).map((ranking) => [normalizeTeamName(ranking.name), ranking]),
);

export function applyKieTeamRankings(teamList: Team[]): Team[] {
  const uniqueTeams = new Map<string, Team>();
  for (const team of teamList) {
    const key = normalizeTeamName(team.name);
    const existing = uniqueTeams.get(key);
    uniqueTeams.set(key, existing ? { ...existing, ...team } : team);
  }

  return [...uniqueTeams.values()]
    .map((team) => {
      const ranking = kieTeamRankingByName.get(normalizeTeamName(team.name));
      const isIndianTeam = team.country?.trim().toLowerCase() === "india";
      const kieRanking = isIndianTeam ? ranking : undefined;
      return {
        ...team,
        ...(kieRanking
          ? {
              rank: kieRanking.rank,
              points: kieRanking.points,
              trend: kieRanking.change,
            }
          : {}),
        kieRanked: Boolean(kieRanking),
      };
    })
    .sort((left, right) => {
      if (left.kieRanked !== right.kieRanked) return left.kieRanked ? -1 : 1;
      return left.rank - right.rank;
    });
}

export const teams: Team[] = applyKieTeamRankings([
  ...zipTeams,
  ...currentTeams.filter(
    (item) =>
      !zipTeams.some((existing) => existing.id === item.id) &&
      !zipTeams.some(
        (existing) =>
          normalizeTeamName(existing.name) === normalizeTeamName(item.name),
      ),
  ),
].map((team) => ({
  ...team,
  country: getTeamCountry(team.name, team.country) ?? team.country,
})));

const zipArticles: Article[] = [
  {
    id: "google-play-arena-bgmi-lan-final-dec-20-2026",
    title: "Google Play Arena BGMI Grand Finals Conclude: Orangutan Wins Title",
    category: "BGMI · FINALS",
    date: "Dec 20, 2026",
    readTime: "2 min read",
    summary:
      "The Google Play Arena BGMI Pro Grand Finals concluded after 18 matches in Mumbai. Orangutan won the title with 172 points, followed by Team SouL on 144 and Revenant XSpark on 141, with the ₹28 lakh prize decided.",
    sourceUrl:
      "https://www.talkesport.com/news/esports/bgmi-google-play-arena-2026-lan-dates-teams-venue-where-to-watch-and-more/",
    sourceLabel: "TalkEsport",
  },
  {
    id: "google-play-arena-launch",
    title:
      "Google and NODWIN Gaming Launch 'Google Play Arena' Featuring MS Dhoni's Mahi Clutchers",
    category: "INDIA · MULTI-GAME",
    date: "Oct 23, 2026",
    readTime: "4 min read",
    summary:
      "Google Play and NODWIN Gaming announced a multi-phase, multi-title championship with open registrations and a grassroots team led by MS Dhoni. Featured games include BGMI, Free Fire MAX, Real Cricket, Chess and EA SPORTS FC Mobile.",
    sourceUrl: `${esportStats}/news/google-play-arena-nodwin-gaming-ms-dhoni-mahi-clutchers`,
    sourceLabel: "eSportStats",
  },
  {
    id: "bgmi-survivor-league",
    title:
      "KRAFTON India Launches BGMI Survivor League, Putting Fans in Charge of a ₹70 Lakh Prize Pool",
    category: "BGMI · COMMUNITY",
    date: "Oct 22, 2026",
    readTime: "4 min read",
    summary:
      "The 30-day creator competition runs through Nov 17. Fans join a creator in BGMI and earn leaderboard points through daily play and in-game missions.",
    sourceUrl: `${esportStats}/news/krafton-india-bgmi-survivor-league-50-creators-announcement`,
    sourceLabel: "eSportStats",
  },
  {
    id: "bmic-international",
    title:
      "BMIC 2026: India, Korea, and Japan Clash for ₹1 Crore and PMGC Spots",
    category: "BGMI · INTERNATIONAL",
    date: "Oct 20, 2026",
    readTime: "5 min read",
    summary:
      "The 16-team international LAN tournament brought teams from India, South Korea and Japan to Mumbai, with PMGC qualification at stake.",
    sourceUrl: `${esportStats}/news/bmic-2026-teams-format-pmgc-stakes`,
    sourceLabel: "eSportStats",
  },
  {
    id: "ewc-qualifiers-2027",
    title:
      "Esports World Cup Announces 2027 Qualifier Program, Expanding Global Pathways",
    category: "GLOBAL ESPORTS",
    date: "Oct 20, 2026",
    readTime: "4 min read",
    summary:
      "The Road to EWC qualifier program connects established circuits and local organizers with a global championship pathway for 2027.",
    sourceUrl: `${esportStats}/news/esports-world-cup-ewc-2027-qualifier-program-announcement`,
    sourceLabel: "eSportStats",
  },
  {
    id: "soul-bmsd-champions",
    title:
      "Team SouL Crowned Champions of BMSD 2026, Secure Global Qualifications at PMGC",
    category: "BGMI · RESULTS",
    date: "Oct 20, 2026",
    readTime: "4 min read",
    summary:
      "Team SouL made up a 28-point deficit on the final day and finished the BMSD Grand Finals with 155 points. LEGIT earned Finals MVP.",
    sourceUrl: `${esportStats}/news/team-soul-crowned-bmsd-2026-champions`,
    sourceLabel: "eSportStats",
  },
];

export const articles: Article[] = [
  ...zipArticles,
  ...currentArticles.filter(
    (item) => !zipArticles.some((existing) => existing.id === item.id),
  ),
];

const zipEvents: Event[] = [
  {
    id: "battlin-open-track-1",
    day: "15",
    month: "NOV",
    title: "Battlin Open Season 1 · Track 1",
    meta: "BGMI · Prize pool $5,267",
    sourceUrl: charts,
  },
  {
    id: "pmgc-2026",
    day: "26–13",
    month: "NOV–DEC",
    title: "PUBG Mobile Global Championship",
    meta: "PUBG Mobile · Turkey · $3M",
    sourceUrl:
      "https://www.mynewsdesk.com/uk/swipe-right/pressreleases/dplus-kia-become-double-champions-at-the-2026-pubg-mobile-global-championship-grand-finals-3487992",
  },
  {
    id: "jioblast-gully-wars",
    day: "27–29",
    month: "NOV",
    title: "JioBLAST Gully Wars",
    meta: "BGMI · Prize pool $10,386",
    sourceUrl: charts,
  },
  {
    id: "battlin-open-track-2",
    day: "27–29",
    month: "NOV",
    title: "Battlin Open Season 1 · Track 2",
    meta: "BGMI · Prize pool $15,800",
    sourceUrl: charts,
  },
  {
    id: "cegc-2026",
    day: "9–13",
    month: "DEC",
    title: "CEGC 2026 · Grand Finals",
    meta: "BGMI · online Grand Finals · ₹80 lakh purse",
    sourceUrl:
      "https://www.talkesport.com/mobile-gaming/bgmi/cegc-2026-grand-finals-points-table/",
  },
  {
    id: "google-play-arena-2026",
    day: "15–20",
    month: "DEC",
    title: "Google Play Arena BGMI",
    meta: "BGMI · 12/18 matches played · ₹28 lakh purse",
    sourceUrl: `${amaze}/bgmi/tournaments/google-play-arena-bgmi/standings`,
  },
  {
    id: "iesf-wec-2026",
    day: "17–19",
    month: "DEC",
    title: "IESF World Esports Championship · PUBG MOBILE",
    meta: "PUBG MOBILE · Banten, Indonesia · $120,000",
    sourceUrl: "https://iesf.gg/public/event/284/sub/290?tab=stages",
  },
];

export const events: Event[] = [
  ...zipEvents,
  ...currentEvents.filter(
    (item) => !zipEvents.some((existing) => existing.id === item.id),
  ),
];

export const tournamentSchedules: Record<string, TournamentScheduleStage[]> =
  {};
export const tournamentMatches: Record<string, TournamentMatchRecord[]> = {};
export const tournamentMatchResults: Record<
  string,
  TournamentMatchTeamResult[]
> = {};
export const tournamentMatchCoverage: Record<string, TournamentMatchCoverage> =
  {};
export const tournamentScoringRules: Record<string, TournamentScoringRules> =
  {};
export const tournamentMatchStandings: Record<string, TournamentStanding[]> =
  {};
export const tournamentPlayerStats: Record<string, TournamentPlayerStat[]> = {};
export const tournamentAwards: Record<string, TournamentAward[]> = {};
export const tournamentNews: Record<string, TournamentNewsReference[]> = {};
export const tournamentPlayerCareerStats: Record<string, PlayerCareerStats> =
  {};

// Merge rich data extracted from current-seed.json into the catalogue records.
// current-seed.json UUIDs are matched to published stable IDs by normalized
// name so archive data attaches to the correct (deduplicated) tournament.
const publishedByName = new Map(
  tournaments.map((t) => [
    t.name.toLowerCase().replace(/[^a-z0-9]/g, ""),
    t.id,
  ]),
);
const seedIdToPublishedId = (seedId: string): string | undefined => {
  const name = currentTournamentNames[seedId];
  if (!name) return undefined;
  return publishedByName.get(name.toLowerCase().replace(/[^a-z0-9]/g, ""));
};

const mergeBySeedId = <T>(
  seedData: Record<string, T>,
  target: Record<string, T>,
): void => {
  for (const [seedId, value] of Object.entries(seedData)) {
    const publishedId = seedIdToPublishedId(seedId);
    // Skip current-seed.json entries that were deduped out and have no
    // matching published tournament (e.g. removed duplicates).
    if (!publishedId) continue;
    if (!target[publishedId]) target[publishedId] = value;
  }
};

mergeBySeedId(currentTournamentSchedules, tournamentSchedules);
mergeBySeedId(currentTournamentScoringRules, tournamentScoringRules);
mergeBySeedId(currentTournamentPlayerStats, tournamentPlayerStats);
mergeBySeedId(currentTournamentAwards, tournamentAwards);
mergeBySeedId(currentTournamentPrizes, tournamentPrizes);
mergeBySeedId(currentTournamentStandings, tournamentStandings);
mergeBySeedId(currentTournamentStageStandings, tournamentStageStandings);
mergeBySeedId(currentTournamentMatches, tournamentMatches);
Object.assign(tournamentMatchResults, currentMatchResults);
for (const matches of Object.values(tournamentMatches)) {
  for (const match of matches) {
    if (match.teamResults.length > 0 && !tournamentMatchResults[match.id]) {
      tournamentMatchResults[match.id] = match.teamResults;
    }
  }
}
Object.assign(tournamentPlayerCareerStats, currentPlayerCareerStats);

// PMGC 2026 scoring rules (hardcoded; not in current-seed.json)
tournamentScoringRules["pmgc-2026"] = {
  eliminationPointsPerFinish: 1,
  placementPointsByRank: {
    "1": 10,
    "2": 6,
    "3": 5,
    "4": 4,
    "5": 3,
    "6": 2,
    "7": 1,
    "8": 1,
    "9": 0,
    "10": 0,
    "11": 0,
    "12": 0,
    "13": 0,
    "14": 0,
    "15": 0,
    "16": 0,
  },
  tieBreakers: [
    "wins",
    "placementPoints",
    "eliminations",
    "lastMatchHeadToHead",
  ],
  notes:
    "Placement: 1st 10, 2nd 6, 3rd 5, 4th 4, 5th 3, 6th 2, 7th-8th 1, 9th-16th 0. 1 point per elimination. Tiebreakers: total WWCDs > total placement points > total elimination points > last match rank head-to-head.",
};

// Curated tournament updates are imported from JSON so reviewed additions do
// not need to be appended to the legacy catalogue. Runtime details are keyed
// by stable tournament ID and optional sections leave existing data intact.
for (const update of tournamentUpdateFile as TournamentUpdate[]) {
  const current = tournaments.find((item) => item.id === update.tournament.id);
  if (current) Object.assign(current, update.tournament);
  else tournaments.push(update.tournament as Tournament);

  if (update.standings)
    tournamentStandings[update.tournament.id] = update.standings;
  if (update.prizes) tournamentPrizes[update.tournament.id] = update.prizes;
  if (update.stageStandings)
    tournamentStageStandings[update.tournament.id] = update.stageStandings;
  if (update.participants)
    tournamentParticipants[update.tournament.id] = update.participants;
  if (update.rosters)
    tournamentRosters[update.tournament.id] = {
      ...(tournamentRosters[update.tournament.id] ?? {}),
      ...update.rosters,
    };
  if (update.schedule)
    tournamentSchedules[update.tournament.id] = update.schedule;
  if (update.scoringRules)
    tournamentScoringRules[update.tournament.id] = update.scoringRules;
  if (update.matchCoverage)
    tournamentMatchCoverage[update.tournament.id] = update.matchCoverage;
  if (update.matchResults) {
    tournamentMatches[update.tournament.id] = update.matchResults;
    for (const match of update.matchResults) {
      if (match.teamResults.length > 0) {
        tournamentMatchResults[match.id] = match.teamResults;
      }
    }
    const rules =
      update.scoringRules ?? tournamentScoringRules[update.tournament.id];
    if (rules) {
      const computed = aggregateTournamentStandings(update.matchResults, rules);
      tournamentMatchStandings[update.tournament.id] = computed;
      if (update.matchCoverage === "complete") {
        tournamentStandings[update.tournament.id] =
          update.standings ?? computed;
      }
    }
  }
  if (update.playerStats)
    tournamentPlayerStats[update.tournament.id] = update.playerStats;
  if (update.awards) tournamentAwards[update.tournament.id] = update.awards;
  if (update.news) tournamentNews[update.tournament.id] = update.news;
}

// Never imply a record is verified solely because it has a source link.
for (const tournament of tournaments) {
  tournament.dataStatus ??= "pending_verification";
}

// Completed BGMI events whose structured blocks were missing from the legacy
// catalogue. Keep unknown scores blank instead of inferring them from rank.
tournamentSchedules["battlin-open-track-1"] = [
  { stage: "Track 1 Finale", startDate: "2026-11-15", dateLabel: "Nov 15, 2026 · 6 matches", detail: "Six-match, 16-team final. The top three and fifth-place team advanced to Track 2; the champion earned a BGIS 2027 slot." },
];
tournamentSchedules["battlin-open-track-2"] = [
  { stage: "Track 2", startDate: "2026-11-17", endDate: "2026-11-19", dateLabel: "Nov 17–19, 2026", detail: "32 teams; the top 24 advanced." },
  { stage: "Play-ins", startDate: "2026-11-20", endDate: "2026-11-23", dateLabel: "Nov 20–23, 2026", detail: "Four matchdays; eight teams qualified directly and 16 moved to the Last Chance stage." },
  { stage: "Last Chance Qualifier", startDate: "2026-11-24", endDate: "2026-11-25", dateLabel: "Nov 24–25, 2026", detail: "Eight teams qualified for the Grand Finale." },
  { stage: "Grand Finale", startDate: "2026-11-27", endDate: "2026-11-29", dateLabel: "Nov 27–29, 2026 · 18 matches", detail: "Six matches per day decided the 16-team final standings." },
];
tournamentSchedules["jioblast-gully-wars"] = [
  { stage: "Round 1", startDate: "2026-10-27", endDate: "2026-11-02", dateLabel: "Oct 27–Nov 2, 2026", detail: "1,024 teams entered; 256 advanced." },
  { stage: "Round 2", startDate: "2026-11-06", endDate: "2026-11-09", dateLabel: "Nov 6–9, 2026", detail: "256 teams competed; 64 advanced." },
  { stage: "Quarter-finals", startDate: "2026-11-13", endDate: "2026-11-16", dateLabel: "Nov 13–16, 2026", detail: "64 teams competed; 32 advanced." },
  { stage: "Semi-finals", startDate: "2026-11-20", endDate: "2026-11-23", dateLabel: "Nov 20–23, 2026", detail: "32 teams competed; the top 16 reached the Grand Finals." },
  { stage: "Grand Finals", startDate: "2026-11-27", endDate: "2026-11-29", dateLabel: "Nov 27–29, 2026 · 18 matches", detail: "Sixteen teams played three matchdays for the title." },
];
tournamentSchedules["bmps-2022"] = [
  { stage: "League Stage", startDate: "2022-05-19", endDate: "2022-06-05", dateLabel: "May 19–Jun 5, 2022", detail: "A 24-team league phase led into the finals." },
  { stage: "Grand Finals", startDate: "2022-06-09", endDate: "2022-06-12", dateLabel: "Jun 9–12, 2022", detail: "The 16-team finals ran across four days." },
];
tournamentSchedules["bgms-s1"] = [
  { stage: "League Stage", startDate: "2022-06-24", endDate: "2022-07-10", dateLabel: "Jun 24–Jul 10, 2022", detail: "Twenty-four teams played the televised league stage." },
  { stage: "Grand Finals", startDate: "2022-07-13", endDate: "2022-07-17", dateLabel: "Jul 13–17, 2022 · 20 matches", detail: "Sixteen teams played four matches per day across five days." },
];
tournamentSchedules["bgms-s2"] = [
  { stage: "Launch Week", startDate: "2023-08-04", endDate: "2023-08-06", dateLabel: "Aug 4–6, 2023" },
  { stage: "League Week 1", startDate: "2023-08-07", endDate: "2023-08-10", dateLabel: "Aug 7–10, 2023" },
  { stage: "Super Weekend 1", startDate: "2023-08-11", endDate: "2023-08-13", dateLabel: "Aug 11–13, 2023" },
  { stage: "League Week 2", startDate: "2023-08-14", endDate: "2023-08-17", dateLabel: "Aug 14–17, 2023" },
  { stage: "Super Weekend 2", startDate: "2023-08-18", endDate: "2023-08-20", dateLabel: "Aug 18–20, 2023" },
  { stage: "Playoffs", startDate: "2023-08-21", endDate: "2023-08-24", dateLabel: "Aug 21–24, 2023" },
  { stage: "Grand Finals", startDate: "2023-08-25", endDate: "2023-08-27", dateLabel: "Aug 25–27, 2023 · 12 matches", detail: "Sixteen teams played the three-day final." },
];
tournamentSchedules["bgms-s4"] = [
  { stage: "League Stage", startDate: "2025-08-18", endDate: "2025-09-07", dateLabel: "Aug 18–Sep 7, 2025", detail: "Twenty-four invited teams played 84 matches." },
  { stage: "Playoffs", startDate: "2025-09-09", dateLabel: "Sep 9, 2025 · 4 matches", detail: "The top eight advanced to Semi-finals." },
  { stage: "Semi-finals", startDate: "2025-09-10", endDate: "2025-09-11", dateLabel: "Sep 10–11, 2025 · 8 matches", detail: "The top 12 advanced to Grand Finals." },
  { stage: "Grand Finals", startDate: "2025-09-12", endDate: "2025-09-14", dateLabel: "Sep 12–14, 2025 · 12 matches", detail: "Sixteen teams played four matches per day." },
];

const teamParticipants = (names: string[]) => names.map((name) => ({ name, region: "India" }));
tournamentParticipants["battlin-open-track-1"] = teamParticipants([
  "Legions Officials", "Gods Omen", "Team Elixmos", "Sky Official", "Godsent Assassins", "Team Goku", "DeadlineX Esports", "Ninjas in Pyjamas", "Whizz Esports", "Silver Fangs", "Team Tayzoo", "Prominence Esports", "Redline Esports", "Galaxy Retribution", "Megatron Esports NE", "R4G X MW",
]);
tournamentParticipants["battlin-open-track-2"] = teamParticipants([
  "Team Tamilas", "Myth Official", "Revenant XSpark", "Genesis Esports", "Vasista Esports", "Higgboson Esports", "Unsigned Esports", "GodLike Esports", "Nebula Esports", "Team Outrage", "Team Apex Gaming", "Epigrotive Gaming", "Gladiators Esports", "Rapid Chaos Esports", "Team Aryan", "K9 Esports",
]);
tournamentParticipants["jioblast-gully-wars"] = teamParticipants([
  "VSN Esports", "OSH Reborn", "Rider Provider", "Shadow Garden", "LastHope Esports", "Goat of Goats Esports", "Veltrix FTW", "Godsent Assassins", "Only Reign", "Original Gangstars", "Bodelar", "ASLAAA Esportsss", "Team SMR", "Team Ascend", "Lucifer Esports", "Carpediem",
]);
tournamentParticipants["bmps-2022"] = teamParticipants([
  "Team SouL", "OR Esports", "Enigma Gaming", "Global Esports", "FS Esports", "Nigma Galaxy", "Big Brother Esports", "Team XO", "Team INS", "7Sea Esports", "Hydra Official", "Autobotz Esports", "Hyderabad Hydras", "R Esports", "Team Kinetic", "EsportsWala X WSF",
]);
tournamentParticipants["bgms-s1"] = teamParticipants([
  "Global Esports", "GodLike Esports", "Orangutan", "Team Enigma Forever", "Skylightz Gaming", "Team SouL", "Chemin Esports", "Team Insane Esports", "Enigma Gaming", "Team XO", "OR Esports", "Team 8Bit", "Blind Esports", "Nigma Galaxy", "FS Esports", "Revenant Esports",
]);
tournamentParticipants["bgms-s2"] = teamParticipants([
  "Gladiators Esports", "Orangutan", "Velocity Gaming", "Global Esports", "Team iNSANE", "Medal Esports", "Team XSpark", "Gods Reign", "Blind Esports", "8Bit", "WSB Gaming", "Marcos Gaming", "OR Esports", "Lucknow Giants", "Enigma Gaming", "Team OneBlade",
]);
tournamentParticipants["bgms-s4"] = teamParticipants([
  "K9 Esports", "Sinewy Esports", "Team SouL", "True Rippers", "Revenant XSpark", "Gods Reign", "Orangutan", "Medal Esports", "Nebula Esports", "GodLike Esports", "Genesis Esports", "Los Hermanos", "Team Versatile", "Global Esports", "NoNx Esports", "Phoenix Esports",
]);

tournamentStandings["battlin-open-track-1"] = [
  ["Legions Officials", 6, 45, 51, 96],
  ["Gods Omen", 6, 31, 34, 65],
  ["Team Elixmos", 6, 17, 46, 63],
  ["Sky Official", 6, 18, 43, 61],
  ["Godsent Assassins", 6, 12, 36, 48],
  ["Team Goku", 6, 10, 34, 44],
  ["DeadlineX Esports", 6, 17, 22, 39],
  ["Ninjas in Pyjamas", 6, 12, 26, 38],
  ["Whizz Esports", 6, 11, 22, 33],
  ["Silver Fangs", 6, 0, 29, 29],
  ["Team Tayzoo", 6, 7, 19, 26],
  ["Prominence Esports", 6, 0, 17, 17],
  ["Redline Esports", 6, 6, 10, 16],
  ["Galaxy Retribution", 6, 0, 9, 9],
  ["Megatron Esports NE", 6, 4, 4, 8],
  ["R4G X MW", 6, 2, 4, 6],
].map(([name, matchesPlayed, placementPoints, eliminations, points], i) => ({
  rank: i + 1,
  name: String(name),
  matchesPlayed: Number(matchesPlayed),
  placementPoints: Number(placementPoints),
  eliminations: Number(eliminations),
  points: Number(points),
}));
tournamentStandings["battlin-open-track-2"] = [
  ["Team Tamilas", 18, 1, 57, 104, 161],
  ["Myth Official", 18, 4, 67, 93, 160],
  ["Revenant XSpark", 18, 0, 44, 105, 149],
  ["Genesis Esports", 18, 1, 37, 87, 124],
  ["Vasista Esports", 18, 1, 41, 74, 115],
  ["Higgboson Esports", 18, 1, 38, 76, 114],
  ["Unsigned Esports", 18, 0, 41, 71, 112],
  ["GodLike Esports", 18, 1, 29, 81, 110],
  ["Nebula Esports", 18, 2, 26, 81, 107],
  ["Team Outrage", 18, 2, 35, 67, 102],
  ["Team Apex Gaming", 18, 1, 38, 63, 101],
  ["Epigrotive Gaming", 18, 2, 32, 64, 96],
  ["Gladiators Esports", 18, 1, 22, 66, 88],
  ["Rapid Chaos Esports", 18, 0, 31, 55, 86],
  ["Team AX", 18, 1, 18, 64, 82],
  ["K9 Esports", 18, 0, 20, 58, 78],
].map(([name, matchesPlayed, wins, placementPoints, eliminations, points], i) => ({
  rank: i + 1,
  name: String(name),
  matchesPlayed: Number(matchesPlayed),
  wins: Number(wins),
  placementPoints: Number(placementPoints),
  eliminations: Number(eliminations),
  points: Number(points),
}));
tournamentStandings["jioblast-gully-wars"] = [
  ["VSN Esports", 18, 1, 133, 68, 201],
  ["OSH Reborn", 18, 4, 121, 58, 179],
  ["Rider Provider", 18, 1, 97, 52, 149],
  ["Shadow Garden", 18, 3, 76, 65, 141],
  ["LastHope Esports", 18, 2, 95, 44, 139],
  ["Goat of Goats Esports", 18, 2, 98, 40, 138],
  ["Veltrix FTW", 18, 0, 82, 38, 120],
  ["Godsent Assassins", 18, 1, 82, 35, 117],
  ["Only Reign", 18, 1, 67, 30, 97],
  ["Original Gangsters", 18, 1, 72, 24, 96],
  ["Bodelar", 18, 1, 50, 31, 81],
  ["ASLAAA Esportsss", 18, 1, 44, 36, 80],
  ["Team SMR", 18, 0, 59, 10, 69],
  ["Team Ascend", 18, 0, 38, 29, 67],
  ["Lucifer Esports", 18, 0, 39, 7, 46],
  ["Carpediem", 18, 0, 33, 9, 42],
].map(([name, matchesPlayed, wins, placementPoints, eliminations, points], i) => ({
  rank: i + 1,
  name: String(name),
  matchesPlayed: Number(matchesPlayed),
  wins: Number(wins),
  placementPoints: Number(placementPoints),
  eliminations: Number(eliminations),
  points: Number(points),
}));
tournamentStandings["bmsd-2022"] = [
  ["7Sea Esports", 6, 2, 51, 41, 92],
  ["Orangutan", 6, 2, 54, 29, 83],
  ["Enigma Gaming", 6, 0, 30, 35, 65],
  ["Skylightz Gaming", 6, 1, 38, 25, 63],
  ["Team XO", 6, 0, 32, 23, 55],
  ["Hydra", 6, 1, 30, 17, 47],
  ["Team SouL", 6, 0, 18, 27, 45],
  ["Team Kinetic", 6, 0, 22, 22, 44],
  ["OR Esports", 6, 0, 20, 17, 37],
  ["Global Esports", 6, 0, 13, 22, 35],
  ["Team INS", 6, 0, 19, 14, 33],
  ["Hyderabad Hydras", 6, 0, 21, 7, 28],
  ["Nigma Galaxy", 6, 0, 6, 20, 26],
  ["GodLike Esports", 6, 0, 7, 17, 24],
  ["TSM", 6, 0, 4, 20, 24],
  ["R Esports", 6, 0, 7, 12, 19],
].map(([name, matchesPlayed, wins, placementPoints, eliminations, points], i) => ({
  rank: i + 1,
  name: String(name),
  matchesPlayed: Number(matchesPlayed),
  wins: Number(wins),
  placementPoints: Number(placementPoints),
  eliminations: Number(eliminations),
  points: Number(points),
}));
tournamentStandings["bmps-2022"] = [
  ["Team SouL", 24, 5, 169, 166, 335],
  ["OR Esports", 24, 3, 140, 110, 250],
  ["Enigma Gaming", 24, 2, 111, 117, 228],
  ["Global Esports", 24, 4, 123, 104, 227],
  ["FS Esports", 24, 1, 119, 104, 223],
  ["Nigma Galaxy", 24, 2, 99, 106, 205],
  ["Big Brother Esports", 24, 3, 116, 72, 188],
  ["Team XO", 24, 1, 99, 89, 188],
  ["Team INS", 24, 0, 73, 105, 178],
  ["7Sea Esports", 24, 1, 65, 80, 145],
  ["Hydra Official", 24, 0, 76, 66, 142],
  ["Autobotz Esports", 24, 1, 79, 62, 141],
  ["Hyderabad Hydras", 24, 1, 59, 81, 140],
  ["R Esports", 24, 0, 56, 63, 119],
  ["Team Kinetic", 24, 0, 59, 32, 91],
  ["EsportsWala X WSF", 24, 0, 45, 32, 77],
].map(([name, matchesPlayed, wins, placementPoints, eliminations, points], i) => ({
  rank: i + 1,
  name: String(name),
  matchesPlayed: Number(matchesPlayed),
  wins: Number(wins),
  placementPoints: Number(placementPoints),
  eliminations: Number(eliminations),
  points: Number(points),
}));
tournamentStandings["bgms-s1"] = [
  ["Global Esports", 20, 3, 101, 100, 201],
  ["GodLike Esports", 20, 2, 94, 103, 197],
  ["Orangutan", 20, 3, 113, 79, 192],
  ["Team Enigma Forever", 20, 1, 104, 87, 191],
  ["Skylightz Gaming", 20, 0, 101, 68, 169],
  ["Team SouL", 20, 1, 71, 93, 164],
  ["Chemin Esports", 20, 1, 97, 64, 161],
  ["Team Insane Esports", 20, 1, 72, 80, 152],
  ["Enigma Gaming", 20, 1, 75, 69, 144],
  ["Team XO", 20, 1, 66, 74, 140],
  ["OR Esports", 20, 2, 79, 51, 130],
  ["Team 8Bit", 20, 1, 68, 61, 129],
  ["Blind Esports", 20, 1, 65, 57, 122],
  ["Nigma Galaxy", 20, 1, 51, 55, 106],
  ["FS Esports", 20, 0, 41, 56, 97],
  ["Revenant Esports", 20, 1, 42, 36, 78],
].map(([name, matchesPlayed, wins, placementPoints, eliminations, points], i) => ({
  rank: i + 1,
  name: String(name),
  matchesPlayed: Number(matchesPlayed),
  wins: Number(wins),
  placementPoints: Number(placementPoints),
  eliminations: Number(eliminations),
  points: Number(points),
}));
tournamentStandings["bgms-s2"] = [
  ["Gladiators Esports", 12, 2, 77, 65, 150],
  ["Orangutan", 12, 2, 81, 57, 149],
  ["Velocity Gaming", 12, 3, 79, 53, 137],
  ["Global Esports", 12, 0, 49, 60, 128],
  ["Team iNSANE", 12, 1, 59, 59, 126],
  ["Medal Esports", 12, 0, 68, 43, 111],
  ["Team XSpark", 12, 1, 49, 47, 107],
  ["Gods Reign", 12, 1, 42, 39, 94],
  ["Blind Esports", 12, 0, 29, 46, 90],
  ["8Bit", 12, 2, 46, 37, 89],
  ["WSB Gaming", 12, 0, 34, 30, 78],
  ["Marcos Gaming", 12, 0, 30, 39, 75],
  ["OR Esports", 12, 0, 36, 29, 71],
  ["Lucknow Giants", 12, 0, 36, 31, 68],
  ["Enigma Gaming", 12, 0, 16, 30, 52],
  ["OneBlade Esports", 12, 0, 13, 26, 48],
].map(([name, matchesPlayed, wins, placementPoints, eliminations, points], i) => ({
  rank: i + 1,
  name: String(name),
  matchesPlayed: Number(matchesPlayed),
  wins: Number(wins),
  placementPoints: Number(placementPoints),
  eliminations: Number(eliminations),
  points: Number(points),
}));
tournamentStandings["bgms-s4"] = [
  ["K9 Esports", 12, 2, 46, 61, 107],
  ["Sinewy Esports", 12, 1, 37, 59, 96],
  ["Team SouL", 12, 1, 42, 54, 96],
  ["True Rippers", 12, 2, 37, 56, 93],
  ["Revenant XSpark", 12, 1, 34, 55, 89],
  ["Gods Reign", 12, 1, 30, 50, 80],
  ["Orangutan", 12, 1, 40, 40, 80],
  ["Medal Esports", 12, 2, 35, 44, 79],
  ["Nebula Esports", 12, 0, 31, 42, 73],
  ["GodLike Esports", 12, 2, 30, 41, 71],
  ["Genesis Esports", 12, 0, 36, 33, 69],
  ["Los Hermanos Esports", 12, 0, 30, 36, 66],
  ["Team Versatile", 12, 1, 28, 37, 65],
  ["Global Esports", 12, 0, 30, 30, 60],
  ["NoNx Esports", 12, 0, 25, 24, 49],
  ["Phoenix Esports", 12, 0, 26, 9, 35],
].map(([name, matchesPlayed, wins, placementPoints, eliminations, points], i) => ({
  rank: i + 1,
  name: String(name),
  matchesPlayed: Number(matchesPlayed),
  wins: Number(wins),
  placementPoints: Number(placementPoints),
  eliminations: Number(eliminations),
  points: Number(points),
}));

tournamentPrizes["battlin-open-track-1"] = [
  ["Legions Officials", "₹1,50,000"], ["Gods Omen", "₹1,00,000"], ["Team Elixmos", "₹60,000"], ["Sky Official", "₹40,000"], ["Godsent Assassins", "₹30,000"], ["Team Goku", "₹20,000"], ["DeadlineX Esports", "₹16,000"], ["Ninjas in Pyjamas", "₹14,000"], ["Whizz Esports", "₹10,000"], ["Silver Fangs", "₹8,000"], ["Team Tayzoo", "₹7,000"], ["Prominence Esports", "₹6,000"], ["Redline Esports", "₹5,000"], ["Galaxy Retribution", "₹4,000"], ["Megatron Esports NE", "₹3,000"], ["R4G X MW", "₹2,000"],
].map(([name, amount], i) => ({ place: `${i + 1}${i === 0 ? "st" : i === 1 ? "nd" : i === 2 ? "rd" : "th"} · ${name}`, amount }));
tournamentPrizes["battlin-open-track-2"] = [
  ["Team Tamilas", "₹4,50,000"], ["Myth Official", "₹3,00,000"], ["Revenant XSpark", "₹1,80,000"], ["Genesis Esports", "₹1,20,000"], ["Vasista Esports", "₹90,000"], ["Higgboson Esports", "₹60,000"], ["Unsigned Esports", "₹48,000"], ["GodLike Esports", "₹42,000"], ["Nebula Esports", "₹30,000"], ["Team Outrage", "₹24,000"], ["Team Apex Gaming", "₹21,000"], ["Epigrotive Gaming", "₹18,000"], ["Gladiators Esports", "₹15,000"], ["Rapid Chaos Esports", "₹12,000"], ["Team Aryan", "₹9,000"], ["K9 Esports", "₹6,000"],
].map(([name, amount], i) => ({ place: `${i + 1}${i === 0 ? "st" : i === 1 ? "nd" : i === 2 ? "rd" : "th"} · ${name}`, amount }));
tournamentPrizes["jioblast-gully-wars"] = [
  ["VSN Esports", "₹3,00,000"], ["OSH Reborn", "₹1,50,000"], ["Rider Provider", "₹1,25,000"], ["Shadow Garden", "₹75,000"], ["LastHope Esports", "₹50,000"], ["Goat of Goats Esports", "₹50,000"], ["Veltrix FTW", "₹40,000"], ["Godsent Assassins", "₹40,000"], ["Only Reign", "₹20,000"], ["Original Gangstars", "₹20,000"], ["Bodelar", "₹20,000"], ["ASLAAA Esportsss", "₹20,000"], ["Team SMR", "₹10,000"], ["Team Ascend", "₹10,000"], ["Lucifer Esports", "₹10,000"], ["Carpediem", "₹10,000"],
].map(([name, amount], i) => ({ place: `${i + 1}${i === 0 ? "st" : i === 1 ? "nd" : i === 2 ? "rd" : "th"} · ${name}`, amount }));
tournamentPrizes["bmps-2022"] = [
  ["Team SouL", "₹75,00,000"], ["OR Esports", "₹35,00,000"], ["Enigma Gaming", "₹20,00,000"], ["Global Esports", "₹10,00,000"], ["FS Esports", "₹9,00,000"], ["Nigma Galaxy", "₹7,50,000"], ["Big Brother Esports", "₹5,00,000"], ["Team XO", "₹4,00,000"], ["Team INS", "₹3,00,000"], ["7Sea Esports", "₹2,50,000"], ["Hydra Official", "₹2,25,000"], ["Autobotz Esports", "₹2,00,000"], ["Hyderabad Hydras", "₹1,75,000"], ["R Esports", "₹1,50,000"], ["Team Kinetic", "₹1,25,000"], ["EsportsWala X WSF", "₹1,00,000"],
].map(([name, amount], i) => ({ place: `${i + 1}${i === 0 ? "st" : i === 1 ? "nd" : i === 2 ? "rd" : "th"} · ${name}`, amount }));
tournamentPrizes["bgms-s1"] = [
  ["Global Esports", "₹25,00,000"], ["GodLike Esports", "₹12,00,000"], ["Orangutan", "₹7,00,000"], ["Team Enigma Forever", "₹5,00,000"], ["Skylightz Gaming", "₹4,00,000"], ["Team SouL", "₹3,00,000"], ["Chemin Esports", "₹2,50,000"], ["Team Insane Esports", "₹2,50,000"], ["Enigma Gaming", "₹2,00,000"], ["Team XO", "₹2,00,000"], ["OR Esports", "₹1,75,000"], ["Team 8Bit", "₹1,75,000"], ["Blind Esports", "₹1,50,000"], ["Nigma Galaxy", "₹1,50,000"], ["FS Esports", "₹1,25,000"], ["Revenant Esports", "₹1,25,000"],
].map(([name, amount], i) => ({ place: `${i + 1}${i === 0 ? "st" : i === 1 ? "nd" : i === 2 ? "rd" : "th"} · ${name}`, amount }));
tournamentPrizes["bgms-s2"] = [
  ["Gladiators Esports", "₹1,00,00,000"], ["Orangutan", "₹35,00,000"], ["Velocity Gaming", "₹12,50,000"], ["Global Esports", "₹7,50,000"], ["Team iNSANE", "₹4,50,000"], ["Medal Esports", "₹4,50,000"], ["Team XSpark", "₹4,00,000"], ["Gods Reign", "₹4,00,000"], ["Blind Esports", "₹3,50,000"], ["8Bit", "₹3,50,000"], ["WSB Gaming", "₹3,00,000"], ["Marcos Gaming", "₹3,00,000"], ["OR Esports", "₹2,50,000"], ["Lucknow Giants", "₹2,50,000"], ["Enigma Gaming", "₹2,00,000"], ["Team OneBlade", "₹2,00,000"],
].map(([name, amount], i) => ({ place: `${i + 1}${i === 0 ? "st" : i === 1 ? "nd" : i === 2 ? "rd" : "th"} · ${name}`, amount }));
tournamentPrizes["bgms-s4"] = [
  ["K9 Esports", "₹60,00,000"], ["Sinewy Esports", "₹20,00,000"], ["Team SouL", "₹12,50,000"], ["True Rippers", "₹7,50,000"], ["Revenant XSpark", "₹5,50,000"], ["Gods Reign", "₹4,50,000"], ["Orangutan", "₹4,00,000"], ["Medal Esports", "₹3,50,000"], ["Nebula Esports", "₹3,00,000"], ["GodLike Esports", "₹2,50,000"], ["Genesis Esports", "₹2,25,000"], ["Los Hermanos", "₹2,00,000"], ["Team Versatile", "₹1,75,000"], ["Global Esports", "₹1,50,000"], ["NoNx Esports", "₹1,25,000"], ["Phoenix Esports", "₹1,00,000"],
].map(([name, amount], i) => ({ place: `${i + 1}${i === 0 ? "st" : i === 1 ? "nd" : i === 2 ? "rd" : "th"} · ${name}`, amount }));

tournamentAwards["battlin-open-track-1"] = [{ award: "Track 1 MVP", player: "IndiaBeast1", team: "Team Elixmos", prize: "₹25,000" }];
tournamentAwards["battlin-open-track-2"] = [{ award: "Grand Finale MVP", player: "Detrox", team: "Myth Official", prize: "₹75,000" }];
tournamentAwards["jioblast-gully-wars"] = [{ award: "Grand Finals MVP", player: "OSRBX HARSHU", team: "OSH Reborn", prize: "₹50,000" }];
tournamentAwards["bmps-2022"] = [
  { award: "MVP", player: "Goblin", team: "Team SouL", prize: "₹2,50,000" },
  { award: "Most Finishes", player: "Goblin", team: "Team SouL", prize: "₹1,50,000" },
  { award: "Lone Survivor", player: "AkshaT", team: "Team SouL", prize: "₹1,00,000" },
  { award: "Rampage Freak", player: "Goblin", team: "Team SouL", prize: "₹1,00,000" },
];
tournamentAwards["bgms-s1"] = [
  { award: "MVP", player: "Jonathan", team: "GodLike Esports", prize: "₹50,000" },
  { award: "Eliminator", player: "Goblin", team: "Team SouL", prize: "₹25,000" },
  { award: "Cruiser", player: "Robinu", prize: "₹25,000" },
  { award: "Damager", player: "Jonathan", team: "GodLike Esports", prize: "₹25,000" },
  { award: "Dost Award", player: "Nakul", team: "Global Esports", prize: "₹25,000" },
  { award: "Saviour", player: "Hector", team: "Team SouL", prize: "₹25,000" },
  { award: "Survivor", player: "Drigger", prize: "₹25,000" },
  { award: "TapaTap", player: "Goblin", team: "Team SouL", prize: "₹25,000" },
  { award: "Motor Head", player: "Ash", team: "Orangutan", prize: "₹25,000" },
  { award: "Doctor", player: "Destro", team: "Chemin Esports", prize: "₹25,000" },
];
tournamentAwards["bgms-s2"] = [{ award: "MVP", player: "Justin", team: "Gladiators Esports" }];
tournamentAwards["bgms-s4"] = [{ award: "Finals MVP", player: "Hydro", team: "True Rippers" }];

tournamentStandings["google-play-arena-2026"] = [
  { rank: 1, name: "Orangutan", points: 172, wins: 2, placementPoints: 113, eliminations: 59, matchesPlayed: 18 },
  { rank: 2, name: "Team SouL", points: 144, wins: 1, placementPoints: 91, eliminations: 53, matchesPlayed: 18 },
  { rank: 3, name: "Revenant XSpark", points: 141, wins: 4, placementPoints: 84, eliminations: 57, matchesPlayed: 18 },
  { rank: 4, name: "Nebula Esports", points: 140, wins: 3, placementPoints: 88, eliminations: 52, matchesPlayed: 18 },
  { rank: 5, name: "4TR Official", points: 121, wins: 1, placementPoints: 87, eliminations: 34, matchesPlayed: 18 },
  { rank: 6, name: "GodLike Esports", points: 116, wins: 0, placementPoints: 84, eliminations: 32, matchesPlayed: 18 },
  { rank: 7, name: "Genesis Esports", points: 113, wins: 0, placementPoints: 80, eliminations: 33, matchesPlayed: 18 },
  { rank: 8, name: "Thunder Hawks", points: 112, wins: 3, placementPoints: 66, eliminations: 46, matchesPlayed: 18 },
  { rank: 9, name: "Team Outrage", points: 106, wins: 1, placementPoints: 78, eliminations: 28, matchesPlayed: 18 },
  { rank: 10, name: "Vasista Esports", points: 98, wins: 0, placementPoints: 61, eliminations: 37, matchesPlayed: 18 },
  { rank: 11, name: "Epigrotive Gaming", points: 94, wins: 0, placementPoints: 70, eliminations: 24, matchesPlayed: 18 },
  { rank: 12, name: "Team 8BIT", points: 92, wins: 1, placementPoints: 69, eliminations: 23, matchesPlayed: 18 },
  { rank: 13, name: "Mahi Clutchers", points: 86, wins: 1, placementPoints: 57, eliminations: 29, matchesPlayed: 18 },
  { rank: 14, name: "Team AX", points: 84, wins: 1, placementPoints: 60, eliminations: 24, matchesPlayed: 18 },
  { rank: 15, name: "Team OK", points: 84, wins: 0, placementPoints: 58, eliminations: 26, matchesPlayed: 18 },
  { rank: 16, name: "Team Apex Gaming", points: 65, wins: 0, placementPoints: 46, eliminations: 19, matchesPlayed: 18 },
];

for (const id of ["battlin-open-track-1", "battlin-open-track-2", "jioblast-gully-wars", "bmps-2022", "bgms-s1", "bgms-s2", "bgms-s4", "google-play-arena-2026"]) {
  const rows = tournamentStandings[id] ?? [];
  if (rows.length) {
    const finale = tournamentSchedules[id]?.at(-1)?.stage ?? "Final standings";
    tournamentStageStandings[id] = [{ stage: finale, standings: rows }];
  }
}

// Corrections to catalogue totals displayed alongside the extracted detail blocks.
const tournamentFactCorrections: Record<string, Partial<Tournament>> = {
  "bmps-2022": { prize: "₹2,00,00,000", winner: "Team SouL", runnerUp: "OR Esports", thirdPlace: "Enigma Gaming", teams: 24, matches: 24, formatDetail: "Twenty-four teams competed in three league groups; the top 16 advanced to a 24-match Grand Finals. Team SouL won with 335 points." },
  "bgms-s1": { prize: "₹1,52,50,000", winner: "Global Esports", runnerUp: "GodLike Esports", thirdPlace: "Orangutan", teams: 24, matches: 20, formatDetail: "Twenty-four teams contested the league stage before a 16-team, 20-match Grand Finals." },
  "bgms-s2": { prize: "₹2,10,00,000", winner: "Gladiators Esports", runnerUp: "Orangutan", thirdPlace: "Velocity Gaming", teams: 24, matches: 12, formatDetail: "Twenty-four teams played Launch Week, two League Weeks, two Super Weekends and Playoffs before a 16-team Grand Finals." },
  "bgms-s4": { prize: "₹1,50,00,000", winner: "K9 Esports", runnerUp: "Sinewy Esports", thirdPlace: "Team SouL", teams: 28, matches: 12, formatDetail: "The season progressed through League Stage, Playoffs and Semi-finals to a 16-team, 12-match Grand Finals." },
};
for (const tournament of tournaments) {
  const correction = tournamentFactCorrections[tournament.id];
  if (correction) Object.assign(tournament, correction);
}

tournamentStageStandings["bmps-2026"] = [
  {
    "stage": "Qualifiers Round 1 · Group A",
    "standings": [
      {
        "rank": 1,
        "name": "Team Tamilas",
        "matchesPlayed": 6,
        "wins": 1,
        "placementPoints": 22,
        "eliminations": 36,
        "points": 58
      },
      {
        "rank": 2,
        "name": "Nebula Esports",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 20,
        "eliminations": 35,
        "points": 55
      },
      {
        "rank": 3,
        "name": "Team SouL",
        "matchesPlayed": 6,
        "wins": 1,
        "placementPoints": 19,
        "eliminations": 30,
        "points": 49
      },
      {
        "rank": 4,
        "name": "Orangutan",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 17,
        "eliminations": 31,
        "points": 48
      },
      {
        "rank": 5,
        "name": "Learn From Past",
        "matchesPlayed": 6,
        "wins": 1,
        "placementPoints": 20,
        "eliminations": 27,
        "points": 47
      },
      {
        "rank": 6,
        "name": "Victores Sumus",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 10,
        "eliminations": 29,
        "points": 39
      },
      {
        "rank": 7,
        "name": "Reckoning Esports",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 11,
        "eliminations": 24,
        "points": 35
      },
      {
        "rank": 8,
        "name": "Wyld Fangs",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 6,
        "eliminations": 29,
        "points": 35
      },
      {
        "rank": 9,
        "name": "Divine Gaming",
        "matchesPlayed": 6,
        "wins": 1,
        "placementPoints": 14,
        "eliminations": 20,
        "points": 34
      },
      {
        "rank": 10,
        "name": "Meta Ninza",
        "matchesPlayed": 6,
        "wins": 1,
        "placementPoints": 10,
        "eliminations": 23,
        "points": 33
      },
      {
        "rank": 11,
        "name": "Revenant XSpark",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 3,
        "eliminations": 29,
        "points": 32
      },
      {
        "rank": 12,
        "name": "GodLike Esports",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 12,
        "eliminations": 18,
        "points": 30
      },
      {
        "rank": 13,
        "name": "Myth Official",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 8,
        "eliminations": 21,
        "points": 29
      },
      {
        "rank": 14,
        "name": "Welt Esports",
        "matchesPlayed": 6,
        "wins": 1,
        "placementPoints": 10,
        "eliminations": 16,
        "points": 26
      },
      {
        "rank": 15,
        "name": "Genesis Esports",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 4,
        "eliminations": 20,
        "points": 24
      },
      {
        "rank": 16,
        "name": "Vasista Esports",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 6,
        "eliminations": 12,
        "points": 18
      }
    ]
  },
  {
    "stage": "Qualifiers Round 1 · Group B",
    "standings": [
      {
        "rank": 1,
        "name": "K9 Esports",
        "matchesPlayed": 6,
        "wins": 1,
        "placementPoints": 24,
        "eliminations": 52,
        "points": 76
      },
      {
        "rank": 2,
        "name": "WindGod Esports",
        "matchesPlayed": 6,
        "wins": 1,
        "placementPoints": 27,
        "eliminations": 32,
        "points": 59
      },
      {
        "rank": 3,
        "name": "7Gods Esports",
        "matchesPlayed": 6,
        "wins": 2,
        "placementPoints": 25,
        "eliminations": 33,
        "points": 58
      },
      {
        "rank": 4,
        "name": "White Walkers",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 11,
        "eliminations": 35,
        "points": 46
      },
      {
        "rank": 5,
        "name": "8Bit",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 14,
        "eliminations": 27,
        "points": 41
      },
      {
        "rank": 6,
        "name": "Higgboson Esports",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 12,
        "eliminations": 25,
        "points": 37
      },
      {
        "rank": 7,
        "name": "Naqsh Esports",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 11,
        "eliminations": 26,
        "points": 37
      },
      {
        "rank": 8,
        "name": "Lastade Esports",
        "matchesPlayed": 6,
        "wins": 1,
        "placementPoints": 10,
        "eliminations": 26,
        "points": 36
      },
      {
        "rank": 9,
        "name": "Riot Nationz",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 7,
        "eliminations": 26,
        "points": 33
      },
      {
        "rank": 10,
        "name": "Team H4K",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 12,
        "eliminations": 20,
        "points": 32
      },
      {
        "rank": 11,
        "name": "Jaguar Esports",
        "matchesPlayed": 6,
        "wins": 1,
        "placementPoints": 15,
        "eliminations": 16,
        "points": 31
      },
      {
        "rank": 12,
        "name": "HADX Esports",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 7,
        "eliminations": 21,
        "points": 28
      },
      {
        "rank": 13,
        "name": "Troy Tamilans",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 6,
        "eliminations": 17,
        "points": 23
      },
      {
        "rank": 14,
        "name": "4TR Official",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 5,
        "eliminations": 18,
        "points": 23
      },
      {
        "rank": 15,
        "name": "Team Apex Gaming",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 6,
        "eliminations": 15,
        "points": 21
      },
      {
        "rank": 16,
        "name": "Madkings Esports",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 0,
        "eliminations": 11,
        "points": 11
      }
    ]
  },
  {
    "stage": "Qualifiers Round 1 · Group C",
    "standings": [
      {
        "rank": 1,
        "name": "Zero Ark",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 17,
        "eliminations": 51,
        "points": 68
      },
      {
        "rank": 2,
        "name": "Rapid Chaos",
        "matchesPlayed": 6,
        "wins": 1,
        "placementPoints": 26,
        "eliminations": 40,
        "points": 66
      },
      {
        "rank": 3,
        "name": "MYSTERIOUS 4",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 21,
        "eliminations": 44,
        "points": 65
      },
      {
        "rank": 4,
        "name": "Ares Esport",
        "matchesPlayed": 6,
        "wins": 2,
        "placementPoints": 28,
        "eliminations": 28,
        "points": 56
      },
      {
        "rank": 5,
        "name": "T7xOrion",
        "matchesPlayed": 6,
        "wins": 1,
        "placementPoints": 12,
        "eliminations": 36,
        "points": 48
      },
      {
        "rank": 6,
        "name": "Rising Esports",
        "matchesPlayed": 6,
        "wins": 1,
        "placementPoints": 20,
        "eliminations": 24,
        "points": 44
      },
      {
        "rank": 7,
        "name": "Santa Esports",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 14,
        "eliminations": 24,
        "points": 38
      },
      {
        "rank": 8,
        "name": "Blink Esports",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 13,
        "eliminations": 17,
        "points": 30
      },
      {
        "rank": 9,
        "name": "GENxFM",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 6,
        "eliminations": 24,
        "points": 30
      },
      {
        "rank": 10,
        "name": "7ACESxTRB",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 6,
        "eliminations": 23,
        "points": 29
      },
      {
        "rank": 11,
        "name": "Aura x Esports",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 11,
        "eliminations": 17,
        "points": 28
      },
      {
        "rank": 12,
        "name": "Godsent Legions",
        "matchesPlayed": 6,
        "wins": 1,
        "placementPoints": 11,
        "eliminations": 12,
        "points": 23
      },
      {
        "rank": 13,
        "name": "Likitha Esports",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 2,
        "eliminations": 16,
        "points": 18
      },
      {
        "rank": 14,
        "name": "Flying Esports",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 5,
        "eliminations": 12,
        "points": 17
      },
      {
        "rank": 15,
        "name": "Thundergods",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 0,
        "eliminations": 17,
        "points": 17
      },
      {
        "rank": 16,
        "name": "NoNx Esports",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 0,
        "eliminations": 17,
        "points": 17
      }
    ]
  },
  {
    "stage": "Qualifiers Round 1 · Group D",
    "standings": [
      {
        "rank": 1,
        "name": "Autobotz Esports",
        "matchesPlayed": 6,
        "wins": 1,
        "placementPoints": 22,
        "eliminations": 52,
        "points": 74
      },
      {
        "rank": 2,
        "name": "Godsent Esports",
        "matchesPlayed": 6,
        "wins": 2,
        "placementPoints": 22,
        "eliminations": 40,
        "points": 62
      },
      {
        "rank": 3,
        "name": "Gods Reign",
        "matchesPlayed": 6,
        "wins": 1,
        "placementPoints": 21,
        "eliminations": 35,
        "points": 56
      },
      {
        "rank": 4,
        "name": "True Rippers",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 21,
        "eliminations": 33,
        "points": 54
      },
      {
        "rank": 5,
        "name": "Quantum Sparks",
        "matchesPlayed": 6,
        "wins": 1,
        "placementPoints": 20,
        "eliminations": 30,
        "points": 50
      },
      {
        "rank": 6,
        "name": "Esports Social",
        "matchesPlayed": 6,
        "wins": 1,
        "placementPoints": 13,
        "eliminations": 36,
        "points": 49
      },
      {
        "rank": 7,
        "name": "Phoenix",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 15,
        "eliminations": 22,
        "points": 37
      },
      {
        "rank": 8,
        "name": "Team Aryan",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 7,
        "eliminations": 30,
        "points": 37
      },
      {
        "rank": 9,
        "name": "Jaapi Esports",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 13,
        "eliminations": 23,
        "points": 36
      },
      {
        "rank": 10,
        "name": "Team Versatile",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 14,
        "eliminations": 13,
        "points": 27
      },
      {
        "rank": 11,
        "name": "Someones Dream",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 6,
        "eliminations": 15,
        "points": 21
      },
      {
        "rank": 12,
        "name": "DCxSCR Esports",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 5,
        "eliminations": 15,
        "points": 20
      },
      {
        "rank": 13,
        "name": "Team RedXRoss",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 3,
        "eliminations": 16,
        "points": 19
      },
      {
        "rank": 14,
        "name": "Team Doxy",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 1,
        "eliminations": 16,
        "points": 17
      },
      {
        "rank": 15,
        "name": "Futurise x Empire",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 4,
        "eliminations": 10,
        "points": 14
      },
      {
        "rank": 16,
        "name": "Oops Official",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 5,
        "eliminations": 7,
        "points": 12
      }
    ]
  },
  {
    "stage": "Qualifiers Round 2 · Group A",
    "standings": [
      {
        "rank": 1,
        "name": "Team Tamilas",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 22,
        "eliminations": 32,
        "points": 54
      },
      {
        "rank": 2,
        "name": "Divine Gaming",
        "matchesPlayed": 6,
        "wins": 1,
        "placementPoints": 20,
        "eliminations": 31,
        "points": 51
      },
      {
        "rank": 3,
        "name": "Revenant XSpark",
        "matchesPlayed": 6,
        "wins": 1,
        "placementPoints": 20,
        "eliminations": 29,
        "points": 49
      },
      {
        "rank": 4,
        "name": "Nebula Esports",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 14,
        "eliminations": 32,
        "points": 46
      },
      {
        "rank": 5,
        "name": "Team SouL",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 3,
        "eliminations": 43,
        "points": 46
      },
      {
        "rank": 6,
        "name": "Victores Sumus",
        "matchesPlayed": 6,
        "wins": 1,
        "placementPoints": 20,
        "eliminations": 25,
        "points": 45
      },
      {
        "rank": 7,
        "name": "Reckoning Esports",
        "matchesPlayed": 6,
        "wins": 1,
        "placementPoints": 21,
        "eliminations": 21,
        "points": 42
      },
      {
        "rank": 8,
        "name": "Meta Ninza",
        "matchesPlayed": 6,
        "wins": 1,
        "placementPoints": 12,
        "eliminations": 26,
        "points": 38
      },
      {
        "rank": 9,
        "name": "Wyld Fangs",
        "matchesPlayed": 6,
        "wins": 1,
        "placementPoints": 10,
        "eliminations": 24,
        "points": 34
      },
      {
        "rank": 10,
        "name": "White Walkers",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 9,
        "eliminations": 22,
        "points": 31
      },
      {
        "rank": 11,
        "name": "Orangutan",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 10,
        "eliminations": 20,
        "points": 30
      },
      {
        "rank": 12,
        "name": "7Gods Esports",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 5,
        "eliminations": 24,
        "points": 29
      },
      {
        "rank": 13,
        "name": "K9 Esports",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 5,
        "eliminations": 21,
        "points": 26
      },
      {
        "rank": 13,
        "name": "Learn From Past",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 5,
        "eliminations": 21,
        "points": 26
      },
      {
        "rank": 15,
        "name": "WindGod Esports",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 8,
        "eliminations": 15,
        "points": 23
      },
      {
        "rank": 16,
        "name": "GodLike Esports",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 8,
        "eliminations": 14,
        "points": 22
      }
    ]
  },
  {
    "stage": "Qualifiers Round 2 · Group B",
    "standings": [
      {
        "rank": 1,
        "name": "Vasista Esports",
        "matchesPlayed": 6,
        "wins": 2,
        "placementPoints": 27,
        "eliminations": 63,
        "points": 90
      },
      {
        "rank": 2,
        "name": "Team H4K",
        "matchesPlayed": 6,
        "wins": 2,
        "placementPoints": 19,
        "eliminations": 37,
        "points": 58
      },
      {
        "rank": 3,
        "name": "Welt Esports",
        "matchesPlayed": 6,
        "wins": 1,
        "placementPoints": 20,
        "eliminations": 33,
        "points": 53
      },
      {
        "rank": 4,
        "name": "Genesis Esports",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 17,
        "eliminations": 34,
        "points": 51
      },
      {
        "rank": 5,
        "name": "Zero Ark",
        "matchesPlayed": 6,
        "wins": 1,
        "placementPoints": 19,
        "eliminations": 27,
        "points": 46
      },
      {
        "rank": 6,
        "name": "MYSTERIOUS 4",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 21,
        "eliminations": 24,
        "points": 45
      },
      {
        "rank": 7,
        "name": "8Bit",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 10,
        "eliminations": 33,
        "points": 43
      },
      {
        "rank": 8,
        "name": "Myth Official",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 16,
        "eliminations": 19,
        "points": 35
      },
      {
        "rank": 9,
        "name": "Ares Esport",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 8,
        "eliminations": 19,
        "points": 30
      },
      {
        "rank": 10,
        "name": "HADX Esports",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 12,
        "eliminations": 13,
        "points": 25
      },
      {
        "rank": 11,
        "name": "Naqsh Esports",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 10,
        "eliminations": 13,
        "points": 23
      },
      {
        "rank": 12,
        "name": "Jaguar Esports",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 10,
        "eliminations": 13,
        "points": 23
      },
      {
        "rank": 13,
        "name": "Higgboson Esports",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 5,
        "eliminations": 17,
        "points": 22
      },
      {
        "rank": 14,
        "name": "Riot Nationz",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 7,
        "eliminations": 15,
        "points": 22
      },
      {
        "rank": 15,
        "name": "Rapid Chaos",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 3,
        "eliminations": 11,
        "points": 14
      },
      {
        "rank": 16,
        "name": "Lastade Esports",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 2,
        "eliminations": 10,
        "points": 12
      }
    ]
  },
  {
    "stage": "Qualifiers Round 2 · Group C",
    "standings": [
      {
        "rank": 1,
        "name": "True Rippers",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 22,
        "eliminations": 39,
        "points": 61
      },
      {
        "rank": 2,
        "name": "Godsent Esports",
        "matchesPlayed": 6,
        "wins": 1,
        "placementPoints": 28,
        "eliminations": 31,
        "points": 59
      },
      {
        "rank": 3,
        "name": "4TR Official",
        "matchesPlayed": 6,
        "wins": 2,
        "placementPoints": 23,
        "eliminations": 33,
        "points": 56
      },
      {
        "rank": 4,
        "name": "Gods Reign",
        "matchesPlayed": 6,
        "wins": 1,
        "placementPoints": 21,
        "eliminations": 33,
        "points": 54
      },
      {
        "rank": 5,
        "name": "Rising Esports",
        "matchesPlayed": 6,
        "wins": 1,
        "placementPoints": 23,
        "eliminations": 27,
        "points": 50
      },
      {
        "rank": 6,
        "name": "Team Apex Gaming",
        "matchesPlayed": 6,
        "wins": 1,
        "placementPoints": 23,
        "eliminations": 25,
        "points": 48
      },
      {
        "rank": 7,
        "name": "GENxFM",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 20,
        "eliminations": 17,
        "points": 37
      },
      {
        "rank": 8,
        "name": "Autobotz Esports",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 12,
        "eliminations": 22,
        "points": 34
      },
      {
        "rank": 9,
        "name": "Madkings Esports",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 7,
        "eliminations": 27,
        "points": 34
      },
      {
        "rank": 10,
        "name": "Blink Esports",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 12,
        "eliminations": 21,
        "points": 33
      },
      {
        "rank": 11,
        "name": "Aura x Esports",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 16,
        "eliminations": 15,
        "points": 31
      },
      {
        "rank": 12,
        "name": "Troy Tamilans",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 10,
        "eliminations": 16,
        "points": 26
      },
      {
        "rank": 13,
        "name": "7ACESxTRB",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 6,
        "eliminations": 11,
        "points": 17
      },
      {
        "rank": 14,
        "name": "Godsent Legions",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 6,
        "eliminations": 11,
        "points": 17
      },
      {
        "rank": 15,
        "name": "Santa Esports",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 2,
        "eliminations": 13,
        "points": 15
      },
      {
        "rank": 16,
        "name": "T7xOrion",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 1,
        "eliminations": 12,
        "points": 13
      }
    ]
  },
  {
    "stage": "Qualifiers Round 2 · Group D",
    "standings": [
      {
        "rank": 1,
        "name": "Team Aryan",
        "matchesPlayed": 6,
        "wins": 2,
        "placementPoints": 29,
        "eliminations": 39,
        "points": 68
      },
      {
        "rank": 2,
        "name": "Team RedXRoss",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 14,
        "eliminations": 44,
        "points": 58
      },
      {
        "rank": 3,
        "name": "Phoenix",
        "matchesPlayed": 6,
        "wins": 1,
        "placementPoints": 17,
        "eliminations": 32,
        "points": 49
      },
      {
        "rank": 4,
        "name": "Likitha Esports",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 18,
        "eliminations": 31,
        "points": 49
      },
      {
        "rank": 5,
        "name": "Team Doxy",
        "matchesPlayed": 6,
        "wins": 1,
        "placementPoints": 18,
        "eliminations": 30,
        "points": 48
      },
      {
        "rank": 6,
        "name": "Oops Official",
        "matchesPlayed": 6,
        "wins": 1,
        "placementPoints": 20,
        "eliminations": 26,
        "points": 46
      },
      {
        "rank": 7,
        "name": "Team Versatile",
        "matchesPlayed": 6,
        "wins": 1,
        "placementPoints": 18,
        "eliminations": 27,
        "points": 45
      },
      {
        "rank": 8,
        "name": "Quantum Sparks",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 12,
        "eliminations": 33,
        "points": 45
      },
      {
        "rank": 9,
        "name": "Thundergods",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 12,
        "eliminations": 23,
        "points": 35
      },
      {
        "rank": 10,
        "name": "Someones Dream",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 3,
        "eliminations": 26,
        "points": 29
      },
      {
        "rank": 11,
        "name": "NoNx Esports",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 12,
        "eliminations": 16,
        "points": 28
      },
      {
        "rank": 12,
        "name": "Esports Social",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 4,
        "eliminations": 21,
        "points": 25
      },
      {
        "rank": 13,
        "name": "Futurise x Empire",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 9,
        "eliminations": 9,
        "points": 18
      },
      {
        "rank": 14,
        "name": "Jaapi Esports",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 1,
        "eliminations": 16,
        "points": 17
      },
      {
        "rank": 15,
        "name": "Flying Esports",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 4,
        "eliminations": 12,
        "points": 16
      },
      {
        "rank": 16,
        "name": "DCxSCR Esports",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 1,
        "eliminations": 13,
        "points": 14
      }
    ]
  },
  {
    "stage": "Qualifiers Round 3 · Group A",
    "standings": [
      {
        "rank": 1,
        "name": "Victores Sumus",
        "matchesPlayed": 6,
        "wins": 2,
        "placementPoints": 44,
        "eliminations": 33,
        "points": 77
      },
      {
        "rank": 2,
        "name": "Revenant XSpark",
        "matchesPlayed": 6,
        "wins": 1,
        "placementPoints": 28,
        "eliminations": 39,
        "points": 67
      },
      {
        "rank": 3,
        "name": "Nebula Esports",
        "matchesPlayed": 6,
        "wins": 1,
        "placementPoints": 30,
        "eliminations": 29,
        "points": 59
      },
      {
        "rank": 4,
        "name": "Orangutan",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 26,
        "eliminations": 18,
        "points": 44
      },
      {
        "rank": 5,
        "name": "Divine Gaming",
        "matchesPlayed": 6,
        "wins": 1,
        "placementPoints": 18,
        "eliminations": 24,
        "points": 42
      },
      {
        "rank": 6,
        "name": "Team Tamilas",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 22,
        "eliminations": 20,
        "points": 42
      },
      {
        "rank": 7,
        "name": "Wyld Fangs",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 20,
        "eliminations": 18,
        "points": 38
      },
      {
        "rank": 8,
        "name": "Vasista Esports",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 17,
        "eliminations": 14,
        "points": 31
      },
      {
        "rank": 9,
        "name": "Team SouL",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 16,
        "eliminations": 12,
        "points": 28
      },
      {
        "rank": 10,
        "name": "7Gods Esports",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 16,
        "eliminations": 11,
        "points": 27
      },
      {
        "rank": 11,
        "name": "Welt Esports",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 21,
        "eliminations": 6,
        "points": 27
      },
      {
        "rank": 12,
        "name": "Meta Ninza",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 20,
        "eliminations": 7,
        "points": 27
      },
      {
        "rank": 13,
        "name": "White Walkers",
        "matchesPlayed": 6,
        "wins": 1,
        "placementPoints": 18,
        "eliminations": 4,
        "points": 22
      },
      {
        "rank": 14,
        "name": "Team H4K",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 15,
        "eliminations": 6,
        "points": 21
      },
      {
        "rank": 15,
        "name": "Reckoning Esports",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 11,
        "eliminations": 9,
        "points": 20
      },
      {
        "rank": 16,
        "name": "Genesis Esports",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 8,
        "eliminations": 11,
        "points": 13
      }
    ]
  },
  {
    "stage": "Qualifiers Round 3 · Group B",
    "standings": [
      {
        "rank": 1,
        "name": "GodLike Esports",
        "matchesPlayed": 6,
        "wins": 1,
        "placementPoints": 20,
        "eliminations": 46,
        "points": 66
      },
      {
        "rank": 2,
        "name": "WindGod Esports",
        "matchesPlayed": 6,
        "wins": 2,
        "placementPoints": 27,
        "eliminations": 30,
        "points": 57
      },
      {
        "rank": 3,
        "name": "8Bit",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 13,
        "eliminations": 39,
        "points": 52
      },
      {
        "rank": 4,
        "name": "4TR Official",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 10,
        "eliminations": 39,
        "points": 49
      },
      {
        "rank": 5,
        "name": "Godsent Esports",
        "matchesPlayed": 6,
        "wins": 1,
        "placementPoints": 20,
        "eliminations": 25,
        "points": 45
      },
      {
        "rank": 6,
        "name": "True Rippers",
        "matchesPlayed": 6,
        "wins": 1,
        "placementPoints": 16,
        "eliminations": 28,
        "points": 44
      },
      {
        "rank": 7,
        "name": "Myth Official",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 12,
        "eliminations": 27,
        "points": 39
      },
      {
        "rank": 8,
        "name": "Gods Reign",
        "matchesPlayed": 6,
        "wins": 1,
        "placementPoints": 11,
        "eliminations": 26,
        "points": 37
      },
      {
        "rank": 9,
        "name": "Zero Ark",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 10,
        "eliminations": 25,
        "points": 35
      },
      {
        "rank": 10,
        "name": "MYSTERIOUS 4",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 12,
        "eliminations": 22,
        "points": 34
      },
      {
        "rank": 11,
        "name": "Jaguar Esports",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 9,
        "eliminations": 18,
        "points": 27
      },
      {
        "rank": 12,
        "name": "Naqsh Esports",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 5,
        "eliminations": 21,
        "points": 26
      },
      {
        "rank": 13,
        "name": "Ares Esport",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 11,
        "eliminations": 14,
        "points": 25
      },
      {
        "rank": 14,
        "name": "K9 Esports",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 9,
        "eliminations": 16,
        "points": 25
      },
      {
        "rank": 15,
        "name": "Learn From Past",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 6,
        "eliminations": 18,
        "points": 24
      },
      {
        "rank": 16,
        "name": "HADX Esports",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 1,
        "eliminations": 9,
        "points": 10
      }
    ]
  },
  {
    "stage": "Qualifiers Round 3 · Group C",
    "standings": [
      {
        "rank": 1,
        "name": "Higgboson Esports",
        "matchesPlayed": 6,
        "wins": 1,
        "placementPoints": 25,
        "eliminations": 41,
        "points": 66
      },
      {
        "rank": 2,
        "name": "Rapid Chaos",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 32,
        "eliminations": 33,
        "points": 65
      },
      {
        "rank": 3,
        "name": "Madkings Esports",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 19,
        "eliminations": 47,
        "points": 56
      },
      {
        "rank": 4,
        "name": "Autobotz Esports",
        "matchesPlayed": 6,
        "wins": 1,
        "placementPoints": 21,
        "eliminations": 32,
        "points": 53
      },
      {
        "rank": 5,
        "name": "Rising Esports",
        "matchesPlayed": 6,
        "wins": 2,
        "placementPoints": 30,
        "eliminations": 20,
        "points": 50
      },
      {
        "rank": 6,
        "name": "Team Apex Gaming",
        "matchesPlayed": 6,
        "wins": 1,
        "placementPoints": 21,
        "eliminations": 28,
        "points": 49
      },
      {
        "rank": 7,
        "name": "Troy Tamilans",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 27,
        "eliminations": 15,
        "points": 42
      },
      {
        "rank": 8,
        "name": "Lastade Esports",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 28,
        "eliminations": 13,
        "points": 41
      },
      {
        "rank": 9,
        "name": "Team Aryan",
        "matchesPlayed": 6,
        "wins": 1,
        "placementPoints": 21,
        "eliminations": 18,
        "points": 39
      },
      {
        "rank": 10,
        "name": "Riot Nationz",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 15,
        "eliminations": 14,
        "points": 29
      },
      {
        "rank": 11,
        "name": "Team RedXRoss",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 16,
        "eliminations": 13,
        "points": 29
      },
      {
        "rank": 12,
        "name": "Aura x Esports",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 14,
        "eliminations": 10,
        "points": 24
      },
      {
        "rank": 13,
        "name": "Likitha Esports",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 15,
        "eliminations": 7,
        "points": 22
      },
      {
        "rank": 14,
        "name": "GENxFM",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 11,
        "eliminations": 18,
        "points": 20
      },
      {
        "rank": 15,
        "name": "Blink Esports",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 7,
        "eliminations": 9,
        "points": 9
      },
      {
        "rank": 16,
        "name": "Phoenix",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 6,
        "eliminations": 5,
        "points": 6
      }
    ]
  },
  {
    "stage": "Qualifiers Round 3 · Group D",
    "standings": [
      {
        "rank": 1,
        "name": "Team Versatile",
        "matchesPlayed": 6,
        "wins": 2,
        "placementPoints": 31,
        "eliminations": 47,
        "points": 78
      },
      {
        "rank": 2,
        "name": "DCxSCR Esports",
        "matchesPlayed": 6,
        "wins": 1,
        "placementPoints": 28,
        "eliminations": 44,
        "points": 72
      },
      {
        "rank": 3,
        "name": "Quantum Sparks",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 26,
        "eliminations": 43,
        "points": 69
      },
      {
        "rank": 4,
        "name": "Esports Social",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 30,
        "eliminations": 25,
        "points": 55
      },
      {
        "rank": 5,
        "name": "Thundergods",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 37,
        "eliminations": 14,
        "points": 51
      },
      {
        "rank": 6,
        "name": "Godsent Legions",
        "matchesPlayed": 6,
        "wins": 1,
        "placementPoints": 28,
        "eliminations": 31,
        "points": 47
      },
      {
        "rank": 7,
        "name": "Flying Esports",
        "matchesPlayed": 6,
        "wins": 1,
        "placementPoints": 13,
        "eliminations": 14,
        "points": 28
      },
      {
        "rank": 8,
        "name": "7ACESxTRB",
        "matchesPlayed": 6,
        "wins": 1,
        "placementPoints": 15,
        "eliminations": 16,
        "points": 28
      },
      {
        "rank": 9,
        "name": "Someones Dream",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 12,
        "eliminations": 21,
        "points": 25
      },
      {
        "rank": 10,
        "name": "NoNx Esports",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 14,
        "eliminations": 13,
        "points": 23
      },
      {
        "rank": 11,
        "name": "T7xOrion",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 15,
        "eliminations": 7,
        "points": 22
      },
      {
        "rank": 12,
        "name": "Oops Official",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 14,
        "eliminations": 8,
        "points": 22
      },
      {
        "rank": 13,
        "name": "Santa Esports",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 12,
        "eliminations": 20,
        "points": 22
      },
      {
        "rank": 14,
        "name": "Jaapi Esports",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 16,
        "eliminations": 13,
        "points": 20
      },
      {
        "rank": 15,
        "name": "Team Doxy",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 13,
        "eliminations": 15,
        "points": 19
      },
      {
        "rank": 16,
        "name": "Futurise x Empire",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 5,
        "eliminations": 9,
        "points": 10
      }
    ]
  },
  {
    "stage": "Qualifiers Round 4 · Group A",
    "standings": [
      {
        "rank": 1,
        "name": "GodLike Esports",
        "matchesPlayed": 6,
        "wins": 1,
        "placementPoints": 21,
        "eliminations": 43,
        "points": 64
      },
      {
        "rank": 2,
        "name": "8Bit",
        "matchesPlayed": 6,
        "wins": 1,
        "placementPoints": 19,
        "eliminations": 40,
        "points": 59
      },
      {
        "rank": 3,
        "name": "Team SouL",
        "matchesPlayed": 6,
        "wins": 1,
        "placementPoints": 20,
        "eliminations": 38,
        "points": 58
      },
      {
        "rank": 4,
        "name": "Vasista Esports",
        "matchesPlayed": 6,
        "wins": 2,
        "placementPoints": 20,
        "eliminations": 36,
        "points": 56
      },
      {
        "rank": 5,
        "name": "Divine Gaming",
        "matchesPlayed": 6,
        "wins": 1,
        "placementPoints": 20,
        "eliminations": 26,
        "points": 46
      },
      {
        "rank": 6,
        "name": "Orangutan",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 20,
        "eliminations": 26,
        "points": 46
      },
      {
        "rank": 7,
        "name": "Victores Sumus",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 14,
        "eliminations": 28,
        "points": 42
      },
      {
        "rank": 8,
        "name": "7Gods Esports",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 17,
        "eliminations": 23,
        "points": 40
      },
      {
        "rank": 9,
        "name": "4TR Official",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 5,
        "eliminations": 30,
        "points": 35
      },
      {
        "rank": 10,
        "name": "Team Tamilas",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 7,
        "eliminations": 20,
        "points": 27
      },
      {
        "rank": 11,
        "name": "Nebula Esports",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 11,
        "eliminations": 14,
        "points": 25
      },
      {
        "rank": 12,
        "name": "Welt Esports",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 8,
        "eliminations": 14,
        "points": 22
      },
      {
        "rank": 13,
        "name": "Revenant XSpark",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 3,
        "eliminations": 19,
        "points": 22
      },
      {
        "rank": 14,
        "name": "Wyld Fangs",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 3,
        "eliminations": 19,
        "points": 22
      },
      {
        "rank": 15,
        "name": "Meta Ninza",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 4,
        "eliminations": 16,
        "points": 20
      },
      {
        "rank": 16,
        "name": "WindGod Esports",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 0,
        "eliminations": 8,
        "points": 8
      }
    ]
  },
  {
    "stage": "Qualifiers Round 4 · Group B",
    "standings": [
      {
        "rank": 1,
        "name": "Gods Reign",
        "matchesPlayed": 6,
        "wins": 1,
        "placementPoints": 23,
        "eliminations": 30,
        "points": 53
      },
      {
        "rank": 2,
        "name": "Genesis Esports",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 22,
        "eliminations": 30,
        "points": 52
      },
      {
        "rank": 3,
        "name": "Reckoning Esports",
        "matchesPlayed": 6,
        "wins": 1,
        "placementPoints": 24,
        "eliminations": 27,
        "points": 51
      },
      {
        "rank": 4,
        "name": "Autobotz Esports",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 19,
        "eliminations": 35,
        "points": 48
      },
      {
        "rank": 5,
        "name": "White Walkers",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 23,
        "eliminations": 20,
        "points": 43
      },
      {
        "rank": 6,
        "name": "Zero Ark",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 22,
        "eliminations": 21,
        "points": 43
      },
      {
        "rank": 7,
        "name": "Higgboson Esports",
        "matchesPlayed": 6,
        "wins": 1,
        "placementPoints": 26,
        "eliminations": 14,
        "points": 40
      },
      {
        "rank": 8,
        "name": "MYSTERIOUS 4",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 16,
        "eliminations": 20,
        "points": 36
      },
      {
        "rank": 9,
        "name": "Team H4K",
        "matchesPlayed": 6,
        "wins": 1,
        "placementPoints": 16,
        "eliminations": 19,
        "points": 35
      },
      {
        "rank": 10,
        "name": "Rapid Chaos",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 22,
        "eliminations": 11,
        "points": 33
      },
      {
        "rank": 11,
        "name": "Godsent Esports",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 14,
        "eliminations": 17,
        "points": 31
      },
      {
        "rank": 12,
        "name": "Madkings Esports",
        "matchesPlayed": 6,
        "wins": 1,
        "placementPoints": 21,
        "eliminations": 10,
        "points": 31
      },
      {
        "rank": 13,
        "name": "Jaguar Esports",
        "matchesPlayed": 6,
        "wins": 1,
        "placementPoints": 22,
        "eliminations": 7,
        "points": 29
      },
      {
        "rank": 14,
        "name": "Myth Official",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 16,
        "eliminations": 9,
        "points": 25
      },
      {
        "rank": 15,
        "name": "True Rippers",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 13,
        "eliminations": 11,
        "points": 24
      },
      {
        "rank": 16,
        "name": "Naqsh Esports",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 8,
        "eliminations": 3,
        "points": 11
      }
    ]
  },
  {
    "stage": "Qualifiers Round 4 · Group C",
    "standings": [
      {
        "rank": 1,
        "name": "Team Versatile",
        "matchesPlayed": 6,
        "wins": 1,
        "placementPoints": 31,
        "eliminations": 39,
        "points": 70
      },
      {
        "rank": 2,
        "name": "Learn From Past",
        "matchesPlayed": 6,
        "wins": 1,
        "placementPoints": 24,
        "eliminations": 42,
        "points": 66
      },
      {
        "rank": 3,
        "name": "K9 Esports",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 20,
        "eliminations": 44,
        "points": 64
      },
      {
        "rank": 4,
        "name": "Troy Tamilans",
        "matchesPlayed": 6,
        "wins": 1,
        "placementPoints": 22,
        "eliminations": 30,
        "points": 52
      },
      {
        "rank": 5,
        "name": "Team Apex Gaming",
        "matchesPlayed": 6,
        "wins": 1,
        "placementPoints": 26,
        "eliminations": 23,
        "points": 49
      },
      {
        "rank": 6,
        "name": "Lastade Esports",
        "matchesPlayed": 6,
        "wins": 1,
        "placementPoints": 23,
        "eliminations": 22,
        "points": 45
      },
      {
        "rank": 7,
        "name": "Quantum Sparks",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 31,
        "eliminations": 13,
        "points": 44
      },
      {
        "rank": 8,
        "name": "Team Aryan",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 22,
        "eliminations": 17,
        "points": 39
      },
      {
        "rank": 9,
        "name": "Rising Esports",
        "matchesPlayed": 6,
        "wins": 1,
        "placementPoints": 21,
        "eliminations": 17,
        "points": 38
      },
      {
        "rank": 10,
        "name": "Aura x Esports",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 23,
        "eliminations": 6,
        "points": 29
      },
      {
        "rank": 11,
        "name": "Riot Nationz",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 11,
        "eliminations": 12,
        "points": 23
      },
      {
        "rank": 12,
        "name": "DCxSCR Esports",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 14,
        "eliminations": 7,
        "points": 21
      },
      {
        "rank": 13,
        "name": "Ares Esport",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 9,
        "eliminations": 11,
        "points": 20
      },
      {
        "rank": 14,
        "name": "Team RedXRoss",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 12,
        "eliminations": 6,
        "points": 18
      },
      {
        "rank": 15,
        "name": "Esports Social",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 12,
        "eliminations": 6,
        "points": 18
      },
      {
        "rank": 16,
        "name": "HADX Esports",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 6,
        "eliminations": 3,
        "points": 9
      }
    ]
  },
  {
    "stage": "Qualifiers Round 4 · Group D",
    "standings": [
      {
        "rank": 1,
        "name": "Santa Esports",
        "matchesPlayed": 6,
        "wins": 2,
        "placementPoints": 20,
        "eliminations": 43,
        "points": 63
      },
      {
        "rank": 2,
        "name": "Team Doxy",
        "matchesPlayed": 6,
        "wins": 1,
        "placementPoints": 22,
        "eliminations": 31,
        "points": 53
      },
      {
        "rank": 3,
        "name": "GENxFM",
        "matchesPlayed": 6,
        "wins": 1,
        "placementPoints": 14,
        "eliminations": 34,
        "points": 48
      },
      {
        "rank": 4,
        "name": "Phoenix",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 18,
        "eliminations": 30,
        "points": 48
      },
      {
        "rank": 5,
        "name": "Likitha Esports",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 11,
        "eliminations": 34,
        "points": 45
      },
      {
        "rank": 6,
        "name": "T7xOrion",
        "matchesPlayed": 6,
        "wins": 1,
        "placementPoints": 13,
        "eliminations": 28,
        "points": 41
      },
      {
        "rank": 7,
        "name": "Thundergods",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 15,
        "eliminations": 26,
        "points": 41
      },
      {
        "rank": 8,
        "name": "NoNx Esports",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 7,
        "eliminations": 30,
        "points": 37
      },
      {
        "rank": 9,
        "name": "Godsent Legions",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 14,
        "eliminations": 22,
        "points": 36
      },
      {
        "rank": 10,
        "name": "Someones Dream",
        "matchesPlayed": 6,
        "wins": 1,
        "placementPoints": 15,
        "eliminations": 20,
        "points": 35
      },
      {
        "rank": 11,
        "name": "Jaapi Esports",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 9,
        "eliminations": 21,
        "points": 30
      },
      {
        "rank": 12,
        "name": "7ACESxTRB",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 6,
        "eliminations": 21,
        "points": 27
      },
      {
        "rank": 13,
        "name": "Futurise x Empire",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 8,
        "eliminations": 15,
        "points": 23
      },
      {
        "rank": 14,
        "name": "Flying Esports",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 9,
        "eliminations": 13,
        "points": 22
      },
      {
        "rank": 15,
        "name": "Blink Esports",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 6,
        "eliminations": 15,
        "points": 21
      },
      {
        "rank": 16,
        "name": "Oops Official",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 5,
        "eliminations": 14,
        "points": 19
      }
    ]
  },
  {
    "stage": "Survival Stage",
    "standings": [
      {
        "rank": 1,
        "name": "Team Apex Gaming",
        "matchesPlayed": 12,
        "wins": 2,
        "placementPoints": 49,
        "eliminations": 88,
        "points": 137
      },
      {
        "rank": 2,
        "name": "Myth Official",
        "matchesPlayed": 12,
        "wins": 2,
        "placementPoints": 40,
        "eliminations": 82,
        "points": 122
      },
      {
        "rank": 3,
        "name": "Team AX",
        "matchesPlayed": 12,
        "wins": 2,
        "placementPoints": 45,
        "eliminations": 75,
        "points": 120
      },
      {
        "rank": 4,
        "name": "True Rippers",
        "matchesPlayed": 12,
        "wins": 2,
        "placementPoints": 34,
        "eliminations": 83,
        "points": 117
      },
      {
        "rank": 5,
        "name": "Team Versatile",
        "matchesPlayed": 12,
        "wins": 2,
        "placementPoints": 33,
        "eliminations": 73,
        "points": 106
      },
      {
        "rank": 6,
        "name": "Lastade Esports",
        "matchesPlayed": 12,
        "wins": 1,
        "placementPoints": 38,
        "eliminations": 60,
        "points": 98
      },
      {
        "rank": 7,
        "name": "Rising Esports",
        "matchesPlayed": 12,
        "wins": 2,
        "placementPoints": 42,
        "eliminations": 53,
        "points": 95
      },
      {
        "rank": 8,
        "name": "Rapid Chaos",
        "matchesPlayed": 12,
        "wins": 1,
        "placementPoints": 35,
        "eliminations": 59,
        "points": 94
      },
      {
        "rank": 9,
        "name": "Madkings Esports",
        "matchesPlayed": 12,
        "wins": 1,
        "placementPoints": 29,
        "eliminations": 64,
        "points": 93
      },
      {
        "rank": 10,
        "name": "GENxFM",
        "matchesPlayed": 12,
        "wins": 1,
        "placementPoints": 33,
        "eliminations": 59,
        "points": 92
      },
      {
        "rank": 11,
        "name": "K9 Esports",
        "matchesPlayed": 12,
        "wins": 0,
        "placementPoints": 29,
        "eliminations": 59,
        "points": 88
      },
      {
        "rank": 12,
        "name": "Esports Social",
        "matchesPlayed": 12,
        "wins": 2,
        "placementPoints": 32,
        "eliminations": 52,
        "points": 84
      },
      {
        "rank": 13,
        "name": "Learn From Past",
        "matchesPlayed": 12,
        "wins": 1,
        "placementPoints": 29,
        "eliminations": 52,
        "points": 81
      },
      {
        "rank": 14,
        "name": "Troy Tamilans",
        "matchesPlayed": 12,
        "wins": 1,
        "placementPoints": 31,
        "eliminations": 46,
        "points": 77
      },
      {
        "rank": 15,
        "name": "DCxSCR Esports",
        "matchesPlayed": 12,
        "wins": 0,
        "placementPoints": 27,
        "eliminations": 50,
        "points": 77
      },
      {
        "rank": 16,
        "name": "Team H4K",
        "matchesPlayed": 12,
        "wins": 0,
        "placementPoints": 17,
        "eliminations": 57,
        "points": 74
      },
      {
        "rank": 17,
        "name": "Santa Esports",
        "matchesPlayed": 12,
        "wins": 0,
        "placementPoints": 20,
        "eliminations": 52,
        "points": 72
      },
      {
        "rank": 18,
        "name": "Team RedXRoss",
        "matchesPlayed": 12,
        "wins": 1,
        "placementPoints": 24,
        "eliminations": 47,
        "points": 71
      },
      {
        "rank": 19,
        "name": "Ares Esport",
        "matchesPlayed": 12,
        "wins": 0,
        "placementPoints": 26,
        "eliminations": 45,
        "points": 71
      },
      {
        "rank": 20,
        "name": "Quantum Sparks",
        "matchesPlayed": 12,
        "wins": 0,
        "placementPoints": 22,
        "eliminations": 46,
        "points": 68
      },
      {
        "rank": 21,
        "name": "Aura x Esports",
        "matchesPlayed": 12,
        "wins": 0,
        "placementPoints": 24,
        "eliminations": 41,
        "points": 65
      },
      {
        "rank": 22,
        "name": "T7xOrion",
        "matchesPlayed": 12,
        "wins": 1,
        "placementPoints": 14,
        "eliminations": 42,
        "points": 56
      },
      {
        "rank": 23,
        "name": "NoNx Esports",
        "matchesPlayed": 12,
        "wins": 0,
        "placementPoints": 17,
        "eliminations": 37,
        "points": 54
      },
      {
        "rank": 24,
        "name": "Godsent Esports",
        "matchesPlayed": 12,
        "wins": 0,
        "placementPoints": 12,
        "eliminations": 38,
        "points": 50
      },
      {
        "rank": 25,
        "name": "HADX Esports",
        "matchesPlayed": 12,
        "wins": 0,
        "placementPoints": 13,
        "eliminations": 31,
        "points": 44
      },
      {
        "rank": 26,
        "name": "Thundergods",
        "matchesPlayed": 12,
        "wins": 0,
        "placementPoints": 6,
        "eliminations": 37,
        "points": 43
      },
      {
        "rank": 27,
        "name": "Naqsh Esports",
        "matchesPlayed": 12,
        "wins": 1,
        "placementPoints": 18,
        "eliminations": 23,
        "points": 41
      },
      {
        "rank": 28,
        "name": "Jaguar Esports",
        "matchesPlayed": 12,
        "wins": 1,
        "placementPoints": 13,
        "eliminations": 26,
        "points": 39
      },
      {
        "rank": 29,
        "name": "Team Doxy",
        "matchesPlayed": 12,
        "wins": 0,
        "placementPoints": 6,
        "eliminations": 30,
        "points": 36
      },
      {
        "rank": 30,
        "name": "Riot Nationz",
        "matchesPlayed": 12,
        "wins": 0,
        "placementPoints": 1,
        "eliminations": 33,
        "points": 34
      },
      {
        "rank": 31,
        "name": "Phoenix",
        "matchesPlayed": 12,
        "wins": 0,
        "placementPoints": 4,
        "eliminations": 27,
        "points": 31
      },
      {
        "rank": 32,
        "name": "Likitha Esports",
        "matchesPlayed": 12,
        "wins": 0,
        "placementPoints": 5,
        "eliminations": 15,
        "points": 20
      }
    ]
  },
  {
    "stage": "Semi Finals",
    "standings": [
      {
        "rank": 1,
        "name": "Team AX",
        "matchesPlayed": 6,
        "wins": 1,
        "placementPoints": 16,
        "eliminations": 43,
        "points": 59
      },
      {
        "rank": 2,
        "name": "Meta Ninza",
        "matchesPlayed": 6,
        "wins": 2,
        "placementPoints": 29,
        "eliminations": 26,
        "points": 55
      },
      {
        "rank": 3,
        "name": "Autobotz Esports",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 17,
        "eliminations": 30,
        "points": 47
      },
      {
        "rank": 4,
        "name": "Reckoning Esports",
        "matchesPlayed": 3,
        "wins": 1,
        "placementPoints": 15,
        "eliminations": 28,
        "points": 43
      },
      {
        "rank": 5,
        "name": "Genesis Esports",
        "matchesPlayed": 3,
        "wins": 1,
        "placementPoints": 10,
        "eliminations": 27,
        "points": 37
      },
      {
        "rank": 6,
        "name": "Rising Esports",
        "matchesPlayed": 6,
        "wins": 1,
        "placementPoints": 11,
        "eliminations": 25,
        "points": 36
      },
      {
        "rank": 7,
        "name": "Team Tamilas",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 11,
        "eliminations": 23,
        "points": 34
      },
      {
        "rank": 8,
        "name": "4TR Official",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 7,
        "eliminations": 21,
        "points": 28
      },
      {
        "rank": 9,
        "name": "Revenant XSpark",
        "matchesPlayed": 3,
        "wins": 0,
        "placementPoints": 6,
        "eliminations": 22,
        "points": 28
      },
      {
        "rank": 10,
        "name": "MYSTERIOUS 4",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 9,
        "eliminations": 18,
        "points": 27
      },
      {
        "rank": 11,
        "name": "Gods Reign",
        "matchesPlayed": 3,
        "wins": 0,
        "placementPoints": 6,
        "eliminations": 19,
        "points": 25
      },
      {
        "rank": 12,
        "name": "Zero Ark",
        "matchesPlayed": 3,
        "wins": 0,
        "placementPoints": 5,
        "eliminations": 14,
        "points": 19
      },
      {
        "rank": 13,
        "name": "WindGod Esports",
        "matchesPlayed": 3,
        "wins": 0,
        "placementPoints": 4,
        "eliminations": 15,
        "points": 19
      },
      {
        "rank": 14,
        "name": "Rapid Chaos",
        "matchesPlayed": 3,
        "wins": 0,
        "placementPoints": 6,
        "eliminations": 12,
        "points": 18
      },
      {
        "rank": 15,
        "name": "Wyld Fangs",
        "matchesPlayed": 3,
        "wins": 0,
        "placementPoints": 7,
        "eliminations": 9,
        "points": 16
      },
      {
        "rank": 16,
        "name": "Lastade Esports",
        "matchesPlayed": 3,
        "wins": 0,
        "placementPoints": 7,
        "eliminations": 8,
        "points": 15
      },
      {
        "rank": 17,
        "name": "Nebula Esports",
        "matchesPlayed": 3,
        "wins": 0,
        "placementPoints": 7,
        "eliminations": 8,
        "points": 15
      },
      {
        "rank": 18,
        "name": "Higgboson Esports",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 6,
        "eliminations": 9,
        "points": 15
      },
      {
        "rank": 19,
        "name": "True Rippers",
        "matchesPlayed": 3,
        "wins": 0,
        "placementPoints": 2,
        "eliminations": 13,
        "points": 15
      },
      {
        "rank": 20,
        "name": "Team Apex Gaming",
        "matchesPlayed": 3,
        "wins": 0,
        "placementPoints": 6,
        "eliminations": 7,
        "points": 13
      },
      {
        "rank": 21,
        "name": "Team Versatile",
        "matchesPlayed": 3,
        "wins": 0,
        "placementPoints": 3,
        "eliminations": 10,
        "points": 13
      },
      {
        "rank": 22,
        "name": "Welt Esports",
        "matchesPlayed": 3,
        "wins": 0,
        "placementPoints": 1,
        "eliminations": 7,
        "points": 8
      },
      {
        "rank": 23,
        "name": "Myth Official",
        "matchesPlayed": 3,
        "wins": 0,
        "placementPoints": 0,
        "eliminations": 5,
        "points": 5
      },
      {
        "rank": 24,
        "name": "White Walkers",
        "matchesPlayed": 3,
        "wins": 0,
        "placementPoints": 1,
        "eliminations": 3,
        "points": 4
      }
    ]
  },
  {
    "stage": "Last Chance",
    "standings": [
      {
        "rank": 1,
        "name": "Team Apex Gaming",
        "matchesPlayed": 6,
        "wins": 2,
        "placementPoints": 25,
        "eliminations": 36,
        "points": 61
      },
      {
        "rank": 2,
        "name": "Rapid Chaos",
        "matchesPlayed": 6,
        "wins": 1,
        "placementPoints": 16,
        "eliminations": 38,
        "points": 54
      },
      {
        "rank": 3,
        "name": "Autobotz Esports",
        "matchesPlayed": 6,
        "wins": 1,
        "placementPoints": 19,
        "eliminations": 33,
        "points": 52
      },
      {
        "rank": 4,
        "name": "Zero Ark",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 14,
        "eliminations": 32,
        "points": 46
      },
      {
        "rank": 5,
        "name": "Meta Ninza",
        "matchesPlayed": 6,
        "wins": 1,
        "placementPoints": 12,
        "eliminations": 31,
        "points": 43
      },
      {
        "rank": 6,
        "name": "4TR Official",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 9,
        "eliminations": 32,
        "points": 41
      },
      {
        "rank": 7,
        "name": "Wyld Fangs",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 16,
        "eliminations": 24,
        "points": 40
      },
      {
        "rank": 8,
        "name": "Lastade Esports",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 15,
        "eliminations": 23,
        "points": 38
      },
      {
        "rank": 9,
        "name": "True Rippers",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 11,
        "eliminations": 24,
        "points": 35
      },
      {
        "rank": 10,
        "name": "WindGod Esports",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 10,
        "eliminations": 25,
        "points": 35
      },
      {
        "rank": 11,
        "name": "Team Tamilas",
        "matchesPlayed": 6,
        "wins": 1,
        "placementPoints": 14,
        "eliminations": 20,
        "points": 34
      },
      {
        "rank": 12,
        "name": "MYSTERIOUS 4",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 8,
        "eliminations": 25,
        "points": 33
      },
      {
        "rank": 13,
        "name": "Higgboson Esports",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 11,
        "eliminations": 16,
        "points": 27
      },
      {
        "rank": 14,
        "name": "Welt Esports",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 5,
        "eliminations": 19,
        "points": 24
      },
      {
        "rank": 15,
        "name": "Rising Esports",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 1,
        "eliminations": 19,
        "points": 20
      },
      {
        "rank": 16,
        "name": "Team AX",
        "matchesPlayed": 6,
        "wins": 0,
        "placementPoints": 6,
        "eliminations": 9,
        "points": 15
      }
    ]
  },
  {
    "stage": "Grand Finals",
    "standings": [
      {
        "rank": 1,
        "name": "GodLike Esports",
        "matchesPlayed": 18,
        "wins": 2,
        "placementPoints": 58,
        "eliminations": 104,
        "points": 162
      },
      {
        "rank": 2,
        "name": "Divine Gaming",
        "matchesPlayed": 18,
        "wins": 2,
        "placementPoints": 56,
        "eliminations": 96,
        "points": 152
      },
      {
        "rank": 3,
        "name": "Victores Sumus",
        "matchesPlayed": 18,
        "wins": 2,
        "placementPoints": 54,
        "eliminations": 79,
        "points": 133
      },
      {
        "rank": 4,
        "name": "Gods Reign",
        "matchesPlayed": 18,
        "wins": 1,
        "placementPoints": 35,
        "eliminations": 93,
        "points": 128
      },
      {
        "rank": 5,
        "name": "Team Apex Gaming",
        "matchesPlayed": 18,
        "wins": 2,
        "placementPoints": 28,
        "eliminations": 95,
        "points": 123
      },
      {
        "rank": 6,
        "name": "Orangutan",
        "matchesPlayed": 18,
        "wins": 1,
        "placementPoints": 41,
        "eliminations": 78,
        "points": 119
      },
      {
        "rank": 7,
        "name": "Team Tamilas",
        "matchesPlayed": 18,
        "wins": 1,
        "placementPoints": 38,
        "eliminations": 78,
        "points": 116
      },
      {
        "rank": 8,
        "name": "Vasista Esports",
        "matchesPlayed": 18,
        "wins": 2,
        "placementPoints": 37,
        "eliminations": 76,
        "points": 113
      },
      {
        "rank": 9,
        "name": "Reckoning Esports",
        "matchesPlayed": 18,
        "wins": 2,
        "placementPoints": 43,
        "eliminations": 68,
        "points": 111
      },
      {
        "rank": 10,
        "name": "Nebula Esports",
        "matchesPlayed": 18,
        "wins": 1,
        "placementPoints": 34,
        "eliminations": 73,
        "points": 107
      },
      {
        "rank": 11,
        "name": "Team 8Bit",
        "matchesPlayed": 18,
        "wins": 0,
        "placementPoints": 30,
        "eliminations": 73,
        "points": 103
      },
      {
        "rank": 12,
        "name": "Genesis Esports",
        "matchesPlayed": 18,
        "wins": 0,
        "placementPoints": 29,
        "eliminations": 70,
        "points": 99
      },
      {
        "rank": 13,
        "name": "Team SouL",
        "matchesPlayed": 18,
        "wins": 1,
        "placementPoints": 30,
        "eliminations": 66,
        "points": 96
      },
      {
        "rank": 14,
        "name": "7Gods Esports",
        "matchesPlayed": 18,
        "wins": 1,
        "placementPoints": 31,
        "eliminations": 64,
        "points": 95
      },
      {
        "rank": 15,
        "name": "Revenant XSpark",
        "matchesPlayed": 18,
        "wins": 0,
        "placementPoints": 19,
        "eliminations": 67,
        "points": 86
      },
      {
        "rank": 16,
        "name": "Myth Official",
        "matchesPlayed": 18,
        "wins": 0,
        "placementPoints": 13,
        "eliminations": 50,
        "points": 63
      }
    ]
  }
];

tournamentStageStandings["cegc-2026"] = [
  {
    "stage": "Group Stage 1",
    "standings": [
      {
        "rank": 1,
        "name": "Team Outrage",
        "matchesPlayed": 32,
        "wins": 5,
        "placementPoints": 105,
        "eliminations": 173,
        "points": 278
      },
      {
        "rank": 2,
        "name": "Team Tamilas",
        "matchesPlayed": 32,
        "wins": 4,
        "placementPoints": 105,
        "eliminations": 170,
        "points": 275
      },
      {
        "rank": 3,
        "name": "Unsigned Esports",
        "matchesPlayed": 32,
        "wins": 3,
        "placementPoints": 86,
        "eliminations": 168,
        "points": 254
      },
      {
        "rank": 4,
        "name": "GodLike Esports",
        "matchesPlayed": 32,
        "wins": 6,
        "placementPoints": 102,
        "eliminations": 137,
        "points": 239
      },
      {
        "rank": 5,
        "name": "Epigrotive Gaming",
        "matchesPlayed": 32,
        "wins": 2,
        "placementPoints": 91,
        "eliminations": 138,
        "points": 229
      },
      {
        "rank": 6,
        "name": "Raven Esports",
        "matchesPlayed": 32,
        "wins": 3,
        "placementPoints": 94,
        "eliminations": 129,
        "points": 223
      },
      {
        "rank": 7,
        "name": "Rapid Chaos Esports",
        "matchesPlayed": 32,
        "wins": 3,
        "placementPoints": 84,
        "eliminations": 138,
        "points": 222
      },
      {
        "rank": 8,
        "name": "Mysterious4 Esports",
        "matchesPlayed": 32,
        "wins": 2,
        "placementPoints": 60,
        "eliminations": 151,
        "points": 211
      },
      {
        "rank": 9,
        "name": "Blue Army",
        "matchesPlayed": 32,
        "wins": 4,
        "placementPoints": 93,
        "eliminations": 117,
        "points": 210
      },
      {
        "rank": 10,
        "name": "Revenant XSpark",
        "matchesPlayed": 32,
        "wins": 3,
        "placementPoints": 73,
        "eliminations": 136,
        "points": 209
      },
      {
        "rank": 11,
        "name": "Thunder Hawks",
        "matchesPlayed": 32,
        "wins": 2,
        "placementPoints": 74,
        "eliminations": 129,
        "points": 203
      },
      {
        "rank": 12,
        "name": "Genesis Esports",
        "matchesPlayed": 32,
        "wins": 3,
        "placementPoints": 59,
        "eliminations": 141,
        "points": 200
      },
      {
        "rank": 13,
        "name": "4TR Official",
        "matchesPlayed": 32,
        "wins": 1,
        "placementPoints": 70,
        "eliminations": 126,
        "points": 196
      },
      {
        "rank": 14,
        "name": "Myth Official",
        "matchesPlayed": 32,
        "wins": 2,
        "placementPoints": 64,
        "eliminations": 130,
        "points": 194
      },
      {
        "rank": 15,
        "name": "Team Apex Gaming",
        "matchesPlayed": 32,
        "wins": 2,
        "placementPoints": 61,
        "eliminations": 133,
        "points": 194
      },
      {
        "rank": 16,
        "name": "RSPT Official",
        "matchesPlayed": 32,
        "wins": 4,
        "placementPoints": 86,
        "eliminations": 106,
        "points": 192
      },
      {
        "rank": 17,
        "name": "Nebula Esports",
        "matchesPlayed": 32,
        "wins": 2,
        "placementPoints": 52,
        "eliminations": 133,
        "points": 185
      },
      {
        "rank": 18,
        "name": "Orangutan",
        "matchesPlayed": 32,
        "wins": 1,
        "placementPoints": 47,
        "eliminations": 134,
        "points": 181
      },
      {
        "rank": 19,
        "name": "VR1 Esports",
        "matchesPlayed": 32,
        "wins": 2,
        "placementPoints": 57,
        "eliminations": 120,
        "points": 177
      },
      {
        "rank": 20,
        "name": "K9 Esports",
        "matchesPlayed": 32,
        "wins": 1,
        "placementPoints": 56,
        "eliminations": 121,
        "points": 177
      },
      {
        "rank": 21,
        "name": "Gladiators Esports",
        "matchesPlayed": 32,
        "wins": 2,
        "placementPoints": 59,
        "eliminations": 113,
        "points": 172
      },
      {
        "rank": 22,
        "name": "Vasista Esports",
        "matchesPlayed": 32,
        "wins": 0,
        "placementPoints": 57,
        "eliminations": 108,
        "points": 165
      },
      {
        "rank": 23,
        "name": "Higgboson Esports",
        "matchesPlayed": 32,
        "wins": 2,
        "placementPoints": 54,
        "eliminations": 96,
        "points": 150
      },
      {
        "rank": 24,
        "name": "Team 8Bit",
        "matchesPlayed": 32,
        "wins": 1,
        "placementPoints": 28,
        "eliminations": 117,
        "points": 145
      },
      {
        "rank": 25,
        "name": "Blitz Esports",
        "matchesPlayed": 32,
        "wins": 0,
        "placementPoints": 44,
        "eliminations": 101,
        "points": 145
      },
      {
        "rank": 26,
        "name": "Wyld Fangs",
        "matchesPlayed": 32,
        "wins": 0,
        "placementPoints": 41,
        "eliminations": 104,
        "points": 145
      },
      {
        "rank": 27,
        "name": "Team AX",
        "matchesPlayed": 32,
        "wins": 1,
        "placementPoints": 54,
        "eliminations": 88,
        "points": 142
      },
      {
        "rank": 28,
        "name": "Meta Ninza",
        "matchesPlayed": 32,
        "wins": 1,
        "placementPoints": 48,
        "eliminations": 91,
        "points": 139
      },
      {
        "rank": 29,
        "name": "Welt Esports",
        "matchesPlayed": 32,
        "wins": 1,
        "placementPoints": 41,
        "eliminations": 93,
        "points": 134
      },
      {
        "rank": 30,
        "name": "Santa Esports",
        "matchesPlayed": 32,
        "wins": 1,
        "placementPoints": 46,
        "eliminations": 76,
        "points": 122
      },
      {
        "rank": 31,
        "name": "Lastade Esports",
        "matchesPlayed": 32,
        "wins": 0,
        "placementPoints": 35,
        "eliminations": 86,
        "points": 121
      },
      {
        "rank": 32,
        "name": "Madkings Esports",
        "matchesPlayed": 32,
        "wins": 0,
        "placementPoints": 22,
        "eliminations": 70,
        "points": 92
      }
    ]
  },
  {
    "stage": "Group Stage 2",
    "standings": [
      {
        "rank": 1,
        "name": "Gladiators Esports",
        "matchesPlayed": 12,
        "wins": 3,
        "placementPoints": 39,
        "eliminations": 83,
        "points": 122
      },
      {
        "rank": 2,
        "name": "4TR Official",
        "matchesPlayed": 12,
        "wins": 2,
        "placementPoints": 40,
        "eliminations": 75,
        "points": 115
      },
      {
        "rank": 3,
        "name": "Revenant XSpark",
        "matchesPlayed": 12,
        "wins": 0,
        "placementPoints": 33,
        "eliminations": 74,
        "points": 107
      },
      {
        "rank": 4,
        "name": "Orangutan",
        "matchesPlayed": 12,
        "wins": 1,
        "placementPoints": 42,
        "eliminations": 59,
        "points": 101
      },
      {
        "rank": 5,
        "name": "Thunder Hawks",
        "matchesPlayed": 12,
        "wins": 1,
        "placementPoints": 32,
        "eliminations": 58,
        "points": 90
      },
      {
        "rank": 6,
        "name": "Myth Official",
        "matchesPlayed": 12,
        "wins": 1,
        "placementPoints": 36,
        "eliminations": 51,
        "points": 87
      },
      {
        "rank": 7,
        "name": "Nebula Esports",
        "matchesPlayed": 12,
        "wins": 1,
        "placementPoints": 22,
        "eliminations": 61,
        "points": 83
      },
      {
        "rank": 8,
        "name": "Vasista Esports",
        "matchesPlayed": 12,
        "wins": 1,
        "placementPoints": 25,
        "eliminations": 50,
        "points": 75
      },
      {
        "rank": 9,
        "name": "Wyld Fangs",
        "matchesPlayed": 12,
        "wins": 1,
        "placementPoints": 24,
        "eliminations": 51,
        "points": 75
      },
      {
        "rank": 10,
        "name": "Lastade Esports",
        "matchesPlayed": 12,
        "wins": 2,
        "placementPoints": 25,
        "eliminations": 48,
        "points": 73
      },
      {
        "rank": 11,
        "name": "Genesis Esports",
        "matchesPlayed": 12,
        "wins": 0,
        "placementPoints": 26,
        "eliminations": 45,
        "points": 71
      },
      {
        "rank": 12,
        "name": "Madkings Esports",
        "matchesPlayed": 12,
        "wins": 1,
        "placementPoints": 25,
        "eliminations": 45,
        "points": 70
      },
      {
        "rank": 13,
        "name": "Meta Ninza",
        "matchesPlayed": 12,
        "wins": 1,
        "placementPoints": 20,
        "eliminations": 50,
        "points": 70
      },
      {
        "rank": 14,
        "name": "Team Apex Gaming",
        "matchesPlayed": 12,
        "wins": 0,
        "placementPoints": 19,
        "eliminations": 49,
        "points": 68
      },
      {
        "rank": 15,
        "name": "Santa Esports",
        "matchesPlayed": 12,
        "wins": 1,
        "placementPoints": 31,
        "eliminations": 36,
        "points": 67
      },
      {
        "rank": 16,
        "name": "Team 8Bit",
        "matchesPlayed": 12,
        "wins": 2,
        "placementPoints": 25,
        "eliminations": 40,
        "points": 65
      },
      {
        "rank": 17,
        "name": "Higgboson Esports",
        "matchesPlayed": 12,
        "wins": 0,
        "placementPoints": 22,
        "eliminations": 38,
        "points": 60
      },
      {
        "rank": 18,
        "name": "Blue Army",
        "matchesPlayed": 12,
        "wins": 0,
        "placementPoints": 15,
        "eliminations": 42,
        "points": 57
      },
      {
        "rank": 19,
        "name": "Team AX",
        "matchesPlayed": 12,
        "wins": 0,
        "placementPoints": 14,
        "eliminations": 41,
        "points": 55
      },
      {
        "rank": 20,
        "name": "Blitz Esports",
        "matchesPlayed": 12,
        "wins": 0,
        "placementPoints": 11,
        "eliminations": 44,
        "points": 55
      },
      {
        "rank": 21,
        "name": "K9 Esports",
        "matchesPlayed": 12,
        "wins": 0,
        "placementPoints": 9,
        "eliminations": 45,
        "points": 54
      },
      {
        "rank": 22,
        "name": "VR1 Esports",
        "matchesPlayed": 12,
        "wins": 0,
        "placementPoints": 17,
        "eliminations": 35,
        "points": 52
      },
      {
        "rank": 23,
        "name": "RSPT Official",
        "matchesPlayed": 12,
        "wins": 0,
        "placementPoints": 12,
        "eliminations": 40,
        "points": 52
      },
      {
        "rank": 24,
        "name": "Welt Esports",
        "matchesPlayed": 12,
        "wins": 0,
        "placementPoints": 12,
        "eliminations": 36,
        "points": 48
      }
    ]
  },
  {
    "stage": "Grand Finals 1 · The Rise",
    "standings": [
      {
        "rank": 1,
        "name": "Thunder Hawks",
        "matchesPlayed": 12,
        "wins": 3,
        "placementPoints": 44,
        "eliminations": 78,
        "points": 122
      },
      {
        "rank": 2,
        "name": "Epigrotive Gaming",
        "matchesPlayed": 12,
        "wins": 1,
        "placementPoints": 29,
        "eliminations": 64,
        "points": 93
      },
      {
        "rank": 3,
        "name": "GodLike Esports",
        "matchesPlayed": 12,
        "wins": 2,
        "placementPoints": 32,
        "eliminations": 60,
        "points": 92
      },
      {
        "rank": 4,
        "name": "Revenant XSpark",
        "matchesPlayed": 12,
        "wins": 1,
        "placementPoints": 21,
        "eliminations": 67,
        "points": 88
      },
      {
        "rank": 5,
        "name": "Gladiators Esports",
        "matchesPlayed": 12,
        "wins": 0,
        "placementPoints": 25,
        "eliminations": 62,
        "points": 87
      },
      {
        "rank": 6,
        "name": "Nebula Esports",
        "matchesPlayed": 12,
        "wins": 2,
        "placementPoints": 35,
        "eliminations": 46,
        "points": 81
      },
      {
        "rank": 7,
        "name": "Unsigned Esports",
        "matchesPlayed": 12,
        "wins": 1,
        "placementPoints": 26,
        "eliminations": 48,
        "points": 74
      },
      {
        "rank": 8,
        "name": "4TR Official",
        "matchesPlayed": 12,
        "wins": 1,
        "placementPoints": 30,
        "eliminations": 42,
        "points": 72
      },
      {
        "rank": 9,
        "name": "Vasista Esports",
        "matchesPlayed": 12,
        "wins": 0,
        "placementPoints": 29,
        "eliminations": 42,
        "points": 71
      },
      {
        "rank": 10,
        "name": "Myth Official",
        "matchesPlayed": 12,
        "wins": 0,
        "placementPoints": 24,
        "eliminations": 47,
        "points": 71
      },
      {
        "rank": 11,
        "name": "Team Outrage",
        "matchesPlayed": 12,
        "wins": 0,
        "placementPoints": 13,
        "eliminations": 57,
        "points": 70
      },
      {
        "rank": 12,
        "name": "Team Tamilas",
        "matchesPlayed": 12,
        "wins": 0,
        "placementPoints": 25,
        "eliminations": 36,
        "points": 61
      },
      {
        "rank": 13,
        "name": "K9 Esports",
        "matchesPlayed": 12,
        "wins": 0,
        "placementPoints": 18,
        "eliminations": 42,
        "points": 60
      },
      {
        "rank": 14,
        "name": "Wyld Fangs",
        "matchesPlayed": 12,
        "wins": 0,
        "placementPoints": 15,
        "eliminations": 45,
        "points": 60
      },
      {
        "rank": 15,
        "name": "Rapid Chaos Esports",
        "matchesPlayed": 12,
        "wins": 1,
        "placementPoints": 12,
        "eliminations": 32,
        "points": 44
      },
      {
        "rank": 16,
        "name": "Mysterious4 Esports",
        "matchesPlayed": 12,
        "wins": 0,
        "placementPoints": 6,
        "eliminations": 31,
        "points": 37
      }
    ]
  },
  {
    "stage": "Grand Finals 2 · The Smashdown",
    "standings": [
      {
        "rank": 1,
        "name": "GodLike Esports",
        "matchesPlayed": 18,
        "wins": 4,
        "placementPoints": 71,
        "eliminations": 94,
        "points": 170
      },
      {
        "rank": 2,
        "name": "Team Outrage",
        "matchesPlayed": 18,
        "wins": 2,
        "placementPoints": 57,
        "eliminations": 108,
        "points": 165
      },
      {
        "rank": 3,
        "name": "Nebula Esports",
        "matchesPlayed": 18,
        "wins": 2,
        "placementPoints": 42,
        "eliminations": 98,
        "points": 141
      },
      {
        "rank": 4,
        "name": "Mysterious4 Esports",
        "matchesPlayed": 18,
        "wins": 1,
        "placementPoints": 48,
        "eliminations": 93,
        "points": 141
      },
      {
        "rank": 5,
        "name": "Revenant XSpark",
        "matchesPlayed": 18,
        "wins": 1,
        "placementPoints": 25,
        "eliminations": 104,
        "points": 132
      },
      {
        "rank": 6,
        "name": "Team Tamilas",
        "matchesPlayed": 18,
        "wins": 1,
        "placementPoints": 40,
        "eliminations": 75,
        "points": 115
      },
      {
        "rank": 7,
        "name": "4TR Official",
        "matchesPlayed": 18,
        "wins": 2,
        "placementPoints": 41,
        "eliminations": 70,
        "points": 111
      },
      {
        "rank": 8,
        "name": "Wyld Fangs",
        "matchesPlayed": 18,
        "wins": 2,
        "placementPoints": 45,
        "eliminations": 62,
        "points": 107
      },
      {
        "rank": 9,
        "name": "Unsigned Esports",
        "matchesPlayed": 18,
        "wins": 1,
        "placementPoints": 34,
        "eliminations": 72,
        "points": 106
      },
      {
        "rank": 10,
        "name": "Vasista Esports",
        "matchesPlayed": 18,
        "wins": 0,
        "placementPoints": 29,
        "eliminations": 75,
        "points": 104
      },
      {
        "rank": 11,
        "name": "Myth Official",
        "matchesPlayed": 18,
        "wins": 1,
        "placementPoints": 26,
        "eliminations": 73,
        "points": 99
      },
      {
        "rank": 12,
        "name": "Gladiators Esports",
        "matchesPlayed": 18,
        "wins": 1,
        "placementPoints": 33,
        "eliminations": 57,
        "points": 92
      },
      {
        "rank": 13,
        "name": "Epigrotive Gaming",
        "matchesPlayed": 18,
        "wins": 0,
        "placementPoints": 28,
        "eliminations": 54,
        "points": 89
      },
      {
        "rank": 14,
        "name": "K9 Esports",
        "matchesPlayed": 18,
        "wins": 0,
        "placementPoints": 23,
        "eliminations": 59,
        "points": 82
      },
      {
        "rank": 15,
        "name": "Thunder Hawks",
        "matchesPlayed": 18,
        "wins": 0,
        "placementPoints": 16,
        "eliminations": 54,
        "points": 80
      },
      {
        "rank": 16,
        "name": "Rapid Chaos Esports",
        "matchesPlayed": 18,
        "wins": 0,
        "placementPoints": 18,
        "eliminations": 56,
        "points": 74
      }
    ]
  }
];
tournamentStandings["cegc-2025"] = [
  {
    "rank": 1,
    "name": "Team SouL",
    "matchesPlayed": 16,
    "wins": 4,
    "placementPoints": 55,
    "eliminations": 107,
    "points": 162
  },
  {
    "rank": 2,
    "name": "True Rippers",
    "matchesPlayed": 16,
    "wins": 2,
    "placementPoints": 48,
    "eliminations": 88,
    "points": 136
  },
  {
    "rank": 3,
    "name": "Gods Reign",
    "matchesPlayed": 16,
    "wins": 0,
    "placementPoints": 39,
    "eliminations": 94,
    "points": 134
  },
  {
    "rank": 4,
    "name": "Victores Sumus",
    "matchesPlayed": 16,
    "wins": 1,
    "placementPoints": 42,
    "eliminations": 68,
    "points": 117
  },
  {
    "rank": 5,
    "name": "Revenant XSpark",
    "matchesPlayed": 16,
    "wins": 0,
    "placementPoints": 38,
    "eliminations": 70,
    "points": 108
  },
  {
    "rank": 6,
    "name": "Welt Esports",
    "matchesPlayed": 16,
    "wins": 2,
    "placementPoints": 38,
    "eliminations": 59,
    "points": 97
  },
  {
    "rank": 7,
    "name": "NoNx Esports",
    "matchesPlayed": 16,
    "wins": 0,
    "placementPoints": 37,
    "eliminations": 58,
    "points": 97
  },
  {
    "rank": 8,
    "name": "FS Esports",
    "matchesPlayed": 16,
    "wins": 2,
    "placementPoints": 41,
    "eliminations": 55,
    "points": 96
  },
  {
    "rank": 9,
    "name": "Team 8Bit",
    "matchesPlayed": 16,
    "wins": 1,
    "placementPoints": 34,
    "eliminations": 55,
    "points": 94
  },
  {
    "rank": 10,
    "name": "Vasista Esports",
    "matchesPlayed": 16,
    "wins": 2,
    "placementPoints": 32,
    "eliminations": 62,
    "points": 94
  },
  {
    "rank": 11,
    "name": "Team Versatile",
    "matchesPlayed": 16,
    "wins": 2,
    "placementPoints": 34,
    "eliminations": 59,
    "points": 93
  },
  {
    "rank": 12,
    "name": "Autobotz Esports",
    "matchesPlayed": 16,
    "wins": 0,
    "placementPoints": 12,
    "eliminations": 67,
    "points": 86
  },
  {
    "rank": 13,
    "name": "K9 Esports",
    "matchesPlayed": 16,
    "wins": 0,
    "placementPoints": 21,
    "eliminations": 57,
    "points": 78
  },
  {
    "rank": 14,
    "name": "Blitz Esports",
    "matchesPlayed": 16,
    "wins": 0,
    "placementPoints": 15,
    "eliminations": 57,
    "points": 72
  },
  {
    "rank": 15,
    "name": "Cincinnati Kids",
    "matchesPlayed": 16,
    "wins": 0,
    "placementPoints": 16,
    "eliminations": 44,
    "points": 60
  },
  {
    "rank": 16,
    "name": "Team Tamilas",
    "matchesPlayed": 16,
    "wins": 0,
    "placementPoints": 10,
    "eliminations": 29,
    "points": 39
  }
];
tournamentAwards["cegc-2025"] = [
  {
    "award": "Finals MVP",
    "player": "Hydro",
    "team": "True Rippers"
  },
  {
    "award": "Best IGL",
    "player": "NakuL",
    "team": "Team SouL"
  }
];
tournamentStandings["bgis-2024"] = [
  {
    "rank": 1,
    "name": "Team XSpark",
    "matchesPlayed": 18,
    "wins": 1,
    "placementPoints": 42,
    "eliminations": 100,
    "points": 142
  },
  {
    "rank": 2,
    "name": "Global Esports",
    "matchesPlayed": 18,
    "wins": 2,
    "placementPoints": 41,
    "eliminations": 93,
    "points": 134
  },
  {
    "rank": 3,
    "name": "Reckoning Esports",
    "matchesPlayed": 18,
    "wins": 2,
    "placementPoints": 61,
    "eliminations": 71,
    "points": 132
  },
  {
    "rank": 4,
    "name": "Team SouL",
    "matchesPlayed": 18,
    "wins": 2,
    "placementPoints": 34,
    "eliminations": 82,
    "points": 116
  },
  {
    "rank": 5,
    "name": "Venom Gaming",
    "matchesPlayed": 18,
    "wins": 1,
    "placementPoints": 40,
    "eliminations": 76,
    "points": 116
  },
  {
    "rank": 6,
    "name": "Team Limra",
    "matchesPlayed": 18,
    "wins": 1,
    "placementPoints": 37,
    "eliminations": 78,
    "points": 115
  },
  {
    "rank": 7,
    "name": "8Bit",
    "matchesPlayed": 18,
    "wins": 2,
    "placementPoints": 42,
    "eliminations": 65,
    "points": 107
  },
  {
    "rank": 8,
    "name": "Team Tamilas",
    "matchesPlayed": 18,
    "wins": 2,
    "placementPoints": 53,
    "eliminations": 53,
    "points": 106
  },
  {
    "rank": 9,
    "name": "Raven Esports",
    "matchesPlayed": 18,
    "wins": 1,
    "placementPoints": 37,
    "eliminations": 63,
    "points": 100
  },
  {
    "rank": 10,
    "name": "FS Esports",
    "matchesPlayed": 18,
    "wins": 1,
    "placementPoints": 42,
    "eliminations": 57,
    "points": 99
  },
  {
    "rank": 11,
    "name": "Team iNSANE",
    "matchesPlayed": 18,
    "wins": 0,
    "placementPoints": 38,
    "eliminations": 58,
    "points": 96
  },
  {
    "rank": 12,
    "name": "Team Aaru",
    "matchesPlayed": 18,
    "wins": 0,
    "placementPoints": 31,
    "eliminations": 62,
    "points": 93
  },
  {
    "rank": 13,
    "name": "Vasista Esports",
    "matchesPlayed": 18,
    "wins": 2,
    "placementPoints": 45,
    "eliminations": 44,
    "points": 89
  },
  {
    "rank": 14,
    "name": "MOGO Esports",
    "matchesPlayed": 18,
    "wins": 0,
    "placementPoints": 19,
    "eliminations": 60,
    "points": 79
  },
  {
    "rank": 15,
    "name": "Carnival Gaming",
    "matchesPlayed": 18,
    "wins": 0,
    "placementPoints": 21,
    "eliminations": 44,
    "points": 65
  },
  {
    "rank": 16,
    "name": "Inferno Squad",
    "matchesPlayed": 18,
    "wins": 0,
    "placementPoints": 2,
    "eliminations": 23,
    "points": 25
  }
];
tournamentStandings["bmps-2024"] = [
  {
    "rank": 1,
    "name": "Team XSpark",
    "matchesPlayed": 18,
    "wins": 4,
    "placementPoints": 56,
    "eliminations": 102,
    "points": 158
  },
  {
    "rank": 2,
    "name": "Numen Esports",
    "matchesPlayed": 18,
    "wins": 2,
    "placementPoints": 60,
    "eliminations": 85,
    "points": 145
  },
  {
    "rank": 3,
    "name": "GodLike Esports",
    "matchesPlayed": 18,
    "wins": 3,
    "placementPoints": 51,
    "eliminations": 93,
    "points": 144
  },
  {
    "rank": 4,
    "name": "TWOB",
    "matchesPlayed": 18,
    "wins": 0,
    "placementPoints": 42,
    "eliminations": 79,
    "points": 121
  },
  {
    "rank": 5,
    "name": "Reckoning Esports",
    "matchesPlayed": 18,
    "wins": 2,
    "placementPoints": 29,
    "eliminations": 82,
    "points": 111
  },
  {
    "rank": 6,
    "name": "Orangutan",
    "matchesPlayed": 18,
    "wins": 1,
    "placementPoints": 34,
    "eliminations": 77,
    "points": 111
  },
  {
    "rank": 7,
    "name": "Team Limra",
    "matchesPlayed": 18,
    "wins": 0,
    "placementPoints": 48,
    "eliminations": 63,
    "points": 111
  },
  {
    "rank": 8,
    "name": "Team Versatile",
    "matchesPlayed": 18,
    "wins": 1,
    "placementPoints": 38,
    "eliminations": 67,
    "points": 105
  },
  {
    "rank": 9,
    "name": "Phoenix Esports",
    "matchesPlayed": 18,
    "wins": 0,
    "placementPoints": 40,
    "eliminations": 62,
    "points": 102
  },
  {
    "rank": 10,
    "name": "Team Bliss",
    "matchesPlayed": 18,
    "wins": 1,
    "placementPoints": 36,
    "eliminations": 59,
    "points": 95
  },
  {
    "rank": 11,
    "name": "Inferno Squad",
    "matchesPlayed": 18,
    "wins": 2,
    "placementPoints": 36,
    "eliminations": 51,
    "points": 87
  },
  {
    "rank": 12,
    "name": "Hyderabad Hydras",
    "matchesPlayed": 18,
    "wins": 1,
    "placementPoints": 33,
    "eliminations": 48,
    "points": 81
  },
  {
    "rank": 13,
    "name": "Silly Esports",
    "matchesPlayed": 18,
    "wins": 0,
    "placementPoints": 27,
    "eliminations": 50,
    "points": 77
  },
  {
    "rank": 14,
    "name": "Medal Esports",
    "matchesPlayed": 18,
    "wins": 1,
    "placementPoints": 21,
    "eliminations": 43,
    "points": 64
  },
  {
    "rank": 15,
    "name": "Team 8Bit",
    "matchesPlayed": 18,
    "wins": 0,
    "placementPoints": 19,
    "eliminations": 45,
    "points": 64
  },
  {
    "rank": 16,
    "name": "Ignite Gaming",
    "matchesPlayed": 18,
    "wins": 0,
    "placementPoints": 6,
    "eliminations": 26,
    "points": 32
  }
];
tournamentStandings["pmgc-2024"] = [
  {
    "rank": 1,
    "name": "Dplus KIA",
    "matchesPlayed": 18,
    "wins": 3,
    "placementPoints": 59,
    "eliminations": 94,
    "points": 153
  },
  {
    "rank": 2,
    "name": "Regnum Carya Bra Esports",
    "matchesPlayed": 18,
    "wins": 3,
    "placementPoints": 50,
    "eliminations": 102,
    "points": 152
  },
  {
    "rank": 3,
    "name": "Nigma Galaxy",
    "matchesPlayed": 18,
    "wins": 2,
    "placementPoints": 58,
    "eliminations": 79,
    "points": 137
  },
  {
    "rank": 4,
    "name": "Influence Rage",
    "matchesPlayed": 18,
    "wins": 2,
    "placementPoints": 56,
    "eliminations": 61,
    "points": 117
  },
  {
    "rank": 5,
    "name": "VOIN Donkey ID",
    "matchesPlayed": 18,
    "wins": 0,
    "placementPoints": 42,
    "eliminations": 70,
    "points": 112
  },
  {
    "rank": 6,
    "name": "DRX",
    "matchesPlayed": 18,
    "wins": 2,
    "placementPoints": 47,
    "eliminations": 62,
    "points": 109
  },
  {
    "rank": 7,
    "name": "4Merical Vibes",
    "matchesPlayed": 18,
    "wins": 1,
    "placementPoints": 33,
    "eliminations": 71,
    "points": 104
  },
  {
    "rank": 8,
    "name": "Team Spirit",
    "matchesPlayed": 18,
    "wins": 2,
    "placementPoints": 45,
    "eliminations": 56,
    "points": 101
  },
  {
    "rank": 9,
    "name": "Insilio",
    "matchesPlayed": 18,
    "wins": 0,
    "placementPoints": 58,
    "eliminations": 42,
    "points": 100
  },
  {
    "rank": 10,
    "name": "TJB Esports",
    "matchesPlayed": 18,
    "wins": 1,
    "placementPoints": 17,
    "eliminations": 81,
    "points": 98
  },
  {
    "rank": 11,
    "name": "Alpha7 Esports",
    "matchesPlayed": 18,
    "wins": 1,
    "placementPoints": 35,
    "eliminations": 60,
    "points": 95
  },
  {
    "rank": 12,
    "name": "The Vicious",
    "matchesPlayed": 18,
    "wins": 1,
    "placementPoints": 36,
    "eliminations": 57,
    "points": 93
  },
  {
    "rank": 13,
    "name": "ThunderTalk Gaming",
    "matchesPlayed": 18,
    "wins": 0,
    "placementPoints": 20,
    "eliminations": 61,
    "points": 81
  },
  {
    "rank": 14,
    "name": "Falcons Force",
    "matchesPlayed": 18,
    "wins": 1,
    "placementPoints": 30,
    "eliminations": 41,
    "points": 71
  },
  {
    "rank": 15,
    "name": "Natus Vincere",
    "matchesPlayed": 18,
    "wins": 0,
    "placementPoints": 20,
    "eliminations": 49,
    "points": 69
  },
  {
    "rank": 16,
    "name": "Guild Esports",
    "matchesPlayed": 18,
    "wins": 0,
    "placementPoints": 15,
    "eliminations": 29,
    "points": 44
  }
];
tournamentStageStandings["pmgc-2024"] = [
  {
    "stage": "Group Stage · Group Yellow",
    "standings": [
      {
        "rank": 1,
        "name": "Team Spirit",
        "matchesPlayed": 24,
        "wins": 3,
        "placementPoints": 96,
        "eliminations": 129,
        "points": 225
      },
      {
        "rank": 2,
        "name": "DRX",
        "matchesPlayed": 24,
        "wins": 4,
        "placementPoints": 71,
        "eliminations": 119,
        "points": 190
      },
      {
        "rank": 3,
        "name": "Alpha7 Esports",
        "matchesPlayed": 24,
        "wins": 4,
        "placementPoints": 75,
        "eliminations": 115,
        "points": 190
      },
      {
        "rank": 4,
        "name": "Major Pride",
        "matchesPlayed": 24,
        "wins": 2,
        "placementPoints": 91,
        "eliminations": 93,
        "points": 184
      },
      {
        "rank": 5,
        "name": "Miraen Sejong",
        "matchesPlayed": 24,
        "wins": 2,
        "placementPoints": 73,
        "eliminations": 94,
        "points": 167
      },
      {
        "rank": 6,
        "name": "D'Xavier",
        "matchesPlayed": 24,
        "wins": 3,
        "placementPoints": 65,
        "eliminations": 100,
        "points": 165
      },
      {
        "rank": 7,
        "name": "Vampire Esports",
        "matchesPlayed": 24,
        "wins": 4,
        "placementPoints": 54,
        "eliminations": 108,
        "points": 162
      },
      {
        "rank": 8,
        "name": "Zeus Esports",
        "matchesPlayed": 24,
        "wins": 1,
        "placementPoints": 43,
        "eliminations": 91,
        "points": 134
      },
      {
        "rank": 9,
        "name": "iNCO Gaming",
        "matchesPlayed": 24,
        "wins": 0,
        "placementPoints": 38,
        "eliminations": 79,
        "points": 117
      },
      {
        "rank": 10,
        "name": "Bigetron Knights",
        "matchesPlayed": 24,
        "wins": 1,
        "placementPoints": 43,
        "eliminations": 73,
        "points": 116
      },
      {
        "rank": 11,
        "name": "Loops Esports",
        "matchesPlayed": 24,
        "wins": 1,
        "placementPoints": 34,
        "eliminations": 80,
        "points": 114
      },
      {
        "rank": 12,
        "name": "Horaa Esports",
        "matchesPlayed": 24,
        "wins": 1,
        "placementPoints": 25,
        "eliminations": 69,
        "points": 94
      },
      {
        "rank": 13,
        "name": "Twisted Minds",
        "matchesPlayed": 24,
        "wins": 1,
        "placementPoints": 32,
        "eliminations": 58,
        "points": 90
      },
      {
        "rank": 14,
        "name": "Harame Bro",
        "matchesPlayed": 24,
        "wins": 0,
        "placementPoints": 27,
        "eliminations": 59,
        "points": 86
      },
      {
        "rank": 15,
        "name": "Regans Gaming",
        "matchesPlayed": 24,
        "wins": 0,
        "placementPoints": 24,
        "eliminations": 54,
        "points": 78
      },
      {
        "rank": 16,
        "name": "De Muerte",
        "matchesPlayed": 24,
        "wins": 0,
        "placementPoints": 19,
        "eliminations": 48,
        "points": 67
      }
    ]
  },
  {
    "stage": "Group Stage · Group Green",
    "standings": [
      {
        "rank": 1,
        "name": "Natus Vincere",
        "matchesPlayed": 24,
        "wins": 4,
        "placementPoints": 72,
        "eliminations": 114,
        "points": 186
      },
      {
        "rank": 2,
        "name": "Tong Jia Bao Esports",
        "matchesPlayed": 24,
        "wins": 5,
        "placementPoints": 65,
        "eliminations": 112,
        "points": 177
      },
      {
        "rank": 3,
        "name": "Nigma Galaxy",
        "matchesPlayed": 24,
        "wins": 2,
        "placementPoints": 71,
        "eliminations": 101,
        "points": 172
      },
      {
        "rank": 4,
        "name": "IW NRX",
        "matchesPlayed": 24,
        "wins": 1,
        "placementPoints": 56,
        "eliminations": 115,
        "points": 171
      },
      {
        "rank": 5,
        "name": "Falcons Force",
        "matchesPlayed": 24,
        "wins": 2,
        "placementPoints": 68,
        "eliminations": 100,
        "points": 168
      },
      {
        "rank": 6,
        "name": "AS i8 Esports",
        "matchesPlayed": 24,
        "wins": 2,
        "placementPoints": 47,
        "eliminations": 117,
        "points": 164
      },
      {
        "rank": 7,
        "name": "FaZe Clan",
        "matchesPlayed": 24,
        "wins": 3,
        "placementPoints": 57,
        "eliminations": 102,
        "points": 159
      },
      {
        "rank": 8,
        "name": "Tianba",
        "matchesPlayed": 24,
        "wins": 2,
        "placementPoints": 46,
        "eliminations": 84,
        "points": 130
      },
      {
        "rank": 9,
        "name": "Insilio",
        "matchesPlayed": 24,
        "wins": 1,
        "placementPoints": 49,
        "eliminations": 75,
        "points": 124
      },
      {
        "rank": 10,
        "name": "GETSO ROY",
        "matchesPlayed": 24,
        "wins": 0,
        "placementPoints": 29,
        "eliminations": 87,
        "points": 116
      },
      {
        "rank": 11,
        "name": "Team Queso",
        "matchesPlayed": 24,
        "wins": 0,
        "placementPoints": 21,
        "eliminations": 91,
        "points": 112
      },
      {
        "rank": 12,
        "name": "IHC Esports",
        "matchesPlayed": 24,
        "wins": 1,
        "placementPoints": 37,
        "eliminations": 69,
        "points": 106
      },
      {
        "rank": 13,
        "name": "Vengeance",
        "matchesPlayed": 24,
        "wins": 1,
        "placementPoints": 39,
        "eliminations": 62,
        "points": 101
      },
      {
        "rank": 14,
        "name": "Alter Ego Ares",
        "matchesPlayed": 24,
        "wins": 0,
        "placementPoints": 23,
        "eliminations": 78,
        "points": 101
      },
      {
        "rank": 15,
        "name": "FURIA Esports",
        "matchesPlayed": 24,
        "wins": 0,
        "placementPoints": 41,
        "eliminations": 55,
        "points": 96
      },
      {
        "rank": 16,
        "name": "Virtus.pro",
        "matchesPlayed": 24,
        "wins": 0,
        "placementPoints": 27,
        "eliminations": 67,
        "points": 94
      }
    ]
  },
  {
    "stage": "Group Stage · Group Red",
    "standings": [
      {
        "rank": 1,
        "name": "Brute Force",
        "matchesPlayed": 24,
        "wins": 3,
        "placementPoints": 77,
        "eliminations": 110,
        "points": 187
      },
      {
        "rank": 2,
        "name": "INFLUENCE RAGE",
        "matchesPlayed": 24,
        "wins": 4,
        "placementPoints": 77,
        "eliminations": 104,
        "points": 181
      },
      {
        "rank": 3,
        "name": "ThunderTalk Gaming",
        "matchesPlayed": 24,
        "wins": 2,
        "placementPoints": 66,
        "eliminations": 112,
        "points": 178
      },
      {
        "rank": 4,
        "name": "Dplus KIA",
        "matchesPlayed": 24,
        "wins": 3,
        "placementPoints": 52,
        "eliminations": 123,
        "points": 175
      },
      {
        "rank": 5,
        "name": "4Merical Vibes",
        "matchesPlayed": 24,
        "wins": 2,
        "placementPoints": 50,
        "eliminations": 113,
        "points": 163
      },
      {
        "rank": 6,
        "name": "RCB Esports",
        "matchesPlayed": 24,
        "wins": 2,
        "placementPoints": 64,
        "eliminations": 95,
        "points": 159
      },
      {
        "rank": 7,
        "name": "VOIN Donkey ID",
        "matchesPlayed": 24,
        "wins": 3,
        "placementPoints": 68,
        "eliminations": 90,
        "points": 158
      },
      {
        "rank": 8,
        "name": "Team Liquid",
        "matchesPlayed": 24,
        "wins": 2,
        "placementPoints": 41,
        "eliminations": 91,
        "points": 132
      },
      {
        "rank": 9,
        "name": "DGSTN77",
        "matchesPlayed": 24,
        "wins": 0,
        "placementPoints": 37,
        "eliminations": 84,
        "points": 121
      },
      {
        "rank": 10,
        "name": "Stalwart Esports",
        "matchesPlayed": 24,
        "wins": 0,
        "placementPoints": 25,
        "eliminations": 94,
        "points": 119
      },
      {
        "rank": 11,
        "name": "The Vicious",
        "matchesPlayed": 24,
        "wins": 1,
        "placementPoints": 50,
        "eliminations": 62,
        "points": 112
      },
      {
        "rank": 12,
        "name": "RRQ RYU",
        "matchesPlayed": 24,
        "wins": 0,
        "placementPoints": 29,
        "eliminations": 78,
        "points": 107
      },
      {
        "rank": 13,
        "name": "DRS Gaming",
        "matchesPlayed": 24,
        "wins": 2,
        "placementPoints": 50,
        "eliminations": 54,
        "points": 104
      },
      {
        "rank": 14,
        "name": "CelcomDigi Alliance",
        "matchesPlayed": 24,
        "wins": 0,
        "placementPoints": 26,
        "eliminations": 76,
        "points": 102
      },
      {
        "rank": 15,
        "name": "CAG OSAKA",
        "matchesPlayed": 24,
        "wins": 0,
        "placementPoints": 31,
        "eliminations": 64,
        "points": 95
      },
      {
        "rank": 16,
        "name": "Team Secret",
        "matchesPlayed": 24,
        "wins": 0,
        "placementPoints": 25,
        "eliminations": 68,
        "points": 93
      }
    ]
  },
  {
    "stage": "Survival Stage",
    "standings": [
      {
        "rank": 1,
        "name": "D'Xavier",
        "matchesPlayed": 16,
        "wins": 1,
        "placementPoints": 43,
        "eliminations": 70,
        "points": 113
      },
      {
        "rank": 2,
        "name": "Dplus KIA",
        "matchesPlayed": 16,
        "wins": 2,
        "placementPoints": 35,
        "eliminations": 66,
        "points": 101
      },
      {
        "rank": 3,
        "name": "Insilio",
        "matchesPlayed": 16,
        "wins": 0,
        "placementPoints": 40,
        "eliminations": 60,
        "points": 100
      },
      {
        "rank": 4,
        "name": "Regnum Carya Bra Esports",
        "matchesPlayed": 16,
        "wins": 2,
        "placementPoints": 31,
        "eliminations": 65,
        "points": 96
      },
      {
        "rank": 5,
        "name": "77",
        "matchesPlayed": 16,
        "wins": 1,
        "placementPoints": 33,
        "eliminations": 60,
        "points": 93
      },
      {
        "rank": 6,
        "name": "VOIN Donkey ID",
        "matchesPlayed": 16,
        "wins": 2,
        "placementPoints": 50,
        "eliminations": 37,
        "points": 87
      },
      {
        "rank": 7,
        "name": "Stalwart Esports",
        "matchesPlayed": 16,
        "wins": 1,
        "placementPoints": 22,
        "eliminations": 62,
        "points": 84
      },
      {
        "rank": 8,
        "name": "Major Pride",
        "matchesPlayed": 16,
        "wins": 2,
        "placementPoints": 30,
        "eliminations": 50,
        "points": 80
      },
      {
        "rank": 9,
        "name": "IW NRX",
        "matchesPlayed": 16,
        "wins": 1,
        "placementPoints": 27,
        "eliminations": 53,
        "points": 80
      },
      {
        "rank": 10,
        "name": "The Vicious",
        "matchesPlayed": 16,
        "wins": 1,
        "placementPoints": 30,
        "eliminations": 42,
        "points": 72
      },
      {
        "rank": 11,
        "name": "Falcons Force",
        "matchesPlayed": 16,
        "wins": 1,
        "placementPoints": 24,
        "eliminations": 48,
        "points": 72
      },
      {
        "rank": 12,
        "name": "Team Liquid",
        "matchesPlayed": 16,
        "wins": 0,
        "placementPoints": 24,
        "eliminations": 47,
        "points": 71
      },
      {
        "rank": 13,
        "name": "4Merical Vibes",
        "matchesPlayed": 16,
        "wins": 0,
        "placementPoints": 22,
        "eliminations": 46,
        "points": 68
      },
      {
        "rank": 14,
        "name": "Miraen Sejong",
        "matchesPlayed": 16,
        "wins": 2,
        "placementPoints": 30,
        "eliminations": 35,
        "points": 65
      },
      {
        "rank": 15,
        "name": "Bigetron Knights",
        "matchesPlayed": 16,
        "wins": 1,
        "placementPoints": 21,
        "eliminations": 40,
        "points": 61
      },
      {
        "rank": 16,
        "name": "Loops Esports",
        "matchesPlayed": 16,
        "wins": 0,
        "placementPoints": 25,
        "eliminations": 30,
        "points": 55
      },
      {
        "rank": 17,
        "name": "FaZe Clan",
        "matchesPlayed": 16,
        "wins": 0,
        "placementPoints": 14,
        "eliminations": 41,
        "points": 55
      },
      {
        "rank": 18,
        "name": "Tianba",
        "matchesPlayed": 16,
        "wins": 1,
        "placementPoints": 18,
        "eliminations": 34,
        "points": 52
      },
      {
        "rank": 19,
        "name": "Team Queso",
        "matchesPlayed": 16,
        "wins": 0,
        "placementPoints": 13,
        "eliminations": 34,
        "points": 47
      },
      {
        "rank": 20,
        "name": "iNCO Gaming",
        "matchesPlayed": 16,
        "wins": 0,
        "placementPoints": 10,
        "eliminations": 32,
        "points": 42
      },
      {
        "rank": 21,
        "name": "Vampire Esports",
        "matchesPlayed": 16,
        "wins": 0,
        "placementPoints": 9,
        "eliminations": 26,
        "points": 35
      },
      {
        "rank": 22,
        "name": "AS i8 Esports",
        "matchesPlayed": 16,
        "wins": 0,
        "placementPoints": 7,
        "eliminations": 23,
        "points": 30
      },
      {
        "rank": 23,
        "name": "GETSO ROY",
        "matchesPlayed": 16,
        "wins": 0,
        "placementPoints": 12,
        "eliminations": 17,
        "points": 29
      },
      {
        "rank": 24,
        "name": "Zeus Esports",
        "matchesPlayed": 16,
        "wins": 0,
        "placementPoints": 6,
        "eliminations": 23,
        "points": 29
      }
    ]
  },
  {
    "stage": "Last Chance",
    "standings": [
      {
        "rank": 1,
        "name": "Falcons Force",
        "matchesPlayed": 12,
        "wins": 2,
        "placementPoints": 43,
        "eliminations": 98,
        "points": 141
      },
      {
        "rank": 2,
        "name": "Insilio",
        "matchesPlayed": 12,
        "wins": 0,
        "placementPoints": 34,
        "eliminations": 63,
        "points": 97
      },
      {
        "rank": 3,
        "name": "VOIN Donkey ID",
        "matchesPlayed": 12,
        "wins": 1,
        "placementPoints": 39,
        "eliminations": 58,
        "points": 97
      },
      {
        "rank": 4,
        "name": "The Vicious",
        "matchesPlayed": 12,
        "wins": 1,
        "placementPoints": 36,
        "eliminations": 53,
        "points": 89
      },
      {
        "rank": 5,
        "name": "Dplus KIA",
        "matchesPlayed": 12,
        "wins": 1,
        "placementPoints": 30,
        "eliminations": 52,
        "points": 82
      },
      {
        "rank": 6,
        "name": "Regnum Carya Bra Esports",
        "matchesPlayed": 12,
        "wins": 3,
        "placementPoints": 34,
        "eliminations": 44,
        "points": 78
      },
      {
        "rank": 7,
        "name": "4Merical Vibes",
        "matchesPlayed": 12,
        "wins": 1,
        "placementPoints": 27,
        "eliminations": 42,
        "points": 69
      },
      {
        "rank": 8,
        "name": "77",
        "matchesPlayed": 12,
        "wins": 1,
        "placementPoints": 14,
        "eliminations": 49,
        "points": 63
      },
      {
        "rank": 9,
        "name": "Loops Esports",
        "matchesPlayed": 12,
        "wins": 0,
        "placementPoints": 22,
        "eliminations": 38,
        "points": 60
      },
      {
        "rank": 10,
        "name": "Bigetron Knights",
        "matchesPlayed": 12,
        "wins": 1,
        "placementPoints": 21,
        "eliminations": 36,
        "points": 57
      },
      {
        "rank": 11,
        "name": "Stalwart Esports",
        "matchesPlayed": 12,
        "wins": 1,
        "placementPoints": 22,
        "eliminations": 30,
        "points": 52
      },
      {
        "rank": 12,
        "name": "D'Xavier",
        "matchesPlayed": 12,
        "wins": 0,
        "placementPoints": 22,
        "eliminations": 29,
        "points": 51
      },
      {
        "rank": 13,
        "name": "IW NRX",
        "matchesPlayed": 12,
        "wins": 0,
        "placementPoints": 18,
        "eliminations": 32,
        "points": 50
      },
      {
        "rank": 14,
        "name": "Miraen Sejong",
        "matchesPlayed": 12,
        "wins": 0,
        "placementPoints": 15,
        "eliminations": 33,
        "points": 48
      },
      {
        "rank": 15,
        "name": "Major Pride",
        "matchesPlayed": 12,
        "wins": 0,
        "placementPoints": 9,
        "eliminations": 24,
        "points": 33
      },
      {
        "rank": 16,
        "name": "Team Liquid",
        "matchesPlayed": 12,
        "wins": 0,
        "placementPoints": 11,
        "eliminations": 18,
        "points": 29
      }
    ]
  },
  {
    "stage": "Grand Finals",
    "standings": [
      {
        "rank": 1,
        "name": "Dplus KIA",
        "matchesPlayed": 18,
        "wins": 3,
        "placementPoints": 59,
        "eliminations": 94,
        "points": 153
      },
      {
        "rank": 2,
        "name": "Regnum Carya Bra Esports",
        "matchesPlayed": 18,
        "wins": 3,
        "placementPoints": 50,
        "eliminations": 102,
        "points": 152
      },
      {
        "rank": 3,
        "name": "Nigma Galaxy",
        "matchesPlayed": 18,
        "wins": 2,
        "placementPoints": 58,
        "eliminations": 79,
        "points": 137
      },
      {
        "rank": 4,
        "name": "Influence Rage",
        "matchesPlayed": 18,
        "wins": 2,
        "placementPoints": 56,
        "eliminations": 61,
        "points": 117
      },
      {
        "rank": 5,
        "name": "VOIN Donkey ID",
        "matchesPlayed": 18,
        "wins": 0,
        "placementPoints": 42,
        "eliminations": 70,
        "points": 112
      },
      {
        "rank": 6,
        "name": "DRX",
        "matchesPlayed": 18,
        "wins": 2,
        "placementPoints": 47,
        "eliminations": 62,
        "points": 109
      },
      {
        "rank": 7,
        "name": "4Merical Vibes",
        "matchesPlayed": 18,
        "wins": 1,
        "placementPoints": 33,
        "eliminations": 71,
        "points": 104
      },
      {
        "rank": 8,
        "name": "Team Spirit",
        "matchesPlayed": 18,
        "wins": 2,
        "placementPoints": 45,
        "eliminations": 56,
        "points": 101
      },
      {
        "rank": 9,
        "name": "Insilio",
        "matchesPlayed": 18,
        "wins": 0,
        "placementPoints": 58,
        "eliminations": 42,
        "points": 100
      },
      {
        "rank": 10,
        "name": "TJB Esports",
        "matchesPlayed": 18,
        "wins": 1,
        "placementPoints": 17,
        "eliminations": 81,
        "points": 98
      },
      {
        "rank": 11,
        "name": "Alpha7 Esports",
        "matchesPlayed": 18,
        "wins": 1,
        "placementPoints": 35,
        "eliminations": 60,
        "points": 95
      },
      {
        "rank": 12,
        "name": "The Vicious",
        "matchesPlayed": 18,
        "wins": 1,
        "placementPoints": 36,
        "eliminations": 57,
        "points": 93
      },
      {
        "rank": 13,
        "name": "ThunderTalk Gaming",
        "matchesPlayed": 18,
        "wins": 0,
        "placementPoints": 20,
        "eliminations": 61,
        "points": 81
      },
      {
        "rank": 14,
        "name": "Falcons Force",
        "matchesPlayed": 18,
        "wins": 1,
        "placementPoints": 30,
        "eliminations": 41,
        "points": 71
      },
      {
        "rank": 15,
        "name": "Natus Vincere",
        "matchesPlayed": 18,
        "wins": 0,
        "placementPoints": 20,
        "eliminations": 49,
        "points": 69
      },
      {
        "rank": 16,
        "name": "Guild Esports",
        "matchesPlayed": 18,
        "wins": 0,
        "placementPoints": 15,
        "eliminations": 29,
        "points": 44
      }
    ]
  }
];
tournamentStandings["pmwc-2024"] = [
  {
    "rank": 1,
    "name": "Alpha7 Esports",
    "matchesPlayed": 18,
    "wins": 5,
    "placementPoints": 71,
    "eliminations": 82,
    "points": 153
  },
  {
    "rank": 2,
    "name": "Reject",
    "matchesPlayed": 18,
    "wins": 2,
    "placementPoints": 40,
    "eliminations": 84,
    "points": 124
  },
  {
    "rank": 3,
    "name": "Tianba",
    "matchesPlayed": 18,
    "wins": 0,
    "placementPoints": 27,
    "eliminations": 97,
    "points": 124
  },
  {
    "rank": 4,
    "name": "DRX",
    "matchesPlayed": 18,
    "wins": 1,
    "placementPoints": 48,
    "eliminations": 63,
    "points": 111
  },
  {
    "rank": 5,
    "name": "BOOM Esports",
    "matchesPlayed": 18,
    "wins": 2,
    "placementPoints": 38,
    "eliminations": 70,
    "points": 108
  },
  {
    "rank": 6,
    "name": "Talon Esports",
    "matchesPlayed": 18,
    "wins": 1,
    "placementPoints": 33,
    "eliminations": 73,
    "points": 106
  },
  {
    "rank": 7,
    "name": "Vampire Esports",
    "matchesPlayed": 18,
    "wins": 1,
    "placementPoints": 45,
    "eliminations": 59,
    "points": 104
  },
  {
    "rank": 8,
    "name": "Team Liquid",
    "matchesPlayed": 18,
    "wins": 1,
    "placementPoints": 35,
    "eliminations": 66,
    "points": 101
  },
  {
    "rank": 9,
    "name": "D'Xavier",
    "matchesPlayed": 18,
    "wins": 1,
    "placementPoints": 38,
    "eliminations": 59,
    "points": 97
  },
  {
    "rank": 10,
    "name": "TJB Esports",
    "matchesPlayed": 18,
    "wins": 1,
    "placementPoints": 41,
    "eliminations": 53,
    "points": 94
  },
  {
    "rank": 11,
    "name": "Al Ula x IHC Esports",
    "matchesPlayed": 18,
    "wins": 1,
    "placementPoints": 35,
    "eliminations": 58,
    "points": 93
  },
  {
    "rank": 12,
    "name": "4Merical Vibes",
    "matchesPlayed": 18,
    "wins": 0,
    "placementPoints": 27,
    "eliminations": 63,
    "points": 90
  },
  {
    "rank": 13,
    "name": "Twisted Minds",
    "matchesPlayed": 18,
    "wins": 1,
    "placementPoints": 28,
    "eliminations": 60,
    "points": 88
  },
  {
    "rank": 14,
    "name": "IW NRX",
    "matchesPlayed": 18,
    "wins": 0,
    "placementPoints": 20,
    "eliminations": 65,
    "points": 85
  },
  {
    "rank": 15,
    "name": "Yoodo Alliance",
    "matchesPlayed": 18,
    "wins": 1,
    "placementPoints": 32,
    "eliminations": 50,
    "points": 82
  },
  {
    "rank": 16,
    "name": "POWR Esports",
    "matchesPlayed": 18,
    "wins": 0,
    "placementPoints": 18,
    "eliminations": 47,
    "points": 65
  }
];
tournamentStageStandings["pmwc-2024"] = [
  {
    "stage": "Group Stage",
    "standings": [
      {
        "rank": 1,
        "name": "Yoodo Alliance",
        "matchesPlayed": 12,
        "wins": 3,
        "placementPoints": 43,
        "eliminations": 79,
        "points": 122
      },
      {
        "rank": 2,
        "name": "Tianba",
        "matchesPlayed": 12,
        "wins": 0,
        "placementPoints": 29,
        "eliminations": 77,
        "points": 106
      },
      {
        "rank": 3,
        "name": "4Merical Vibes",
        "matchesPlayed": 12,
        "wins": 2,
        "placementPoints": 29,
        "eliminations": 65,
        "points": 94
      },
      {
        "rank": 4,
        "name": "Team Liquid",
        "matchesPlayed": 12,
        "wins": 2,
        "placementPoints": 37,
        "eliminations": 54,
        "points": 91
      },
      {
        "rank": 5,
        "name": "Alpha7 Esports",
        "matchesPlayed": 12,
        "wins": 1,
        "placementPoints": 34,
        "eliminations": 57,
        "points": 91
      },
      {
        "rank": 6,
        "name": "Al Ula x IHC Esports",
        "matchesPlayed": 12,
        "wins": 1,
        "placementPoints": 30,
        "eliminations": 54,
        "points": 84
      },
      {
        "rank": 7,
        "name": "D'Xavier",
        "matchesPlayed": 12,
        "wins": 1,
        "placementPoints": 39,
        "eliminations": 43,
        "points": 82
      },
      {
        "rank": 8,
        "name": "Talon Esports",
        "matchesPlayed": 12,
        "wins": 0,
        "placementPoints": 21,
        "eliminations": 59,
        "points": 80
      },
      {
        "rank": 9,
        "name": "POWR Esports",
        "matchesPlayed": 12,
        "wins": 2,
        "placementPoints": 33,
        "eliminations": 46,
        "points": 79
      },
      {
        "rank": 10,
        "name": "BOOM Esports",
        "matchesPlayed": 12,
        "wins": 1,
        "placementPoints": 25,
        "eliminations": 51,
        "points": 76
      },
      {
        "rank": 11,
        "name": "Vampire Esports",
        "matchesPlayed": 12,
        "wins": 0,
        "placementPoints": 28,
        "eliminations": 42,
        "points": 70
      },
      {
        "rank": 12,
        "name": "Reject",
        "matchesPlayed": 12,
        "wins": 0,
        "placementPoints": 20,
        "eliminations": 49,
        "points": 69
      },
      {
        "rank": 13,
        "name": "iNCO Gaming",
        "matchesPlayed": 12,
        "wins": 1,
        "placementPoints": 28,
        "eliminations": 38,
        "points": 66
      },
      {
        "rank": 14,
        "name": "Dplus KIA",
        "matchesPlayed": 12,
        "wins": 1,
        "placementPoints": 14,
        "eliminations": 49,
        "points": 63
      },
      {
        "rank": 15,
        "name": "MadBulls",
        "matchesPlayed": 12,
        "wins": 0,
        "placementPoints": 22,
        "eliminations": 38,
        "points": 60
      },
      {
        "rank": 16,
        "name": "Falcons Force",
        "matchesPlayed": 12,
        "wins": 0,
        "placementPoints": 15,
        "eliminations": 45,
        "points": 60
      },
      {
        "rank": 17,
        "name": "TJB Esports",
        "matchesPlayed": 12,
        "wins": 1,
        "placementPoints": 24,
        "eliminations": 32,
        "points": 56
      },
      {
        "rank": 18,
        "name": "Beşiktaş Black",
        "matchesPlayed": 12,
        "wins": 1,
        "placementPoints": 25,
        "eliminations": 30,
        "points": 55
      },
      {
        "rank": 19,
        "name": "Brute Force",
        "matchesPlayed": 12,
        "wins": 0,
        "placementPoints": 21,
        "eliminations": 32,
        "points": 53
      },
      {
        "rank": 20,
        "name": "Money Makers",
        "matchesPlayed": 12,
        "wins": 1,
        "placementPoints": 14,
        "eliminations": 37,
        "points": 51
      },
      {
        "rank": 21,
        "name": "Harame Bro",
        "matchesPlayed": 12,
        "wins": 0,
        "placementPoints": 13,
        "eliminations": 29,
        "points": 42
      },
      {
        "rank": 22,
        "name": "IW NRX",
        "matchesPlayed": 12,
        "wins": 0,
        "placementPoints": 13,
        "eliminations": 29,
        "points": 42
      },
      {
        "rank": 23,
        "name": "CAG OSAKA",
        "matchesPlayed": 12,
        "wins": 0,
        "placementPoints": 12,
        "eliminations": 19,
        "points": 31
      },
      {
        "rank": 24,
        "name": "DRX",
        "matchesPlayed": 12,
        "wins": 0,
        "placementPoints": 5,
        "eliminations": 18,
        "points": 23
      }
    ]
  },
  {
    "stage": "Survival Stage",
    "standings": [
      {
        "rank": 1,
        "name": "IW NRX",
        "matchesPlayed": 12,
        "wins": 2,
        "placementPoints": 48,
        "eliminations": 74,
        "points": 122
      },
      {
        "rank": 2,
        "name": "DRX",
        "matchesPlayed": 12,
        "wins": 3,
        "placementPoints": 41,
        "eliminations": 52,
        "points": 93
      },
      {
        "rank": 3,
        "name": "TJB Esports",
        "matchesPlayed": 12,
        "wins": 1,
        "placementPoints": 33,
        "eliminations": 48,
        "points": 81
      },
      {
        "rank": 4,
        "name": "Twisted Minds",
        "matchesPlayed": 12,
        "wins": 1,
        "placementPoints": 32,
        "eliminations": 48,
        "points": 80
      },
      {
        "rank": 5,
        "name": "Falcons Force",
        "matchesPlayed": 12,
        "wins": 1,
        "placementPoints": 21,
        "eliminations": 56,
        "points": 77
      },
      {
        "rank": 6,
        "name": "Dplus KIA",
        "matchesPlayed": 12,
        "wins": 0,
        "placementPoints": 21,
        "eliminations": 55,
        "points": 76
      },
      {
        "rank": 7,
        "name": "Brute Force",
        "matchesPlayed": 12,
        "wins": 0,
        "placementPoints": 26,
        "eliminations": 48,
        "points": 74
      },
      {
        "rank": 8,
        "name": "Money Makers",
        "matchesPlayed": 12,
        "wins": 0,
        "placementPoints": 22,
        "eliminations": 51,
        "points": 73
      },
      {
        "rank": 9,
        "name": "Team Pandum",
        "matchesPlayed": 12,
        "wins": 1,
        "placementPoints": 19,
        "eliminations": 53,
        "points": 72
      },
      {
        "rank": 10,
        "name": "CAG OSAKA",
        "matchesPlayed": 12,
        "wins": 2,
        "placementPoints": 28,
        "eliminations": 43,
        "points": 71
      },
      {
        "rank": 11,
        "name": "MadBulls",
        "matchesPlayed": 12,
        "wins": 0,
        "placementPoints": 17,
        "eliminations": 50,
        "points": 67
      },
      {
        "rank": 12,
        "name": "Harame Bro",
        "matchesPlayed": 12,
        "wins": 1,
        "placementPoints": 20,
        "eliminations": 29,
        "points": 49
      },
      {
        "rank": 13,
        "name": "Beşiktaş Black",
        "matchesPlayed": 12,
        "wins": 0,
        "placementPoints": 20,
        "eliminations": 25,
        "points": 45
      },
      {
        "rank": 14,
        "name": "RUKH eSports",
        "matchesPlayed": 12,
        "wins": 0,
        "placementPoints": 9,
        "eliminations": 33,
        "points": 42
      },
      {
        "rank": 15,
        "name": "Team Spirit",
        "matchesPlayed": 12,
        "wins": 0,
        "placementPoints": 12,
        "eliminations": 27,
        "points": 39
      },
      {
        "rank": 16,
        "name": "iNCO Gaming",
        "matchesPlayed": 12,
        "wins": 0,
        "placementPoints": 15,
        "eliminations": 23,
        "points": 38
      }
    ]
  },
  {
    "stage": "Grand Finals",
    "standings": [
      {
        "rank": 1,
        "name": "Alpha7 Esports",
        "matchesPlayed": 18,
        "wins": 5,
        "placementPoints": 71,
        "eliminations": 82,
        "points": 153
      },
      {
        "rank": 2,
        "name": "Reject",
        "matchesPlayed": 18,
        "wins": 2,
        "placementPoints": 40,
        "eliminations": 84,
        "points": 124
      },
      {
        "rank": 3,
        "name": "Tianba",
        "matchesPlayed": 18,
        "wins": 0,
        "placementPoints": 27,
        "eliminations": 97,
        "points": 124
      },
      {
        "rank": 4,
        "name": "DRX",
        "matchesPlayed": 18,
        "wins": 1,
        "placementPoints": 48,
        "eliminations": 63,
        "points": 111
      },
      {
        "rank": 5,
        "name": "BOOM Esports",
        "matchesPlayed": 18,
        "wins": 2,
        "placementPoints": 38,
        "eliminations": 70,
        "points": 108
      },
      {
        "rank": 6,
        "name": "Talon Esports",
        "matchesPlayed": 18,
        "wins": 1,
        "placementPoints": 33,
        "eliminations": 73,
        "points": 106
      },
      {
        "rank": 7,
        "name": "Vampire Esports",
        "matchesPlayed": 18,
        "wins": 1,
        "placementPoints": 45,
        "eliminations": 59,
        "points": 104
      },
      {
        "rank": 8,
        "name": "Team Liquid",
        "matchesPlayed": 18,
        "wins": 1,
        "placementPoints": 35,
        "eliminations": 66,
        "points": 101
      },
      {
        "rank": 9,
        "name": "D'Xavier",
        "matchesPlayed": 18,
        "wins": 1,
        "placementPoints": 38,
        "eliminations": 59,
        "points": 97
      },
      {
        "rank": 10,
        "name": "TJB Esports",
        "matchesPlayed": 18,
        "wins": 1,
        "placementPoints": 41,
        "eliminations": 53,
        "points": 94
      },
      {
        "rank": 11,
        "name": "Al Ula x IHC Esports",
        "matchesPlayed": 18,
        "wins": 1,
        "placementPoints": 35,
        "eliminations": 58,
        "points": 93
      },
      {
        "rank": 12,
        "name": "4Merical Vibes",
        "matchesPlayed": 18,
        "wins": 0,
        "placementPoints": 27,
        "eliminations": 63,
        "points": 90
      },
      {
        "rank": 13,
        "name": "Twisted Minds",
        "matchesPlayed": 18,
        "wins": 1,
        "placementPoints": 28,
        "eliminations": 60,
        "points": 88
      },
      {
        "rank": 14,
        "name": "IW NRX",
        "matchesPlayed": 18,
        "wins": 0,
        "placementPoints": 20,
        "eliminations": 65,
        "points": 85
      },
      {
        "rank": 15,
        "name": "Yoodo Alliance",
        "matchesPlayed": 18,
        "wins": 1,
        "placementPoints": 32,
        "eliminations": 50,
        "points": 82
      },
      {
        "rank": 16,
        "name": "POWR Esports",
        "matchesPlayed": 18,
        "wins": 0,
        "placementPoints": 18,
        "eliminations": 47,
        "points": 65
      }
    ]
  }
];
tournamentStandings["bmps-2023"] = [
  {
    "rank": 1,
    "name": "Blind Esports",
    "matchesPlayed": 18,
    "wins": 3,
    "placementPoints": 128,
    "eliminations": 121,
    "points": 249
  },
  {
    "rank": 2,
    "name": "Gladiators Esports",
    "matchesPlayed": 18,
    "wins": 3,
    "placementPoints": 101,
    "eliminations": 120,
    "points": 221
  },
  {
    "rank": 3,
    "name": "Team iNSANE",
    "matchesPlayed": 18,
    "wins": 2,
    "placementPoints": 83,
    "eliminations": 93,
    "points": 176
  },
  {
    "rank": 4,
    "name": "Entity",
    "matchesPlayed": 18,
    "wins": 0,
    "placementPoints": 103,
    "eliminations": 64,
    "points": 167
  },
  {
    "rank": 5,
    "name": "Team SouL",
    "matchesPlayed": 18,
    "wins": 2,
    "placementPoints": 81,
    "eliminations": 77,
    "points": 158
  },
  {
    "rank": 6,
    "name": "8Bit x CS Esports",
    "matchesPlayed": 18,
    "wins": 2,
    "placementPoints": 104,
    "eliminations": 36,
    "points": 140
  },
  {
    "rank": 7,
    "name": "GlitchXReborn",
    "matchesPlayed": 18,
    "wins": 1,
    "placementPoints": 66,
    "eliminations": 68,
    "points": 134
  },
  {
    "rank": 8,
    "name": "Revenant Esports",
    "matchesPlayed": 18,
    "wins": 0,
    "placementPoints": 62,
    "eliminations": 69,
    "points": 131
  },
  {
    "rank": 9,
    "name": "Numen Esports",
    "matchesPlayed": 18,
    "wins": 1,
    "placementPoints": 51,
    "eliminations": 79,
    "points": 130
  },
  {
    "rank": 10,
    "name": "Hydra Official",
    "matchesPlayed": 18,
    "wins": 3,
    "placementPoints": 69,
    "eliminations": 55,
    "points": 124
  },
  {
    "rank": 11,
    "name": "Team XSpark",
    "matchesPlayed": 18,
    "wins": 0,
    "placementPoints": 56,
    "eliminations": 68,
    "points": 124
  },
  {
    "rank": 12,
    "name": "GENxFM Esports",
    "matchesPlayed": 18,
    "wins": 0,
    "placementPoints": 53,
    "eliminations": 51,
    "points": 104
  },
  {
    "rank": 13,
    "name": "Team Together Esports",
    "matchesPlayed": 18,
    "wins": 0,
    "placementPoints": 71,
    "eliminations": 29,
    "points": 100
  },
  {
    "rank": 14,
    "name": "Growing Strong",
    "matchesPlayed": 18,
    "wins": 1,
    "placementPoints": 35,
    "eliminations": 35,
    "points": 70
  },
  {
    "rank": 15,
    "name": "Autobotz Esports",
    "matchesPlayed": 18,
    "wins": 0,
    "placementPoints": 27,
    "eliminations": 41,
    "points": 68
  },
  {
    "rank": 16,
    "name": "Team Psyche",
    "matchesPlayed": 18,
    "wins": 0,
    "placementPoints": 33,
    "eliminations": 28,
    "points": 61
  }
];

tournamentStageStandings["bmsd-2022"] = [{ stage: "Grand Finals", standings: tournamentStandings["bmsd-2022"] }];
tournamentStageStandings["cegc-2025"] = [{ stage: "Grand Finals", standings: tournamentStandings["cegc-2025"] }];
tournamentStageStandings["bgis-2024"] = [{ stage: "Grand Finals", standings: tournamentStandings["bgis-2024"] }];
tournamentStageStandings["bmps-2024"] = [{ stage: "Grand Finals", standings: tournamentStandings["bmps-2024"] }];
tournamentStageStandings["bmps-2023"] = [{ stage: "Grand Finals", standings: tournamentStandings["bmps-2023"] }];
