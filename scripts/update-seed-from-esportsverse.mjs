/* global console */
import fs from "node:fs";

const path = "src/data/current-seed.json";
const data = JSON.parse(fs.readFileSync(path, "utf-8"));

// Helper: find tournament by id
function findTournament(id) {
  return data.tournaments.find((t) => t.id === id);
}

// Helper: add teams if missing
function ensureTeams(teamsList) {
  for (const t of teamsList) {
    if (!data.teams.find((x) => x.name === t.name)) {
      data.teams.push({
        name: t.name,
        region: t.region || null,
        logo_url: t.logo_url || null,
        country: t.country || null,
      });
    }
  }
}

// ===== BGIS 2026 (c1ade965-4272-4246-9c15-5fdd1879c6d0) =====
const bgis26 = findTournament("c1ade965-4272-4246-9c15-5fdd1879c6d0");
if (bgis26) {
  bgis26.prize_pool = "₹4,00,00,000";
  bgis26.prize_pool_usd = 429682;
  bgis26.status = "completed";
  bgis26.start_date = "2026-01-17";
  bgis26.end_date = "2026-03-29";
  bgis26.location = "Chennai";
  bgis26.city = "Chennai";
  bgis26.country = "India";
  bgis26.event_type = "LAN";
  bgis26.source_name = "esportsverse.live";
  bgis26.source_url =
    "https://www.esportsverse.live/tournaments/bgmi/battlegrounds-mobile-india-series-2026";
  bgis26.matches = null;
  bgis26.stages = JSON.stringify([
    {
      name: "League Stage",
      order: 1,
      status: "completed",
      teamCount: 1024,
      summary: "Jan 26 - Mar 8, 2026. 1024 teams compete.",
      standings: [],
    },
    {
      name: "Grand Finals",
      order: 2,
      status: "completed",
      teamCount: 16,
      summary: "Mar 26-29, 2026. 16 teams compete.",
      standings: [
        {
          placement: 1,
          team: "IQOO SOUL",
          points: 173,
          matches: 18,
          elimins: 119,
          wwcd: 2,
          qualification: "Champion - Qualifies to BMPS 2026",
          placement_points: 54,
        },
        {
          placement: 2,
          team: "GENESIS ESPORTS",
          points: 169,
          matches: 18,
          elimins: 120,
          wwcd: 2,
          qualification: "Runner-up - Qualifies to BMPS 2026",
          placement_points: 49,
        },
        {
          placement: 3,
          team: "IQOO ORANGUTAN",
          points: 132,
          matches: 18,
          elimins: 92,
          wwcd: 2,
          qualification: "Qualifies to BMPS 2026",
          placement_points: 40,
        },
        {
          placement: 4,
          team: "VICTOREUS SUMUS",
          points: 128,
          matches: 18,
          elimins: 79,
          wwcd: 2,
          qualification: "Qualifies to BMPS 2026",
          placement_points: 49,
        },
        {
          placement: 5,
          team: "GODLIKE ESPORTS",
          points: 118,
          matches: 18,
          elimins: 90,
          wwcd: 2,
          qualification: "Qualifies to BMPS 2026",
          placement_points: 28,
        },
        {
          placement: 6,
          team: "K9 ESPORTS",
          points: 117,
          matches: 18,
          elimins: 76,
          wwcd: 2,
          qualification: "Qualifies to BMPS 2026",
          placement_points: 41,
        },
        {
          placement: 7,
          team: "IQOO REVENANT XSPARK",
          points: 114,
          matches: 18,
          elimins: 84,
          wwcd: 0,
          qualification: "Qualifies to BMPS 2026",
          placement_points: 30,
        },
        {
          placement: 8,
          team: "WYLD FANGS",
          points: 112,
          matches: 18,
          elimins: 64,
          wwcd: 2,
          qualification: "Qualifies to BMPS 2026",
          placement_points: 48,
        },
        {
          placement: 9,
          team: "VASISTA ESPORTS",
          points: 103,
          matches: 18,
          elimins: 68,
          wwcd: 1,
          qualification: "Qualifies to BMPS 2026",
          placement_points: 35,
        },
        {
          placement: 10,
          team: "NEBULA ESPORTS",
          points: 100,
          matches: 18,
          elimins: 60,
          wwcd: 1,
          qualification: "Qualifies to BMPS 2026",
          placement_points: 40,
        },
        {
          placement: 11,
          team: "LEARN FROM PAST",
          points: 97,
          matches: 18,
          elimins: 59,
          wwcd: 0,
          qualification: "Eliminated",
          placement_points: 38,
        },
        {
          placement: 12,
          team: "META NINZA",
          points: 95,
          matches: 18,
          elimins: 64,
          wwcd: 1,
          qualification: "Eliminated",
          placement_points: 31,
        },
        {
          placement: 13,
          team: "MYTH OFFICIAL",
          points: 90,
          matches: 18,
          elimins: 63,
          wwcd: 0,
          qualification: "Eliminated",
          placement_points: 27,
        },
        {
          placement: 14,
          team: "IQOO RECKONING ESPORTS",
          points: 89,
          matches: 18,
          elimins: 57,
          wwcd: 1,
          qualification: "Eliminated",
          placement_points: 32,
        },
        {
          placement: 15,
          team: "IQOO TEAM TAMILAS",
          points: 81,
          matches: 18,
          elimins: 61,
          wwcd: 0,
          qualification: "Eliminated",
          placement_points: 20,
        },
        {
          placement: 16,
          team: "WELT ESPORTS",
          points: 62,
          matches: 18,
          elimins: 48,
          wwcd: 0,
          qualification: "Eliminated",
          placement_points: 14,
        },
      ],
    },
  ]);
  bgis26.teams = JSON.stringify([
    "IQOO SOUL",
    "GENESIS ESPORTS",
    "IQOO ORANGUTAN",
    "VICTOREUS SUMUS",
    "GODLIKE ESPORTS",
    "K9 ESPORTS",
    "IQOO REVENANT XSPARK",
    "WYLD FANGS",
    "VASISTA ESPORTS",
    "NEBULA ESPORTS",
    "LEARN FROM PAST",
    "META NINZA",
    "MYTH OFFICIAL",
    "IQOO RECKONING ESPORTS",
    "IQOO TEAM TAMILAS",
    "WELT ESPORTS",
  ]);
  ensureTeams([
    { name: "IQOO SOUL", region: "IN", country: "India", logo_url: null },
    { name: "GENESIS ESPORTS", region: "IN", country: "India", logo_url: null },
    { name: "IQOO ORANGUTAN", region: "IN", country: "India", logo_url: null },
    { name: "VICTOREUS SUMUS", region: "IN", country: "India", logo_url: null },
    { name: "GODLIKE ESPORTS", region: "IN", country: "India", logo_url: null },
    { name: "K9 ESPORTS", region: "IN", country: "India", logo_url: null },
    {
      name: "IQOO REVENANT XSPARK",
      region: "IN",
      country: "India",
      logo_url: null,
    },
    { name: "WYLD FANGS", region: "IN", country: "India", logo_url: null },
    { name: "VASISTA ESPORTS", region: "IN", country: "India", logo_url: null },
    { name: "NEBULA ESPORTS", region: "IN", country: "India", logo_url: null },
    { name: "LEARN FROM PAST", region: "IN", country: "India", logo_url: null },
    { name: "META NINZA", region: "IN", country: "India", logo_url: null },
    { name: "MYTH OFFICIAL", region: "IN", country: "India", logo_url: null },
    {
      name: "IQOO RECKONING ESPORTS",
      region: "IN",
      country: "India",
      logo_url: null,
    },
    {
      name: "IQOO TEAM TAMILAS",
      region: "IN",
      country: "India",
      logo_url: null,
    },
    { name: "WELT ESPORTS", region: "IN", country: "India", logo_url: null },
  ]);
}

// ===== CEGC 2026 =====
const cegc26 = findTournament("f7c55c36-e0d5-46d8-b93f-315b0bd8eb59");
if (cegc26) {
  cegc26.prize_pool = "₹75,00,000";
  cegc26.prize_pool_usd = 80645;
  cegc26.status = "live";
  cegc26.start_date = "2026-11-03";
  cegc26.end_date = "2026-12-13";
  cegc26.location = "Chennai";
  cegc26.city = "Chennai";
  cegc26.country = "India";
  cegc26.event_type = "LAN";
  cegc26.source_name = "esportsverse.live";
  cegc26.source_url =
    "https://www.esportsverse.live/tournaments/bgmi/chennai-esports-global-championship-2026";
  cegc26.matches = null;
  cegc26.stages = JSON.stringify([
    {
      name: "Group Stage 1",
      order: 1,
      status: "completed",
      teamCount: 32,
      summary: "Nov 3-13, 2026. 32 teams compete.",
      standings: [],
    },
    {
      name: "Group Stage 2",
      order: 2,
      status: "completed",
      teamCount: 16,
      summary: "Nov 14-16, 2026. 16 teams compete.",
      standings: [],
    },
    {
      name: "Upper Bracket",
      order: 3,
      status: "completed",
      teamCount: 8,
      summary: "Nov 17-19, 2026. 8 teams compete.",
      standings: [],
    },
    {
      name: "Lower Bracket",
      order: 4,
      status: "completed",
      teamCount: 8,
      summary: "Nov 20-22, 2026. 8 teams compete.",
      standings: [],
    },
    {
      name: "Last Chance",
      order: 5,
      status: "completed",
      teamCount: 8,
      summary: "Nov 28-30, 2026. 8 teams compete.",
      standings: [],
    },
    {
      name: "Grand Finals",
      order: 6,
      status: "upcoming",
      teamCount: 16,
      summary: "Dec 11-13, 2026. 16 teams compete.",
      standings: [],
    },
  ]);
  cegc26.teams = JSON.stringify([
    "4TR Official",
    "Gladiators Esports",
    "Godlike Esports",
    "GoSolo Epigrotive Gaming",
    "GoSolo Rapid Chaos",
    "iQOO Revenant Xspark",
    "K9 Esports",
    "MYSTERIOUS 4",
    "MYTH OFFICIAL",
    "Nebula Esports",
    "Team Outrage",
    "Team Tamilas",
    "Thunder Hawks",
    "Unsigned Esports",
    "Vasista Esports",
    "Wyld Fangs",
    "8Bit",
    "Blitz",
    "Blue Army",
    "Genesis Esports",
    "HIGGBOSON ESPORTS",
    "iQOO Orangutan",
    "Team Apex Gaming",
    "Raspator Esports",
    "META NINZA",
    "LASTADE ESPORTS",
    "Madkings Esports",
    "Raven Esports",
    "Santa Esports Titans",
    "TEAM AX",
    "VR1 Esports",
    "WELT ESPORTS",
  ]);
  ensureTeams([
    { name: "4TR Official", region: "IN", country: "India", logo_url: null },
    {
      name: "Gladiators Esports",
      region: "IN",
      country: "India",
      logo_url: null,
    },
    { name: "Godlike Esports", region: "IN", country: "India", logo_url: null },
    {
      name: "GoSolo Epigrotive Gaming",
      region: "IN",
      country: "India",
      logo_url: null,
    },
    {
      name: "GoSolo Rapid Chaos",
      region: "IN",
      country: "India",
      logo_url: null,
    },
    {
      name: "iQOO Revenant Xspark",
      region: "IN",
      country: "India",
      logo_url: null,
    },
    { name: "K9 Esports", region: "IN", country: "India", logo_url: null },
    { name: "MYSTERIOUS 4", region: "IN", country: "India", logo_url: null },
    { name: "MYTH OFFICIAL", region: "IN", country: "India", logo_url: null },
    { name: "Nebula Esports", region: "IN", country: "India", logo_url: null },
    { name: "Team Outrage", region: "IN", country: "India", logo_url: null },
    { name: "Team Tamilas", region: "IN", country: "India", logo_url: null },
    { name: "Thunder Hawks", region: "IN", country: "India", logo_url: null },
    {
      name: "Unsigned Esports",
      region: "IN",
      country: "India",
      logo_url: null,
    },
    { name: "Vasista Esports", region: "IN", country: "India", logo_url: null },
    { name: "Wyld Fangs", region: "IN", country: "India", logo_url: null },
    { name: "8Bit", region: "IN", country: "India", logo_url: null },
    { name: "Blitz", region: "IN", country: "India", logo_url: null },
    { name: "Blue Army", region: "IN", country: "India", logo_url: null },
    { name: "Genesis Esports", region: "IN", country: "India", logo_url: null },
    {
      name: "HIGGBOSON ESPORTS",
      region: "IN",
      country: "India",
      logo_url: null,
    },
    { name: "iQOO Orangutan", region: "IN", country: "India", logo_url: null },
    {
      name: "Team Apex Gaming",
      region: "IN",
      country: "India",
      logo_url: null,
    },
    {
      name: "Raspator Esports",
      region: "IN",
      country: "India",
      logo_url: null,
    },
    { name: "META NINZA", region: "IN", country: "India", logo_url: null },
    { name: "LASTADE ESPORTS", region: "IN", country: "India", logo_url: null },
    {
      name: "Madkings Esports",
      region: "IN",
      country: "India",
      logo_url: null,
    },
    { name: "Raven Esports", region: "IN", country: "India", logo_url: null },
    {
      name: "Santa Esports Titans",
      region: "IN",
      country: "India",
      logo_url: null,
    },
    { name: "TEAM AX", region: "IN", country: "India", logo_url: null },
    { name: "VR1 Esports", region: "IN", country: "India", logo_url: null },
    { name: "WELT ESPORTS", region: "IN", country: "India", logo_url: null },
  ]);
}

// ===== PMWC 2025 =====
const pmwc25 = findTournament("95318a17-df53-4b87-ab35-26a0465ccebe");
if (pmwc25) {
  pmwc25.prize_pool = "$3,050,000";
  pmwc25.prize_pool_usd = 3050000;
  pmwc25.status = "completed";
  pmwc25.start_date = "2025-07-25";
  pmwc25.end_date = "2025-08-03";
  pmwc25.location = "Riyadh";
  pmwc25.city = "Riyadh";
  pmwc25.country = "Saudi Arabia";
  pmwc25.event_type = "LAN";
  pmwc25.source_name = "esportsverse.live";
  pmwc25.source_url =
    "https://www.esportsverse.live/tournaments/pubgm/pubg-mobile-world-cup-2025";
  pmwc25.matches = null;
  pmwc25.stages = JSON.stringify([
    {
      name: "Group Stage",
      order: 1,
      status: "completed",
      teamCount: 24,
      summary: "Jul 25-27, 2025. 24 teams compete.",
      standings: [],
    },
    {
      name: "Survival Stage",
      order: 2,
      status: "completed",
      teamCount: 16,
      summary: "Jul 29-30, 2025. 16 teams compete.",
      standings: [],
    },
    {
      name: "Grand Finals",
      order: 3,
      status: "completed",
      teamCount: 16,
      summary: "Aug 1-3, 2025. 16 teams compete.",
      standings: [
        {
          placement: 1,
          team: "Yangon Galacticos",
          points: 157,
          matches: 18,
          elimins: 95,
          wwcd: 4,
          qualification: "Champion",
          placement_points: 62,
        },
        {
          placement: 2,
          team: "Weibo Gaming",
          points: 142,
          matches: 18,
          elimins: 84,
          wwcd: 2,
          qualification: "Runner-up",
          placement_points: 58,
        },
        {
          placement: 3,
          team: "Alpha Gaming",
          points: 141,
          matches: 18,
          elimins: 97,
          wwcd: 1,
          qualification: "3rd place",
          placement_points: 44,
        },
        {
          placement: 4,
          team: "DRX",
          points: 117,
          matches: 18,
          elimins: 67,
          wwcd: 1,
          qualification: "4th place",
          placement_points: 50,
        },
        {
          placement: 5,
          team: "Regnum Carya Esports",
          points: 112,
          matches: 18,
          elimins: 62,
          wwcd: 2,
          qualification: "5th place",
          placement_points: 50,
        },
        {
          placement: 6,
          team: "Nongshim RedForce",
          points: 110,
          matches: 18,
          elimins: 74,
          wwcd: 1,
          qualification: "6th place",
          placement_points: 36,
        },
        {
          placement: 7,
          team: "4thrives Esports",
          points: 109,
          matches: 18,
          elimins: 78,
          wwcd: 1,
          qualification: "7th place",
          placement_points: 31,
        },
        {
          placement: 8,
          team: "Alter Ego Ares",
          points: 104,
          matches: 18,
          elimins: 76,
          wwcd: 2,
          qualification: "8th place",
          placement_points: 28,
        },
        {
          placement: 9,
          team: "Horaa Esports",
          points: 100,
          matches: 18,
          elimins: 69,
          wwcd: 1,
          qualification: "9th place",
          placement_points: 31,
        },
        {
          placement: 10,
          team: "Team Falcons",
          points: 95,
          matches: 18,
          elimins: 64,
          wwcd: 2,
          qualification: "10th place",
          placement_points: 31,
        },
        {
          placement: 11,
          team: "IDA Esports",
          points: 92,
          matches: 18,
          elimins: 51,
          wwcd: 0,
          qualification: "11th place",
          placement_points: 41,
        },
        {
          placement: 12,
          team: "POWR eSports",
          points: 87,
          matches: 18,
          elimins: 61,
          wwcd: 1,
          qualification: "12th place",
          placement_points: 26,
        },
        {
          placement: 13,
          team: "Team Secret",
          points: 83,
          matches: 18,
          elimins: 49,
          wwcd: 0,
          qualification: "13th place",
          placement_points: 34,
        },
        {
          placement: 14,
          team: "Fire Flux Esports",
          points: 82,
          matches: 18,
          elimins: 67,
          wwcd: 0,
          qualification: "14th place",
          placement_points: 15,
        },
        {
          placement: 15,
          team: "eArena",
          points: 57,
          matches: 18,
          elimins: 34,
          wwcd: 0,
          qualification: "15th place",
          placement_points: 23,
        },
        {
          placement: 16,
          team: "ThunderTalk Gaming",
          points: 54,
          matches: 18,
          elimins: 40,
          wwcd: 0,
          qualification: "16th place",
          placement_points: 14,
        },
      ],
    },
  ]);
  pmwc25.teams = JSON.stringify([
    "Yangon Galacticos",
    "Weibo Gaming",
    "Alpha Gaming",
    "DRX",
    "Regnum Carya Esports",
    "Nongshim RedForce",
    "4thrives Esports",
    "Alter Ego Ares",
    "Horaa Esports",
    "Team Falcons",
    "IDA Esports",
    "POWR eSports",
    "Team Secret",
    "Fire Flux Esports",
    "eArena",
    "ThunderTalk Gaming",
  ]);
  ensureTeams([
    {
      name: "Yangon Galacticos",
      region: "MM",
      country: "Myanmar",
      logo_url: null,
    },
    { name: "Weibo Gaming", region: "CN", country: "China", logo_url: null },
    { name: "Alpha Gaming", region: "MN", country: "Mongolia", logo_url: null },
    { name: "DRX", region: "KR", country: "South Korea", logo_url: null },
    {
      name: "Regnum Carya Esports",
      region: "TR",
      country: "Turkey",
      logo_url: null,
    },
    {
      name: "Nongshim RedForce",
      region: "KR",
      country: "South Korea",
      logo_url: null,
    },
    {
      name: "4thrives Esports",
      region: "PK",
      country: "Pakistan",
      logo_url: null,
    },
    {
      name: "Alter Ego Ares",
      region: "ID",
      country: "Indonesia",
      logo_url: null,
    },
    { name: "Horaa Esports", region: "NP", country: "Nepal", logo_url: null },
    {
      name: "Team Falcons",
      region: "SA",
      country: "Saudi Arabia",
      logo_url: null,
    },
    { name: "IDA Esports", region: "TR", country: "Turkey", logo_url: null },
    {
      name: "POWR eSports",
      region: "SA",
      country: "Saudi Arabia",
      logo_url: null,
    },
    {
      name: "Team Secret",
      region: "PH",
      country: "Philippines",
      logo_url: null,
    },
    {
      name: "Fire Flux Esports",
      region: "TR",
      country: "Turkey",
      logo_url: null,
    },
    { name: "eArena", region: "TH", country: "Thailand", logo_url: null },
    {
      name: "ThunderTalk Gaming",
      region: "CN",
      country: "China",
      logo_url: null,
    },
  ]);
}

// ===== BMSD 2025 =====
const bmsd25 = findTournament("21568266-e88f-425a-9841-66715c8abcc0");
if (bmsd25) {
  bmsd25.prize_pool = "₹1,00,00,000";
  bmsd25.prize_pool_usd = 107527;
  bmsd25.status = "completed";
  bmsd25.start_date = "2025-09-18";
  bmsd25.end_date = "2025-10-12";
  bmsd25.location = "Hyderabad";
  bmsd25.city = "Hyderabad";
  bmsd25.country = "India";
  bmsd25.event_type = "LAN";
  bmsd25.source_name = "esportsverse.live";
  bmsd25.source_url =
    "https://www.esportsverse.live/tournaments/bgmi/battlegrounds-mobile-india-showdown-2025";
  bmsd25.matches = null;
  bmsd25.stages = JSON.stringify([
    {
      name: "Lower Bracket",
      order: 1,
      status: "completed",
      teamCount: 24,
      summary: "Sep 18-21, 2025.",
      standings: [],
    },
    {
      name: "Upper Bracket",
      order: 2,
      status: "completed",
      teamCount: 24,
      summary: "Sep 22-25, 2025.",
      standings: [],
    },
    {
      name: "Quarter Finals",
      order: 3,
      status: "completed",
      teamCount: 16,
      summary: "Sep 26-29, 2025.",
      standings: [],
    },
    {
      name: "Semi Finals",
      order: 4,
      status: "completed",
      teamCount: 8,
      summary: "Oct 4-7, 2025.",
      standings: [],
    },
    {
      name: "Survival Stage",
      order: 5,
      status: "completed",
      teamCount: 4,
      summary: "Oct 8-9, 2025.",
      standings: [],
    },
    {
      name: "Grand Finals",
      order: 6,
      status: "completed",
      teamCount: 16,
      summary: "Oct 10-12, 2025.",
      standings: [
        {
          placement: 1,
          team: "Orangutan",
          points: null,
          matches: null,
          elimins: null,
          wwcd: null,
          qualification: "Champion",
          placement_points: null,
        },
        {
          placement: 2,
          team: "K9 Esports",
          points: null,
          matches: null,
          elimins: null,
          wwcd: null,
          qualification: "Runner-up",
          placement_points: null,
        },
      ],
    },
  ]);
  bmsd25.teams = JSON.stringify([
    "Orangutan",
    "K9 Esports",
    "Team SouL",
    "True Rippers",
    "Nebula Esports",
    "Gods Reign",
    "MYSTERIOUS 4",
    "Madkings Esports",
    "FS Esports",
    "8Bit",
    "TEAM AX",
    "VICTOREUS SUMUS",
    "Godlike Esports",
    "Cincinnati Kids",
    "WHITE WALKERS",
    "Vasista Esports",
    "Blitz",
    "AUTOBOTZ ESPORTS",
    "Genesis Esports",
    "First Curiosity",
    "META NINZA",
    "Likitha Esports",
    "Los Hermanos Esports",
    "Phoenix Esports",
    "Revenant Xspark",
    "Sinewy Esports",
    "Wyld Fangs",
    "4TR Official",
    "Medal Esports",
    "TROY TAMILAN ESPORTS",
    "NoNx Esports",
    "Bot Army",
    "Marcos Gaming",
    "Reckoning Esports",
    "Gods Omen",
    "Evox Esports",
    "Team Tamilas",
    "Gravity Esports",
    "GENXFM ESPORTS",
  ]);
  ensureTeams([
    { name: "Orangutan", region: "IN", country: "India", logo_url: null },
    { name: "K9 Esports", region: "IN", country: "India", logo_url: null },
    { name: "Team SouL", region: "IN", country: "India", logo_url: null },
    { name: "True Rippers", region: "IN", country: "India", logo_url: null },
    { name: "Nebula Esports", region: "IN", country: "India", logo_url: null },
    { name: "Gods Reign", region: "IN", country: "India", logo_url: null },
    { name: "MYSTERIOUS 4", region: "IN", country: "India", logo_url: null },
    {
      name: "Madkings Esports",
      region: "IN",
      country: "India",
      logo_url: null,
    },
    { name: "FS Esports", region: "IN", country: "India", logo_url: null },
    { name: "8Bit", region: "IN", country: "India", logo_url: null },
    { name: "TEAM AX", region: "IN", country: "India", logo_url: null },
    { name: "VICTOREUS SUMUS", region: "IN", country: "India", logo_url: null },
    { name: "Godlike Esports", region: "IN", country: "India", logo_url: null },
    { name: "Cincinnati Kids", region: "IN", country: "India", logo_url: null },
    { name: "WHITE WALKERS", region: "IN", country: "India", logo_url: null },
    { name: "Vasista Esports", region: "IN", country: "India", logo_url: null },
    { name: "Blitz", region: "IN", country: "India", logo_url: null },
    {
      name: "AUTOBOTZ ESPORTS",
      region: "IN",
      country: "India",
      logo_url: null,
    },
    { name: "Genesis Esports", region: "IN", country: "India", logo_url: null },
    { name: "First Curiosity", region: "IN", country: "India", logo_url: null },
    { name: "META NINZA", region: "IN", country: "India", logo_url: null },
    { name: "Likitha Esports", region: "IN", country: "India", logo_url: null },
    {
      name: "Los Hermanos Esports",
      region: "IN",
      country: "India",
      logo_url: null,
    },
    { name: "Phoenix Esports", region: "IN", country: "India", logo_url: null },
    { name: "Revenant Xspark", region: "IN", country: "India", logo_url: null },
    { name: "Sinewy Esports", region: "IN", country: "India", logo_url: null },
    { name: "Wyld Fangs", region: "IN", country: "India", logo_url: null },
    { name: "4TR Official", region: "IN", country: "India", logo_url: null },
    { name: "Medal Esports", region: "IN", country: "India", logo_url: null },
    {
      name: "TROY TAMILAN ESPORTS",
      region: "IN",
      country: "India",
      logo_url: null,
    },
    { name: "NoNx Esports", region: "IN", country: "India", logo_url: null },
    { name: "Bot Army", region: "IN", country: "India", logo_url: null },
    { name: "Marcos Gaming", region: "IN", country: "India", logo_url: null },
    {
      name: "Reckoning Esports",
      region: "IN",
      country: "India",
      logo_url: null,
    },
    { name: "Gods Omen", region: "IN", country: "India", logo_url: null },
    { name: "Evox Esports", region: "IN", country: "India", logo_url: null },
    { name: "Team Tamilas", region: "IN", country: "India", logo_url: null },
    { name: "Gravity Esports", region: "IN", country: "India", logo_url: null },
    { name: "GENXFM ESPORTS", region: "IN", country: "India", logo_url: null },
  ]);
}

// ===== BGIS 2023 =====
const bgis23 = findTournament("4e951ac1-a8ef-4396-86aa-ad0ec03d4f81");
if (bgis23) {
  bgis23.prize_pool = "₹2,00,00,000";
  bgis23.prize_pool_usd = 215054;
  bgis23.status = "completed";
  bgis23.start_date = "2023-08-31";
  bgis23.end_date = "2023-10-15";
  bgis23.location = "Mumbai";
  bgis23.city = "Mumbai";
  bgis23.country = "India";
  bgis23.event_type = "LAN";
  bgis23.source_name = "esportsverse.live";
  bgis23.source_url =
    "https://www.esportsverse.live/tournaments/bgmi/battlegrounds-mobile-india-series-2023";
  bgis23.matches = null;
  bgis23.stages = JSON.stringify([
    {
      name: "Grand Finals",
      order: 1,
      status: "completed",
      teamCount: 16,
      summary: "Oct 12-15, 2023. 16 teams compete.",
      standings: [
        {
          placement: 1,
          team: "Gladiators Esports",
          points: 200,
          matches: 18,
          elimins: 104,
          wwcd: 0,
          qualification: "Champion",
          placement_points: 96,
        },
        {
          placement: 2,
          team: "Big Brother Esports",
          points: 191,
          matches: 18,
          elimins: 104,
          wwcd: 3,
          qualification: "Runner-up",
          placement_points: 87,
        },
        {
          placement: 3,
          team: "TeamXSpark",
          points: 173,
          matches: 18,
          elimins: 88,
          wwcd: 3,
          qualification: "3rd place",
          placement_points: 85,
        },
        {
          placement: 4,
          team: "Blind Esports",
          points: 164,
          matches: 18,
          elimins: 72,
          wwcd: 3,
          qualification: "4th place",
          placement_points: 92,
        },
        {
          placement: 5,
          team: "Gods Reign",
          points: 164,
          matches: 18,
          elimins: 78,
          wwcd: 2,
          qualification: "5th place",
          placement_points: 86,
        },
        {
          placement: 6,
          team: "Medal Esports",
          points: 163,
          matches: 18,
          elimins: 88,
          wwcd: 1,
          qualification: "6th place",
          placement_points: 75,
        },
        {
          placement: 7,
          team: "Revenant Esports",
          points: 161,
          matches: 18,
          elimins: 70,
          wwcd: 1,
          qualification: "7th place",
          placement_points: 91,
        },
        {
          placement: 8,
          team: "TWM Gaming",
          points: 155,
          matches: 18,
          elimins: 70,
          wwcd: 1,
          qualification: "8th place",
          placement_points: 85,
        },
        {
          placement: 9,
          team: "OREsports",
          points: 134,
          matches: 18,
          elimins: 55,
          wwcd: 1,
          qualification: "9th place",
          placement_points: 79,
        },
        {
          placement: 10,
          team: "Midwave Esports",
          points: 128,
          matches: 18,
          elimins: 65,
          wwcd: 2,
          qualification: "10th place",
          placement_points: 63,
        },
        {
          placement: 11,
          team: "GlitchXReborn",
          points: 123,
          matches: 18,
          elimins: 61,
          wwcd: 0,
          qualification: "11th place",
          placement_points: 62,
        },
        {
          placement: 12,
          team: "MICI Esports",
          points: 96,
          matches: 18,
          elimins: 42,
          wwcd: 0,
          qualification: "12th place",
          placement_points: 54,
        },
        {
          placement: 13,
          team: "Growing Strong",
          points: 92,
          matches: 18,
          elimins: 41,
          wwcd: 1,
          qualification: "13th place",
          placement_points: 51,
        },
        {
          placement: 14,
          team: "4 Aggressive Man",
          points: 88,
          matches: 18,
          elimins: 38,
          wwcd: 0,
          qualification: "14th place",
          placement_points: 50,
        },
        {
          placement: 15,
          team: "Night Owls",
          points: 58,
          matches: 18,
          elimins: 25,
          wwcd: 0,
          qualification: "15th place",
          placement_points: 33,
        },
        {
          placement: 16,
          team: "CS Esports",
          points: 55,
          matches: 18,
          elimins: 28,
          wwcd: 0,
          qualification: "16th place",
          placement_points: 27,
        },
      ],
    },
  ]);
  bgis23.teams = JSON.stringify([
    "Gladiators Esports",
    "Big Brother Esports",
    "TeamXSpark",
    "Blind Esports",
    "Gods Reign",
    "Medal Esports",
    "Revenant Esports",
    "TWM Gaming",
    "OREsports",
    "Midwave Esports",
    "GlitchXReborn",
    "MICI Esports",
    "Growing Strong",
    "4 Aggressive Man",
    "Night Owls",
    "CS Esports",
  ]);
  ensureTeams([
    {
      name: "Gladiators Esports",
      region: "IN",
      country: "India",
      logo_url: null,
    },
    {
      name: "Big Brother Esports",
      region: "IN",
      country: "India",
      logo_url: null,
    },
    { name: "TeamXSpark", region: "IN", country: "India", logo_url: null },
    { name: "Blind Esports", region: "IN", country: "India", logo_url: null },
    { name: "Gods Reign", region: "IN", country: "India", logo_url: null },
    { name: "Medal Esports", region: "IN", country: "India", logo_url: null },
    {
      name: "Revenant Esports",
      region: "IN",
      country: "India",
      logo_url: null,
    },
    { name: "TWM Gaming", region: "IN", country: "India", logo_url: null },
    { name: "OREsports", region: "IN", country: "India", logo_url: null },
    { name: "Midwave Esports", region: "IN", country: "India", logo_url: null },
    { name: "GlitchXReborn", region: "IN", country: "India", logo_url: null },
    { name: "MICI Esports", region: "IN", country: "India", logo_url: null },
    { name: "Growing Strong", region: "IN", country: "India", logo_url: null },
    {
      name: "4 Aggressive Man",
      region: "IN",
      country: "India",
      logo_url: null,
    },
    { name: "Night Owls", region: "IN", country: "India", logo_url: null },
    { name: "CS Esports", region: "IN", country: "India", logo_url: null },
  ]);
}

// ===== BGIS 2024 =====
const bgis24 = findTournament("5b37ee5b-a56b-4e93-a822-61d815e1c947");
if (bgis24) {
  bgis24.prize_pool = "₹2,00,00,000";
  bgis24.prize_pool_usd = 215054;
  bgis24.status = "completed";
  bgis24.start_date = "2024-04-04";
  bgis24.end_date = "2024-06-30";
  bgis24.location = "Hyderabad";
  bgis24.city = "Hyderabad";
  bgis24.country = "India";
  bgis24.event_type = "LAN";
  bgis24.source_name = "esportsverse.live";
  bgis24.source_url =
    "https://www.esportsverse.live/tournaments/bgmi/battlegrounds-mobile-india-series-2024";
  bgis24.matches = null;
  bgis24.stages = JSON.stringify([
    {
      name: "Grand Finals",
      order: 1,
      status: "completed",
      teamCount: 16,
      summary: "Jun 28-30, 2024. 16 teams compete.",
      standings: [
        {
          placement: 1,
          team: "Team XSpark",
          points: null,
          matches: null,
          elimins: null,
          wwcd: null,
          qualification: "Champion",
          placement_points: null,
        },
        {
          placement: 2,
          team: "Global Esports",
          points: null,
          matches: null,
          elimins: null,
          wwcd: null,
          qualification: "Runner-up",
          placement_points: null,
        },
        {
          placement: 3,
          team: "Reckoning Esports",
          points: null,
          matches: null,
          elimins: null,
          wwcd: null,
          qualification: "3rd place",
          placement_points: null,
        },
        {
          placement: 4,
          team: "Team SouL",
          points: null,
          matches: null,
          elimins: null,
          wwcd: null,
          qualification: "4th place",
          placement_points: null,
        },
        {
          placement: 5,
          team: "Venom Gaming",
          points: null,
          matches: null,
          elimins: null,
          wwcd: null,
          qualification: "5th place",
          placement_points: null,
        },
        {
          placement: 6,
          team: "Team Limra",
          points: null,
          matches: null,
          elimins: null,
          wwcd: null,
          qualification: "6th place",
          placement_points: null,
        },
        {
          placement: 7,
          team: "8Bit",
          points: null,
          matches: null,
          elimins: null,
          wwcd: null,
          qualification: "7th place",
          placement_points: null,
        },
        {
          placement: 8,
          team: "Team Tamilas",
          points: null,
          matches: null,
          elimins: null,
          wwcd: null,
          qualification: "8th place",
          placement_points: null,
        },
        {
          placement: 9,
          team: "Raven Esports",
          points: null,
          matches: null,
          elimins: null,
          wwcd: null,
          qualification: "9th place",
          placement_points: null,
        },
        {
          placement: 10,
          team: "FS Esports",
          points: null,
          matches: null,
          elimins: null,
          wwcd: null,
          qualification: "10th place",
          placement_points: null,
        },
      ],
    },
  ]);
  bgis24.teams = JSON.stringify([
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
  ]);
  ensureTeams([
    { name: "Team XSpark", region: "IN", country: "India", logo_url: null },
    { name: "Global Esports", region: "IN", country: "India", logo_url: null },
    {
      name: "Reckoning Esports",
      region: "IN",
      country: "India",
      logo_url: null,
    },
    { name: "Team SouL", region: "IN", country: "India", logo_url: null },
    { name: "Venom Gaming", region: "IN", country: "India", logo_url: null },
    { name: "Team Limra", region: "IN", country: "India", logo_url: null },
    { name: "8Bit", region: "IN", country: "India", logo_url: null },
    { name: "Team Tamilas", region: "IN", country: "India", logo_url: null },
    { name: "Raven Esports", region: "IN", country: "India", logo_url: null },
    { name: "FS Esports", region: "IN", country: "India", logo_url: null },
  ]);
}

// ===== IN-KR Invitational =====
const inkr23 = findTournament("64c37952-168e-47e2-a8a1-195ea39fb32f");
if (inkr23) {
  inkr23.prize_pool = "₹1,00,00,000";
  inkr23.prize_pool_usd = 107527;
  inkr23.status = "completed";
  inkr23.start_date = "2023-10-26";
  inkr23.end_date = "2023-10-28";
  inkr23.location = "Delhi";
  inkr23.city = "Delhi";
  inkr23.country = "India";
  inkr23.event_type = "LAN";
  inkr23.source_name = "esportsverse.live";
  inkr23.source_url =
    "https://www.esportsverse.live/tournaments/bgmi/india-korea-invitational";
  inkr23.matches = null;
  inkr23.stages = JSON.stringify([
    {
      name: "Tournament Stage",
      order: 1,
      status: "completed",
      teamCount: 16,
      summary: "Oct 26-28, 2023. 16 teams compete.",
      standings: [
        {
          placement: 1,
          team: "Dplus",
          points: 217,
          matches: 15,
          elimins: 92,
          wwcd: 5,
          qualification: "Champion",
          placement_points: 125,
        },
        {
          placement: 2,
          team: "Gods Reign",
          points: 171,
          matches: 15,
          elimins: 73,
          wwcd: 2,
          qualification: "Runner-up",
          placement_points: 98,
        },
        {
          placement: 3,
          team: "EmTek StormX",
          points: 153,
          matches: 15,
          elimins: 71,
          wwcd: 2,
          qualification: "3rd place",
          placement_points: 82,
        },
        {
          placement: 4,
          team: "Blind Esports",
          points: 131,
          matches: 15,
          elimins: 57,
          wwcd: 1,
          qualification: "4th place",
          placement_points: 74,
        },
        {
          placement: 5,
          team: "Revenant Esports",
          points: 116,
          matches: 15,
          elimins: 57,
          wwcd: 0,
          qualification: "5th place",
          placement_points: 59,
        },
        {
          placement: 6,
          team: "Eagle Owls",
          points: 107,
          matches: 15,
          elimins: 51,
          wwcd: 2,
          qualification: "6th place",
          placement_points: 56,
        },
        {
          placement: 7,
          team: "Gladiators Esports",
          points: 100,
          matches: 15,
          elimins: 53,
          wwcd: 1,
          qualification: "7th place",
          placement_points: 47,
        },
        {
          placement: 8,
          team: "Nongshim Redforce",
          points: 100,
          matches: 15,
          elimins: 49,
          wwcd: 0,
          qualification: "8th place",
          placement_points: 51,
        },
        {
          placement: 9,
          team: "TWM Gaming",
          points: 99,
          matches: 15,
          elimins: 49,
          wwcd: 0,
          qualification: "9th place",
          placement_points: 50,
        },
        {
          placement: 10,
          team: "Medal Esports",
          points: 99,
          matches: 15,
          elimins: 53,
          wwcd: 0,
          qualification: "10th place",
          placement_points: 46,
        },
        {
          placement: 11,
          team: "ZZ",
          points: 98,
          matches: 15,
          elimins: 46,
          wwcd: 0,
          qualification: "11th place",
          placement_points: 52,
        },
        {
          placement: 12,
          team: "Duksan Esports",
          points: 97,
          matches: 15,
          elimins: 39,
          wwcd: 0,
          qualification: "12th place",
          placement_points: 58,
        },
        {
          placement: 13,
          team: "ROX",
          points: 95,
          matches: 15,
          elimins: 58,
          wwcd: 1,
          qualification: "13th place",
          placement_points: 37,
        },
        {
          placement: 14,
          team: "Big Brother Esports",
          points: 86,
          matches: 15,
          elimins: 33,
          wwcd: 1,
          qualification: "14th place",
          placement_points: 53,
        },
        {
          placement: 15,
          team: "Maru Gaming",
          points: 50,
          matches: 15,
          elimins: 25,
          wwcd: 0,
          qualification: "15th place",
          placement_points: 25,
        },
        {
          placement: 16,
          team: "TeamXSpark",
          points: 45,
          matches: 15,
          elimins: 28,
          wwcd: 0,
          qualification: "16th place",
          placement_points: 17,
        },
      ],
    },
  ]);
  inkr23.teams = JSON.stringify([
    "Dplus",
    "Gods Reign",
    "EmTek StormX",
    "Blind Esports",
    "Revenant Esports",
    "Eagle Owls",
    "Gladiators Esports",
    "Nongshim Redforce",
    "TWM Gaming",
    "Medal Esports",
    "ZZ",
    "Duksan Esports",
    "ROX",
    "Big Brother Esports",
    "Maru Gaming",
    "TeamXSpark",
  ]);
  ensureTeams([
    { name: "Dplus", region: "KR", country: "South Korea", logo_url: null },
    { name: "Gods Reign", region: "IN", country: "India", logo_url: null },
    {
      name: "EmTek StormX",
      region: "KR",
      country: "South Korea",
      logo_url: null,
    },
    { name: "Blind Esports", region: "IN", country: "India", logo_url: null },
    {
      name: "Revenant Esports",
      region: "IN",
      country: "India",
      logo_url: null,
    },
    { name: "Eagle Owls", region: "IN", country: "India", logo_url: null },
    {
      name: "Gladiators Esports",
      region: "IN",
      country: "India",
      logo_url: null,
    },
    {
      name: "Nongshim Redforce",
      region: "KR",
      country: "South Korea",
      logo_url: null,
    },
    { name: "TWM Gaming", region: "IN", country: "India", logo_url: null },
    { name: "Medal Esports", region: "IN", country: "India", logo_url: null },
    { name: "ZZ", region: "KR", country: "South Korea", logo_url: null },
    {
      name: "Duksan Esports",
      region: "KR",
      country: "South Korea",
      logo_url: null,
    },
    { name: "ROX", region: "KR", country: "South Korea", logo_url: null },
    {
      name: "Big Brother Esports",
      region: "IN",
      country: "India",
      logo_url: null,
    },
    {
      name: "Maru Gaming",
      region: "KR",
      country: "South Korea",
      logo_url: null,
    },
    { name: "TeamXSpark", region: "IN", country: "India", logo_url: null },
  ]);
}

// ===== BGMS 2026 =====
const bgms26 = findTournament("18cea6a6-07d8-4896-8196-57264b467aa1");
if (bgms26) {
  bgms26.prize_pool = "₹1,01,00,000";
  bgms26.prize_pool_usd = 108602;
  bgms26.status = "completed";
  bgms26.start_date = "2026-08-10";
  bgms26.end_date = "2026-09-06";
  bgms26.location = "New Delhi";
  bgms26.city = "New Delhi";
  bgms26.country = "India";
  bgms26.event_type = "LAN";
  bgms26.source_name = "esportsverse.live";
  bgms26.source_url =
    "https://www.esportsverse.live/tournaments/bgmi/bgmi-masters-series-season-5";
  bgms26.matches = null;
  bgms26.stages = JSON.stringify([
    {
      name: "League Week 1",
      order: 1,
      status: "completed",
      teamCount: 24,
      summary: "Aug 10-30, 2026.",
      standings: [],
    },
    {
      name: "Bounty Weekend",
      order: 2,
      status: "completed",
      teamCount: 16,
      summary: "Aug 14-16, 2026.",
      standings: [],
    },
    {
      name: "League Week 2",
      order: 3,
      status: "completed",
      teamCount: 16,
      summary: "Aug 17-20, 2026.",
      standings: [],
    },
    {
      name: "Super Weekend 1",
      order: 4,
      status: "completed",
      teamCount: 16,
      summary: "Aug 21-23, 2026.",
      standings: [],
    },
    {
      name: "League Week 3",
      order: 5,
      status: "completed",
      teamCount: 16,
      summary: "Aug 24-27, 2026.",
      standings: [],
    },
    {
      name: "Super Weekend 2",
      order: 6,
      status: "completed",
      teamCount: 16,
      summary: "Aug 28-30, 2026.",
      standings: [],
    },
    {
      name: "Playoffs",
      order: 7,
      status: "completed",
      teamCount: 16,
      summary: "Aug 31 - Sep 2, 2026.",
      standings: [],
    },
    {
      name: "Grand Finals",
      order: 8,
      status: "completed",
      teamCount: 16,
      summary: "Sep 4-6, 2026.",
      standings: [
        {
          placement: 1,
          team: "Nebula Esports",
          points: 210,
          matches: null,
          elimins: 116,
          wwcd: null,
          qualification: "Champion",
          placement_points: null,
        },
        {
          placement: 2,
          team: "Gladiators Esports",
          points: 189,
          matches: null,
          elimins: null,
          wwcd: null,
          qualification: "Runner-up",
          placement_points: null,
        },
      ],
    },
  ]);
  bgms26.teams = JSON.stringify([
    "Nebula Esports",
    "Gladiators Esports",
    "IQOO Orangutan",
    "GOSOLO RAPID CHAOS ESPORTS",
    "Team Apex Gaming",
    "IQOO Reckoning Esports",
    "iQOO Team Tamilas",
    "iQOO Team SouL",
    "Genesis Esports",
    "IQOO Revenant Xspark",
    "iQOO 8Bit",
    "Elite Nova Esports",
    "7GODS ESPORTS",
    "Team Outrage",
    "Wyld Fangs",
    "IRIS MYTH",
    "Vasista Esports",
    "K9 Esports",
    "Godlike Esports",
    "GOSOLO QUANTUM SPARKS",
    "Epigrotive Gaming",
    "ZERO ARK OFFICIAL",
    "WHITE WALKERS",
    "HyperCatz",
    "SANTA ESP",
    "AURA X ESPORTS",
  ]);
  ensureTeams([
    { name: "Nebula Esports", region: "IN", country: "India", logo_url: null },
    {
      name: "Gladiators Esports",
      region: "IN",
      country: "India",
      logo_url: null,
    },
    { name: "IQOO Orangutan", region: "IN", country: "India", logo_url: null },
    {
      name: "GOSOLO RAPID CHAOS ESPORTS",
      region: "IN",
      country: "India",
      logo_url: null,
    },
    {
      name: "Team Apex Gaming",
      region: "IN",
      country: "India",
      logo_url: null,
    },
    {
      name: "IQOO Reckoning Esports",
      region: "IN",
      country: "India",
      logo_url: null,
    },
    {
      name: "iQOO Team Tamilas",
      region: "IN",
      country: "India",
      logo_url: null,
    },
    { name: "iQOO Team SouL", region: "IN", country: "India", logo_url: null },
    { name: "Genesis Esports", region: "IN", country: "India", logo_url: null },
    {
      name: "IQOO Revenant Xspark",
      region: "IN",
      country: "India",
      logo_url: null,
    },
    { name: "iQOO 8Bit", region: "IN", country: "India", logo_url: null },
    {
      name: "Elite Nova Esports",
      region: "IN",
      country: "India",
      logo_url: null,
    },
    { name: "7GODS ESPORTS", region: "IN", country: "India", logo_url: null },
    { name: "Team Outrage", region: "IN", country: "India", logo_url: null },
    { name: "Wyld Fangs", region: "IN", country: "India", logo_url: null },
    { name: "IRIS MYTH", region: "IN", country: "India", logo_url: null },
    { name: "Vasista Esports", region: "IN", country: "India", logo_url: null },
    { name: "K9 Esports", region: "IN", country: "India", logo_url: null },
    { name: "Godlike Esports", region: "IN", country: "India", logo_url: null },
    {
      name: "GOSOLO QUANTUM SPARKS",
      region: "IN",
      country: "India",
      logo_url: null,
    },
    {
      name: "Epigrotive Gaming",
      region: "IN",
      country: "India",
      logo_url: null,
    },
    {
      name: "ZERO ARK OFFICIAL",
      region: "IN",
      country: "India",
      logo_url: null,
    },
    { name: "WHITE WALKERS", region: "IN", country: "India", logo_url: null },
    { name: "HyperCatz", region: "IN", country: "India", logo_url: null },
    { name: "SANTA ESP", region: "IN", country: "India", logo_url: null },
    { name: "AURA X ESPORTS", region: "IN", country: "India", logo_url: null },
  ]);
}

// ===== PMGC 2025 =====
const pmgc25 = findTournament("82145251-a53a-4b8b-be1d-a7fe023e7302");
if (pmgc25) {
  pmgc25.prize_pool = "$3,000,000";
  pmgc25.prize_pool_usd = 3000000;
  pmgc25.status = "completed";
  pmgc25.start_date = "2025-11-24";
  pmgc25.end_date = "2025-12-14";
  pmgc25.location = "Bangkok";
  pmgc25.city = "Bangkok";
  pmgc25.country = "Thailand";
  pmgc25.event_type = "LAN";
  pmgc25.source_name = "esportsverse.live";
  pmgc25.source_url =
    "https://www.esportsverse.live/tournaments/pubgm/pubg-mobile-global-championship-2025";
  pmgc25.matches = null;
  pmgc25.stages = JSON.stringify([
    {
      name: "The Gauntlet",
      order: 1,
      status: "completed",
      teamCount: 40,
      summary: "Nov 24-26, 2025. 40 teams compete.",
      standings: [],
    },
    {
      name: "Group Stage",
      order: 2,
      status: "completed",
      teamCount: 32,
      summary: "Nov 28-30, 2025. 32 teams compete.",
      standings: [],
    },
    {
      name: "Last Chance",
      order: 3,
      status: "completed",
      teamCount: 16,
      summary: "Dec 6-7, 2025. 16 teams compete.",
      standings: [],
    },
    {
      name: "Grand Finals",
      order: 4,
      status: "completed",
      teamCount: 16,
      summary: "Dec 12-14, 2025. 16 teams compete.",
      standings: [
        {
          placement: 1,
          team: "Alpha7 Esports",
          points: null,
          matches: null,
          elimins: null,
          wwcd: null,
          qualification: "Champion",
          placement_points: null,
        },
        {
          placement: 2,
          team: "ULF Esports",
          points: null,
          matches: null,
          elimins: null,
          wwcd: null,
          qualification: "Runner-up",
          placement_points: null,
        },
      ],
    },
  ]);
  pmgc25.teams = JSON.stringify([
    "Alpha7 Esports",
    "ULF Esports",
    "Alpha Gaming",
    "ThunderTalk Gaming",
    "Dplus",
    "DRX",
    "D'Xavier",
    "Alter Ego Ares",
    "GOAT Team",
    "Regnum Carya Esports",
    "MadBulls",
    "eArena",
    "R8 Esports",
    "Kara Esports",
    "Vampire Esports",
    "Team Flash",
    "Weibo Gaming",
    "INFLUENCE RAGE",
    "Inner Circle Esports",
    "9z",
    "Loops Esports",
    "Alliance My",
    "Arcred",
    "Wolves Esports",
    "Geekay Esports",
    "Team Falcons",
    "Boars Gaming",
    "Burmese Ghouls",
    "Gen.G MENA",
    "Papara Supermassive",
    "Tianba",
    "Virtus.Pro",
    "Gs Team",
    "Twisted Minds",
    "Orangutan",
    "True Rippers",
    "REJECT",
    "ETSH Esports",
    "Team Secret",
    "Nuclear Zone",
  ]);
  ensureTeams([
    { name: "Alpha7 Esports", region: "BR", country: "Brazil", logo_url: null },
    { name: "ULF Esports", region: "TR", country: "Turkey", logo_url: null },
    { name: "Alpha Gaming", region: "MN", country: "Mongolia", logo_url: null },
    {
      name: "ThunderTalk Gaming",
      region: "CN",
      country: "China",
      logo_url: null,
    },
    { name: "Dplus", region: "KR", country: "South Korea", logo_url: null },
    { name: "DRX", region: "KR", country: "South Korea", logo_url: null },
    { name: "D'Xavier", region: "VN", country: "Vietnam", logo_url: null },
    {
      name: "Alter Ego Ares",
      region: "ID",
      country: "Indonesia",
      logo_url: null,
    },
    { name: "GOAT Team", region: "UZ", country: "Uzbekistan", logo_url: null },
    {
      name: "Regnum Carya Esports",
      region: "TR",
      country: "Turkey",
      logo_url: null,
    },
    { name: "MadBulls", region: "UA", country: "Ukraine", logo_url: null },
    { name: "eArena", region: "TH", country: "Thailand", logo_url: null },
    {
      name: "R8 Esports",
      region: "SA",
      country: "Saudi Arabia",
      logo_url: null,
    },
    { name: "Kara Esports", region: "TR", country: "Turkey", logo_url: null },
    {
      name: "Vampire Esports",
      region: "TH",
      country: "Thailand",
      logo_url: null,
    },
    { name: "Team Flash", region: "VN", country: "Vietnam", logo_url: null },
    { name: "Weibo Gaming", region: "CN", country: "China", logo_url: null },
    { name: "INFLUENCE RAGE", region: "BR", country: "Brazil", logo_url: null },
    {
      name: "Inner Circle Esports",
      region: "PK",
      country: "Pakistan",
      logo_url: null,
    },
    { name: "9z", region: "AR", country: "Argentina", logo_url: null },
    { name: "Loops Esports", region: "BR", country: "Brazil", logo_url: null },
    { name: "Alliance My", region: "MY", country: "Malaysia", logo_url: null },
    { name: "Arcred", region: "UZ", country: "Uzbekistan", logo_url: null },
    {
      name: "Wolves Esports",
      region: "US",
      country: "United States",
      logo_url: null,
    },
    {
      name: "Geekay Esports",
      region: "SA",
      country: "Saudi Arabia",
      logo_url: null,
    },
    {
      name: "Team Falcons",
      region: "SA",
      country: "Saudi Arabia",
      logo_url: null,
    },
    { name: "Boars Gaming", region: "AM", country: "Armenia", logo_url: null },
    {
      name: "Burmese Ghouls",
      region: "MM",
      country: "Myanmar",
      logo_url: null,
    },
    {
      name: "Gen.G MENA",
      region: "SA",
      country: "Saudi Arabia",
      logo_url: null,
    },
    {
      name: "Papara Supermassive",
      region: "TR",
      country: "Turkey",
      logo_url: null,
    },
    { name: "Tianba", region: "CN", country: "China", logo_url: null },
    { name: "Virtus.Pro", region: "RU", country: "Russia", logo_url: null },
    { name: "Gs Team", region: "IQ", country: "Iraq", logo_url: null },
    {
      name: "Twisted Minds",
      region: "SA",
      country: "Saudi Arabia",
      logo_url: null,
    },
    { name: "Orangutan", region: "IN", country: "India", logo_url: null },
    { name: "True Rippers", region: "IN", country: "India", logo_url: null },
    { name: "REJECT", region: "JP", country: "Japan", logo_url: null },
    { name: "ETSH Esports", region: "EG", country: "Egypt", logo_url: null },
    {
      name: "Team Secret",
      region: "PH",
      country: "Philippines",
      logo_url: null,
    },
    { name: "Nuclear Zone", region: "EG", country: "Egypt", logo_url: null },
  ]);
}

fs.writeFileSync(path, JSON.stringify(data, null, 2));
console.log("Data update complete!");
console.log("Total teams:", data.teams.length);
console.log("Total tournaments:", data.tournaments.length);
